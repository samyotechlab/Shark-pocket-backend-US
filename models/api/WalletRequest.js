const mongoose = require("mongoose");
const WalletRequest = require("../schemas/WalletRequest.js");
const WalletRequestValidator = require("../validators/WalletRequestValidator.js");
const CommonHelper = require("../../helpers/CommonHelper");
const User = require("../schemas/User.js");
const ConstantJs = require("../../helpers/Constant.js");
const UtilJs = require("../../helpers/Util.js");
const { default: axios } = require("axios");
const BankAccount2 = require("../schemas/BankAccount2.js");
const moment = require("moment");
const { v4: uuidv4 } = require("uuid");
const WalletModel = require("./Wallet.js");
const Winnings = require("../schemas/Winnings.js");

module.exports.getById = async function (id) {
  return new Promise(function (resolve, reject) {
    User.findOne()
      .where({ _id: mongoose.Types.ObjectId(id) })
      .then(async function (data, err) {
        if (!data) {
          resolve(data);
          return;
        }
        resolve(data);
      });
  });
};

module.exports.store = async function (req, res, next) {
  const data = JSON.parse(req?.decryptedData);
  const isValid = WalletRequestValidator.store(data);

  if (isValid.fails()) {
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: CommonHelper.errorsValidate(isValid.errors.errors),
      })
    );
  }

  try {
    const bankDetails = await BankAccount2.findOne({
      user_id: mongoose.Types.ObjectId(data.user_id),
      account_no: data.account_number,
    });

    if (!bankDetails) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: "Bank Details not Found",
        })
      );
    }

    const WalletRequestData = new WalletRequest({
      user_id: data.user_id,
      amount: data.amount,
      paying_amount: data.pay_amount,
      status: ConstantJs.walletRequestedPending,
      bank_id: bankDetails?._id,
      created_at: moment.utc().valueOf(),
    });

    const user = await this.getById(data.user_id);

    if (user) {
      if (user.total_earning >= WalletRequestData.amount) {
        WalletRequestData.save(async function (error, data) {
          if (error) {
            return next(
              UtilJs.generateNormalOutput({
                status: ConstantJs.failStatus,
                message: "Something Went Wrong",
              })
            );
          } else {
            await User.updateOne(
              { _id: mongoose.Types.ObjectId(WalletRequestData.user_id) },
              {
                $inc: { total_earning: -Number(WalletRequestData.amount) },
                $setOnInsert: { total_withdraw: [] },
                $set: { updated_at: moment.utc().valueOf() },
              },
              { upsert: true }
            );

            const tdsResult = await module.exports.tdsCalculation(
              data.user_id,
              WalletRequestData.amount
            );
            await WalletRequest.updateOne(
              { _id: mongoose.Types.ObjectId(data._id) },
              { $set: { paying_amount: tdsResult.data.current_withdraw } },
              { new: true }
            );
            return next(
              UtilJs.generateNormalOutput({
                status: ConstantJs.successStatus,
                message: "Wallet Request Created Successfully",
                request_id: data._id,
                data: tdsResult.data

              })
            );
          }
        });
      } else {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: "Insufficient Balance",
          })
        );
      }
    } else {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: "User Not Found",
        })
      );
    }
  } catch (razorpayError) {
    console.error("Error in Razorpay API:", razorpayError);
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: "Wallet Request Failed",
      })
    );
  }
};

module.exports.approved = async function (req, res, next) {
  const { tdsData } = req.body
  const rowData = JSON.parse(req?.decryptedData);
  const paying_amount = Math.ceil(rowData.pay_amount)
  try {
    const idempotencyKey = uuidv4().replace(/-/g, "").substring(0, 35);
    const payoutPayload = {
      account_number: process.env.RAZORPAY_FUND_ACCOUNT_NUMBER,
      amount: paying_amount * 100,
      currency: "INR",
      mode: "IMPS",
      purpose: "payout",
      fund_account: {
        account_type: "bank_account",
        bank_account: {
          name: rowData.name,
          ifsc: rowData.ifsc,
          account_number: rowData.account_number,
        },
        contact: {
          name: rowData.name,
          contact: rowData.mobileNumber,
          type: "customer",
          reference_id: `Contact ID ${rowData.user_id}`,
          notes: {
            notes_key_1: "Gamer ID",
            notes_key_2: "Gamer contact id creation",
          },
        },
      },
      queue_if_low_balance: false,
      reference_id: `Txn_${rowData.user_id}`,
      narration: "Fund Transfer",
      notes: {
        notes_key_1: "Winning Amount",
        notes_key_2: "Winning Amount Transfer",
      },
    };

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
    if (razorpayResponse.data.status === 'processing') {
      const WalletRequestData = {
        status: ConstantJs.walletRequestedApprove,
        razorpay_payout_data: razorpayResponse.data,
        updated_at: moment.utc().valueOf(),
      };
      const updatedWalletRequest = await WalletRequest.findOneAndUpdate(
        { _id: mongoose.Types.ObjectId(rowData._id) },
        WalletRequestData,
        { new: true }
      );
      if (!updatedWalletRequest) {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: "Something Went Wrong",
          })
        );
      }
      const winningsData = new Winnings({
        user_id: rowData.user_id,
        wallet_request_id: rowData._id,
        winning_amount: rowData.amount,
        user_amount: rowData.pay_amount,
        transaction_id: razorpayResponse.data.reference_id,
        transaction_note: ConstantJs.credit_winning_transaction_note,
        type: ConstantJs.credit,
        status: ConstantJs.activeStatus,
        tdsData: tdsData,
        created_at: moment().valueOf(),
      });

      await winningsData.save(async function (error, data) {
        if (error) {
          console.error("Error saving winnings data:", error);
          return next(
            UtilJs.generateNormalOutput({
              status: ConstantJs.failStatus,
              message: "Something Went Wrong",
            })
          );
        }
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.successStatus,
            message: "Wallet Request Approved Successfully",
          })
        );
      });
    } else {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: "Razorpay payout processing failed.",
        })
      );
    }
  } catch (razorpayError) {
    console.error(
      "Razorpay Payout API failed:",
      razorpayError.response?.data || razorpayError.message
    );
    const WalletRequestData = {
      status: ConstantJs.walletRequestedReject,
      updated_at: moment.utc().valueOf(),
    }
    WalletRequest.findOneAndUpdate(
      { _id: mongoose.Types.ObjectId(rowData._id) },
      WalletRequestData,
      async function (err, data) {
        console.log("data",data)
        if (err) {
          return next(
            UtilJs.generateNormalOutput({
              status: ConstantJs.failStatus,
              message: "Razorpay payout processing failed.",
            })
          );
        }
        if (!data) {
          return next(
            UtilJs.generateNormalOutput({
              status: ConstantJs.failStatus,
              message: "Razorpay payout processing failed.",
            })
          );
        }
        if (data) {
          await User.updateOne(
            { _id: mongoose.Types.ObjectId(data.user_id) },
            { $inc: { total_earning: +Number(data.amount) } }
          );
          return next(
            UtilJs.generateNormalOutput({
              status: ConstantJs.failStatus,
              message: "Razorpay payout processing failed.",
            })
          );
        }
      }
    );

  }
};
module.exports.list = async function (req, res, next) {
  const s_data = {
    user_id: mongoose.Types.ObjectId(req.body.user_id),
  };
  const project = {
    _id: "$_id",
    user_id: "$user_id",
    amount: "$amount",
    bank_name: "$_bank.bank_name",
    account_number: "$_bank.account_no",
    reference_id: "$razorpay_payout_data.reference_id",
    paying_amount: "$paying_amount",
    tdsData: { $arrayElemAt: ["$_winningWallet.tdsData", 0] },
    status: "$status",
    created_at: "$created_at",
    updated_at: "$updated_at",
  };

  WalletRequest.aggregate(
    [
      { $match: s_data },
      {
        $lookup: {
          from: "bankaccount2",
          localField: "bank_id",
          foreignField: "_id",
          as: "_bank",
        },
      },
      {
        $lookup: {
          from: "winningswallets",
          localField: "_id",
          foreignField: "wallet_request_id",
          as: "_winningWallet",
        },
      },
      { $unwind: { path: "$_bank", preserveNullAndEmptyArrays: true } }, // Unwind the bank details
      { $sort: { created_at: -1 } },
      { $project: project },
    ],
    async function (err, data) {
      let total = data ? data.length : 0;

      if (data && data.length > 0) {
        console.log("data-->", data);
        await Promise.all(
          data.map(async (row) => {
            row.created_at = moment(row.created_at)
              .tz("Asia/Kolkata")
              .format("DD-MM-YYYY hh:mm:ss A");

            row.updated_at = moment(row.updated_at)
              .tz("Asia/Kolkata")
              .format("DD-MM-YYYY hh:mm:ss A");
          })
        );

        return next({
          status: 1,
          message: "Data Loaded Successfully",
          data: data,
          totalRecords: total,
        });
      } else {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: "Data Loaded Successfully",
            totalRecords: 0,
          })
        );
      }
    }
  );
};


module.exports.tdsCalculation = async function (user_id, withdraw_request) {
  const user = await this.getById(user_id);
  if (!user) {
    return UtilJs.generateNormalOutput({
      status: ConstantJs.failStatus,
      message: "User Not Found",
    });
  }
  const financialYear = await CommonHelper.getFinancialYear();
  await User.updateOne(
    { _id: mongoose.Types.ObjectId(user_id) },
    {
      $setOnInsert: { opening_balance: [] },
      $set: { updated_at: moment.utc().valueOf() },
    },
    { upsert: true, new: true }
  );

  const userWithOpeningBalance = await User.findOne(
    { _id: mongoose.Types.ObjectId(user_id) },
    "opening_balance"
  );
  const openingBalances = userWithOpeningBalance.opening_balance || [];

  const [startYear, endYear] = financialYear.split("-");
  const previousFinancialYear = `${parseInt(startYear, 10) - 1}-${parseInt(endYear, 10) - 1
    }`;

  const previousYearEntry = openingBalances.find(
    (entry) => entry.financialYear === previousFinancialYear
  );
  const carryforwardAmount = previousYearEntry ? previousYearEntry.amount : 0;

  const existingYearEntry = openingBalances.find(
    (entry) => entry.financialYear === financialYear
  );

  if (existingYearEntry) {
    await User.updateOne(
      { _id: mongoose.Types.ObjectId(user_id), "opening_balance.financialYear": financialYear },
      {
        $set: { "opening_balance.$.amount": user.total_balance },
      }
    );
  } else {
    await User.updateOne(
      { _id: mongoose.Types.ObjectId(user_id) },
      {
        $push: {
          opening_balance: {
            financialYear,
            amount: user.total_balance,
            openingBalance: carryforwardAmount,
          },
        },
      }
    );
  }

  const updatedUser = await this.getById(user_id);


  const total_deposit =
    updatedUser.total_deposits.find(
      (item) => item.financialYear === financialYear
    )?.amount || 0;

  const total_withdraw =
    updatedUser.total_withdraw.find(
      (item) => item.financialYear === financialYear
    )?.amount || 0;

  const opening_balance =
    updatedUser.opening_balance.find(
      (item) => item.financialYear === financialYear
    )?.openingBalance || 0;

  const tds_deducted = updatedUser.tds_deducted || 0;

  const totalWithdrawTillNow = withdraw_request + total_withdraw;
  const taxable_amount =
    totalWithdrawTillNow - (total_deposit + opening_balance);

  let currentWithdraw = withdraw_request;
  let tdsThisTime = 0.0;
  let pending_tax;

  if (taxable_amount > 0) {
    const total_tax = (taxable_amount * 30) / 100;
    pending_tax = total_tax - tds_deducted;

    if (pending_tax > 0) {
      tdsThisTime = Math.min((withdraw_request * 30) / 100, pending_tax);
      currentWithdraw = withdraw_request - tdsThisTime;
      await User.updateOne(
        { _id: user_id },
        {
          $inc: { tds_deducted: tdsThisTime },
        }
      );
    }
  }
  const userDoc = await User.findOne({ _id: user_id });
  const hasWithdrawEntry = userDoc.total_withdraw?.some(
    (item) => item.financialYear === financialYear
  );
  if (hasWithdrawEntry) {
    await User.updateOne(
      { _id: user_id, "total_withdraw.financialYear": financialYear },
      {
        $inc: { "total_withdraw.$.amount": +Number(currentWithdraw) },
      }
    );
  } else {
    await User.updateOne(
      { _id: user_id },
      {
        $push: {
          total_withdraw: {
            financialYear: financialYear,
            amount: +Number(currentWithdraw),
          },
        },
      }
    );
  }
  const data = {
    current_withdraw: Number(currentWithdraw.toFixed(2)),
    effective_taxable_amount: Number(taxable_amount.toFixed(2)),
    financialYear: financialYear,
    opening_balance: Number(opening_balance.toFixed(2)),
    pending_tds_to_deduct: Number(pending_tax.toFixed(2)),
    taxable_amount: Number(taxable_amount.toFixed(2)),
    tds_deducted: Number(tds_deducted.toFixed(2)),
    tds_on_current_withdrawal: Number(tdsThisTime.toFixed(2)),
    tds_tax_total: Number((tds_deducted + tdsThisTime).toFixed(2)),
    total_deposite: Number(total_deposit.toFixed(2)),
    total_withdraw: Number(total_withdraw.toFixed(2)),
    withdraw_request: withdraw_request
  }
  return UtilJs.generateNormalOutput({
    status: ConstantJs.successStatus,
    message: "Tds Calculation Successfully",
    data: data
  });
};

module.exports.showTdsCalculation = async function (req, res, next) {
  try {
    const isValid = WalletRequestValidator.wallet(req.body);
    if (isValid.fails()) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: CommonHelper.errorsValidate(isValid.errors.errors),
        })
      );
    }

    const user = await this.getById(req.body.user_id);
    if (!user) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: "User Not Found",
        })
      );
    }

    const withdraw_request = Number(req.body.withdraw_request);

    const financialYear = await CommonHelper.getFinancialYear();

    const totalWithdrawCurrentYear = user.total_withdraw
      .filter((entry) => entry.financialYear === financialYear)
      .reduce((sum, entry) => sum + entry.amount, 0);

    const totalDepositeCurrentYear = user.total_deposits
      .filter((entry) => entry.financialYear === financialYear)
      .reduce((sum, entry) => sum + entry.amount, 0);

    const totalOpeningBalanceCurrentYear = user.opening_balance
      .filter((entry) => entry.financialYear === financialYear)
      .reduce((sum, entry) => sum + entry.openingBalance, 0);

    const tdsAlreadyPaid = user.tds_deducted || 0;

    const taxable_amount =
      totalWithdrawCurrentYear +
      withdraw_request -
      (totalDepositeCurrentYear + totalOpeningBalanceCurrentYear);

    const effectiveTaxableAmount = Math.max(taxable_amount, 0);

    const tds_tax_total = (effectiveTaxableAmount * 30) / 100;
    const pendingTdsToDeduct = Math.max(tds_tax_total - tdsAlreadyPaid, 0);

    const tdsOnCurrentWithdrawal = Math.min(
      pendingTdsToDeduct,
      (withdraw_request * 30) / 100
    );

    const currentWithdrawAmount = withdraw_request - tdsOnCurrentWithdrawal;

    const data = {
      withdraw_request: withdraw_request,
      total_withdraw: totalWithdrawCurrentYear,
      total_deposite: totalDepositeCurrentYear,
      opening_balance: totalOpeningBalanceCurrentYear,
      taxable_amount: taxable_amount,
      effective_taxable_amount: effectiveTaxableAmount,
      tds_tax_total: tds_tax_total,
      tds_deducted: tdsAlreadyPaid,
      pending_tds_to_deduct: pendingTdsToDeduct,
      tds_on_current_withdrawal: tdsOnCurrentWithdrawal,
      current_withdraw: currentWithdrawAmount,
      financialYear: financialYear,
    };

    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.successStatus,
        message: "TDS Calculation Successful",
        data: data,
      })
    );
  } catch (error) {
    console.error("Error in showTdsCalculation:", error);
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: "Something Went Wrong",
      })
    );
  }
};
