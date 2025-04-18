const mongoose = require("mongoose");
const WalletRequest = require("./schemas/WalletRequest.js");
const WalletModel = require("./Wallet.js");
const Winnings = require("./schemas/Winnings.js");
const WalletRequestValidator = require("./validators/WalletRequestValidator.js");
const CommonHelper = require("../helpers/CommonHelper");
const User = require("./schemas/User.js");
const UploadHelper = require("../helpers/UploadHelper");
const ConstantJs = require("../helpers/Constant.js");
const UtilJs = require("../helpers/Util.js");
const { default: axios } = require("axios");
const { v4: uuidv4 } = require("uuid"); 


module.exports.list = async function (req, res, next) {
  let page =
    req.body.page !== undefined && req.body.page !== "" ? req.body.page : 1;
  let perPage = locals.pages;
  let start = parseInt(page * perPage) - perPage;

  const s_data = req.body.status ? { status: Number(req.body.status) } : {};

  const project = {
    _id: "$_id",
    user_id: "$user_id",
    user_name: "$_user.name",
    user_mobile: "$_user.mobile",
    amount: "$amount",
    paying_amount:"$paying_amount",
    status: "$status",
    created_at: "$created_at",
    account_number: "$_bankAccount.account_no", 
    ifsc:"$_bankAccount.ifsc_code"
    };

  WalletRequest.aggregate(
    [
      {
        $lookup: {
          from: "users",
          localField: "user_id",
          foreignField: "_id",
          as: "_user",
        },
      },
      { $unwind: { path: "$_user", preserveNullAndEmptyArrays: false } },
      {
        $lookup: {
          from: "bankaccount2",
          localField: "bank_id",
          foreignField: "_id",
          as: "_bankAccount",
        },
      },
      { $unwind: { path: "$_bankAccount", preserveNullAndEmptyArrays: true } },
      { $match: s_data },
      { $sort: { created_at: -1 } },
      { $skip: Number(start) },
      { $limit: Number(perPage) },
      { $project: project },
    ],
    async function (err, data) {
      if (err) {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: trans.lang("message.something_went_wrong"),
          })
        );
      }

      const total = await WalletRequest.countDocuments(s_data);

      if (data && data.length > 0) {
        await data
          .reduce(function (promiesRes, row) {
            return promiesRes.then(function () {
              return new Promise(async function (resolve) {
                row.created_at = moment(row.created_at).format(
                  "DD-MM-YYYY hh:mm:ss"
                );
                resolve(row);
              });
            });
          }, Promise.resolve(null))
          .then(function () {
            return next({
              status: 1,
              message: trans.lang("message.loaded_success"),
              data: data,
              totalRecords: total,
            });
          });
      } else {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: trans.lang("message.walletRequest.not_found"),
            totalRecords: 0,
          })
        );
      }
    }
  );
};

module.exports.getById = function (_id, next) {
  var s_data = { _id: mongoose.Types.ObjectId(_id) };
  var project = {
    _id: "$_id",
    user_id: "$user_id",
    user_name: "$_user.name",
    user_total_balance: "$_user.total_balance",
    amount: "$amount",
    paying_amount:"$paying_amount",
    created_at: "$created_at",
  };
  WalletRequest.aggregate(
    [
      {
        $lookup: {
          from: "users",
          localField: "user_id",
          foreignField: "_id",
          as: "_user",
        },
      },
      { $unwind: { path: "$_user", preserveNullAndEmptyArrays: false } },
      { $match: s_data },
      { $project: project },
    ],
    async function (err, data) {
      if (data && data.length > 0) {
        await data
          .reduce(function (promiesRes, row, index) {
            return promiesRes.then(function (data_d) {
              return new Promise(async function (resolve, reject) {
                row.created_at = moment(row.created_at).format("DD-MM-YYYY");

                const depositAmt = await WalletModel.getTotalDepositBalance(
                  row.user_id
                );
                row.depositAmt = depositAmt;

                resolve(row);
              });
            });
          }, Promise.resolve(null))
          .then(function (arrayOfResults) {
            return next(UtilJs.generateOutput(data[0], err));
          });
      }
    }
  );
};

module.exports.reject = async function (req, res, next) {
  const WalletRequestData = {
    _id: req.body._id,
    user_id: req.body.user_id,
    amount: req.body.amount,
    status: ConstantJs.walletRequestedReject,
    updated_at: moment.utc().valueOf(),
  };
  WalletRequest.findOneAndUpdate(
    { _id: mongoose.Types.ObjectId(req.body._id) },
    WalletRequestData,
    async function (err, data) {
      if (err) {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: trans.lang("message.something_went_wrong"),
          })
        );
      }
      if (!data) {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: trans.lang("message.something_went_wrong"),
          })
        );
      }
      if (data) {
        await User.updateOne(
          { _id: mongoose.Types.ObjectId(WalletRequestData.user_id) },
          { $inc: { total_earning: +Number(WalletRequestData.amount) } }
        );
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.successStatus,
            message: trans.lang("message.walletRequest.reject"),
          })
        );
      }
    }
  );
};

module.exports.approve = async function (req, res, next) {

  const data = JSON.parse(req?.decryptedData)
  const {rowData} = JSON.parse(req?.decryptedData)
  console.log("Request Body:", rowData);

  try {
    const idempotencyKey = uuidv4().replace(/-/g, "").substring(0, 35);
    console.log("idempotencyKey-->",idempotencyKey)

    const payoutPayload = {
      account_number : process.env.RAZORPAY_FUND_ACCOUNT_NUMBER,
       amount: parseInt(rowData.paying_amount) * 100,
      currency: "INR",
      mode: "IMPS",
      purpose: "payout",
      fund_account: {
          account_type: "bank_account",
          bank_account: {
              name: rowData.user_name,
              ifsc: rowData.ifsc ,
              account_number: rowData.account_number 
          },
          contact: {
              name: rowData.user_name,
              contact: rowData.user_mobile,
              type: "customer",
              reference_id: `Contact ID ${rowData.user_id}`,
              notes: {
                  notes_key_1: "Gamer ID",
                  notes_key_2: "Gamer contact id creation"
              }
          }
      },
      queue_if_low_balance: false,
      reference_id: `Txn_${rowData.user_id}`,
      narration: "Fund Transfer",
      notes: {
        notes_key_1: "Winning Amount",
        notes_key_2: "Winning Amount Transfer",
      },
  }
  

    const razorpayHeaders = {
      "Content-Type": "application/json",
      "X-Payout-Idempotency": idempotencyKey,
      Authorization: `Basic ${Buffer.from(
        `${process.env.RAZORPAY_KEY}:${process.env.RAZORPAY_SECRET_KEY}`
      ).toString("base64")}`,
    };

    const razorpayResponse = await axios.post(
      ConstantJs.razorpay_create_Payout_url,
      payoutPayload,
      { headers: razorpayHeaders }
    );
    console.log("Razorpay Payout Response:", razorpayResponse.data);

    const WalletRequestData = {
      _id: data._id,
      user_id: data.user_id,
      amount: data.amount,
      status: ConstantJs.walletRequestedApprove,
      updated_at: moment.utc().valueOf(),
      razorpay_payout_data: razorpayResponse.data,
    };

    const updatedWalletRequest = await WalletRequest.findOneAndUpdate(
      { _id: mongoose.Types.ObjectId(data._id) },
      WalletRequestData,
      { new: true }
    );

    if (!updatedWalletRequest) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: trans.lang("message.something_went_wrong"),
        })
      );
    }

    const depositAmt = await WalletModel.getTotalDepositBalance(
      WalletRequestData.user_id
    );
    const tds =
      (WalletRequestData.amount - depositAmt) * ConstantJs.tdsDeduction;
    const user_amount = WalletRequestData.amount - tds;

    const winningsData = new Winnings({
      user_id: WalletRequestData.user_id,
      winning_amount: WalletRequestData.amount,
      user_amount: user_amount,
      transaction_id: CommonHelper.generateCustomId(),
      transaction_note: ConstantJs.credit_winning_transaction_note,
      type: ConstantJs.credit,
      tds: tds,
      status: ConstantJs.activeStatus,
      created_at: moment().valueOf(),
    });

    await winningsData.save(async function (error, data) {
      if (error) {
        console.error("Error saving winnings data:", error);
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: trans.lang("message.something_went_wrong"),
          })
        );
      }

      await User.updateOne(
        { _id: mongoose.Types.ObjectId(WalletRequestData.user_id) },
        { $inc: { total_earning: +Number(WalletRequestData.amount) } }
      );

      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.successStatus,
          message: trans.lang("message.walletRequest.approve"),
        })
      );
    });
  } catch (razorpayError) {
    console.error(
      "Razorpay Payout API failed:",
      razorpayError.response?.data || razorpayError.message
    );

    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: "Razorpay payout processing failed.",
      })
    );
  }
};
