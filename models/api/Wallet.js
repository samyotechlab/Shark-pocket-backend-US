const mongoose = require("mongoose");
const Wallet = require("../schemas/Wallet.js");
const User = require("../schemas/User.js");
const BankAccount = require("../BankAccount.js");
const WalletValidators = require("./validators/WalletValidators.js");
const CommonHelper = require("../../helpers/CommonHelper.js");
const UploadHelper = require("../../helpers/UploadHelper");
const userHelper = require("../../helpers/UserHelper");
const ConstantJs = require("../../helpers/Constant.js");
const UtilJs = require("../../helpers/Util.js");
var axios = require("axios");
var sha256 = require("sha256");
const moment = require("moment"); 
const Transaction = require("../schemas/Transaction.js");

module.exports.getById = function (id) {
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

module.exports.credit = async function (req, res, next) {
  const isValid = WalletValidators.store(req.body);
  if (isValid.fails()) {
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: CommonHelper.errorsValidate(isValid.errors.errors),
      })
    );
  }
  const bankData = await BankAccount.getAllById(req.body.user_id);
  if (bankData) {
    const walletData = new Wallet({
      user_id: req.body.user_id,
      transaction_amount: req.body.transaction_amount,
      type: 1,
      transaction_note: ConstantJs.credit_winning_transaction_note,
      transaction_id: CommonHelper.generateCustomId(),
      status: ConstantJs.activeStatus,
      created_at: moment.utc().valueOf(),
      updated_at: moment.utc().valueOf(),
    });
    walletData.save(async (error, data) => {
      if (error) {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: trans.lang("message.something_went_wrong"),
          })
        );
      } else {
        await User.updateOne(
          { _id: req.body.user_id },
          { $inc: { total_balance: Number(req.body.transaction_amount) } }
        );
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.successStatus,
            message: trans.lang("message.wallet.credit"),
          })
        );
      }
    });
  } else {
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: trans.lang("message.bankAccount.not_found"),
      })
    );
  }
};

module.exports.userCredit = async function (req, res, next) {
  console.log("wallet data", req);
  return new Promise(async function (resolve, reject) {
    const isValid = WalletValidators.store(req);
    if (isValid.fails()) {
      resolve(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: CommonHelper.errorsValidate(isValid.errors.errors),
        })
      );
    }

    const walletData = new Wallet({
      user_id: req.user_id,
      transaction_amount: req.transaction_amount,
      type: 1,
      transaction_note: ConstantJs.credit_winning_transaction_note,
      transaction_id: req.transaction_id,
      status: ConstantJs.activeStatus,
      created_at: moment.utc().valueOf(),
      updated_at: moment.utc().valueOf(),
    });

    await walletData.save(async (error, data) => {
      if (error) {
        resolve(
          UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: trans.lang("message.something_went_wrong"),
          })
        );
      } else {
        const currentDate = moment();
        const financialYearStart = currentDate.month() >= 3 ? currentDate.year() : currentDate.year() - 1;
        const financialYearEnd = financialYearStart + 1;
        const financialYear = `${financialYearStart}-${financialYearEnd}`;

        await User.updateOne(
          { _id: req.user_id },
          {
            $inc: { total_balance: +Number(req.transaction_amount) },
            $setOnInsert: { total_deposits: [] },
            $set: { updated_at: moment.utc().valueOf() },
          },
          { upsert: true }
        );


        const existingDeposit = await User.findOne({
          _id: req.user_id,
          "total_deposits.financialYear": financialYear,
        });
        
        console.log("existingDeposit", existingDeposit);
        
        if (existingDeposit) {
          await User.updateOne(
            { _id: req.user_id, "total_deposits.financialYear": financialYear },
            {
              $inc: { "total_deposits.$.amount": +Number(req.transaction_amount) },
            }
          );
        } else {
          await User.updateOne(
            { _id: req.user_id },
            {
              $push: {
                total_deposits: { financialYear, amount: +Number(req.transaction_amount) },
              },
            }
          );
        }
        resolve(
          UtilJs.generateNormalOutput({
            status: ConstantJs.successStatus,
            message: trans.lang("message.wallet.credit"),
          })
        );
      }
    });
  });
};
module.exports.debit = async function (req, res, next) {
  const isValid = WalletValidators.store(req.body);
  if (isValid.fails()) {
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: CommonHelper.errorsValidate(isValid.errors.errors),
      })
    );
  }
  const walletData = new Wallet({
    user_id: req.body.user_id,
    transaction_amount: req.body.transaction_amount,
    type: 0,
    transaction_note: ConstantJs.debit_transaction_note,
    transaction_id: CommonHelper.generateCustomId(),
    status: ConstantJs.activeStatus,
    created_at: moment.utc().valueOf(),
    updated_at: moment.utc().valueOf(),
  });

  walletData.save(async (error, data) => {
    if (error) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: trans.lang("message.something_went_wrong"),
        })
      );
    } else {
      await User.updateOne(
        { _id: req.body.user_id },
        { $inc: { total_balance: -Number(req.body.transaction_amount) } }
      );
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.successStatus,
          message: trans.lang("message.wallet.debit"),
        })
      );
    }
  });
};

module.exports.list = async function (req, res, next) {
  var s_data = {
    user_id: mongoose.Types.ObjectId(req.body.user_id),
  };
  var project = {
    _id: "$_id",
    user_id: "$user_id",
    game_id: "$_game._id",
    game_title: "$_game.title",
    ticket_id: "$ticket_id",
    ticket_title: "$_ticket.title",
    transaction_amount: "$transaction_amount",
    type: "$type",
    transaction_note: "$transaction_note",
    transaction_id: "$transaction_id",
    type: "$type",
    status: "$status",
    created_at: "$created_at",
    updated_at: "$updated_at",
  };
  Wallet.aggregate(
    [
      {
        $lookup: {
          from: "tickets",
          localField: "ticket_id",
          foreignField: "_id",
          as: "_ticket",
        },
      },
      { $unwind: { path: "$_ticket", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "games",
          localField: "_ticket.game_id",
          foreignField: "_id",
          as: "_game",
        },
      },
      { $unwind: { path: "$_game", preserveNullAndEmptyArrays: true } },
      { $match: s_data },
      { $sort: { created_at: -1 } },
      { $project: project },
    ],
    async function (err, data) {
      let total = await Wallet.aggregate([
        { $match: s_data },
        { $project: project },
      ]);
      total = total ? total.length : 0;
      if (data && data.length > 0) {
        await data
          .reduce(function (promiesRes, row, index) {
            return promiesRes.then(function (data_d) {
              return new Promise(async function (resolve, reject) {
                row.created_at = moment(row.created_at).format(
                  "DD-MM-YYYY hh:mm:ss"
                );
                row.updated_at = moment(row.updated_at).format(
                  "DD-MM-YYYY hh:mm:ss"
                );
                resolve(row);
              });
            });
          }, Promise.resolve(null))
          .then(function (arrayOfResults) {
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
            message: trans.lang("message.wallet.not_found"),
            totalRecords: 0,
          })
        );
      }
    }
  );
};

module.exports.checkStatus = async function (req, res, next) {
  try {
    let saltKey = ConstantJs.saltKey;
    let saltIndex = ConstantJs.saltIndex;
    let surl =
      ConstantJs.paymentStatus +
      ConstantJs.merchantId +
      "/" +
      req.body.merchantTransactionId;
    console.log(surl, "surl");
    let string =
      "/pg/v1/status/" +
      ConstantJs.merchantId +
      "/" +
      req.body.merchantTransactionId +
      saltKey;
    let sha256_val = sha256(string);
    let checksum = sha256_val + "###" + saltIndex;
    console.log(checksum, "checksum----");

    const response = await axios.get(surl, {
      headers: {
        "Content-Type": "application/json",
        "X-VERIFY": checksum,
        "X-MERCHANT-ID": ConstantJs.merchantId,
        accept: "application/json",
      },
    });
    console.log("response", response);
    // Types of code
    //PAYMENT_PENDING
    //PAYMENT_ERROR
    //PAYMENT_SUCCESS
    //TRANSACTION_NOT_FOUND
    if (response.data.code == "TRANSACTION_NOT_FOUND") {
      res.json(
        UtilJs.generateNormalOutput({
          status: ConstantJs.successStatus,
          message: trans.lang("message.transaction_not_found"),
          paymentStatus: ConstantJs.transactionNotFound,
        })
      );
    }
    if (response.data.code == "PAYMENT_PENDING") {
      return res.json(
        UtilJs.generateNormalOutput({
          status: ConstantJs.successStatus,
          message: trans.lang("message.transaction_pending"),
          paymentStatus: ConstantJs.transactionPending,
        })
      );
    }
    if (response.data.code == "PAYMENT_ERROR") {
      return res.json(
        UtilJs.generateNormalOutput({
          status: ConstantJs.successStatus,
          message: trans.lang("message.transaction_failed"),
          paymentStatus: ConstantJs.transactionFailure,
        })
      );
    }
    if (response.data.code == "PAYMENT_SUCCESS") {
      return res.json(
        UtilJs.generateNormalOutput({
          status: ConstantJs.successStatus,
          message: trans.lang("message.transaction_success"),
          paymentStatus: ConstantJs.transactionComplete,
        })
      );
    } else {
      return res.json(
        UtilJs.generateNormalOutput({
          status: ConstantJs.successStatus,
          message: trans.lang("message.something_went_wrong"),
          paymentStatus: ConstantJs.transactionFailure,
        })
      );
    }
  } catch (error) {
    return res.status(500).json(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: trans.lang("message.something_went_wrong"),
        error: error.message,
      })
    );
  }
};

module.exports.transactionDetails = async function (_id, next) {
  var s_data = { _id: mongoose.Types.ObjectId(_id) };
  console.log("s_data", s_data);
  try {
    var project = {
      transaction_id: "$transaction_id",
      transaction_amount: "$transaction_amount",
      status: "$status",
      source: "$source",
    };
    Wallet.aggregate(
      [{ $match: s_data }, { $project: project }],
      async function (err, data) {
        console.log("data", data);
        if (data && data.length > 0) {
          await data
            .reduce(function (promiesRes, row, index) {
              return promiesRes.then(function (data_d) {
                return new Promise(async function (resolve, reject) {
                  row.request_raised = moment(row.created_at).format(
                    "DD-MM-YYYY hh:mm:ss"
                  );
                  row.deposite_date = moment(row.updated_at).format(
                    "DD-MM-YYYY hh:mm:ss"
                  );
                  row.actual_amt = (row.transaction_amount * 100) / 128;
                  row.gst_amt = row.transaction_amount - row.actual_amt;
                  resolve(row);
                });
              });
            }, Promise.resolve(null))
            .then(function (arrayOfResults) {
              return next(UtilJs.generateOutput(data, err));
            });
        } else {
          return next(
            UtilJs.generateNormalOutput({
              status: ConstantJs.failStatus,
              message: trans.lang("message.ticket.not_found"),
            })
          );
        }
      }
    );
  } catch (error) {
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: trans.lang("message.something_went_wrong"),
      })
    );
  }
};
module.exports.transactionDepositeDetails = async function (req,res, next) {
  const { user_id } = req.body;
  const {transaction_id} =req.params


  console.log("s_data", transaction_id);

  try {
    const project = {
      transaction_id: 1,
      transaction_amount: 1,
      actual_amount: 1,
      merchant_transaction_id:1,
      gst_amount: 1,
      source: 1,
      created_at: 1,
      updated_at: 1,

    };
    Transaction.aggregate(
      [
        {
          $match: {
            $and: [
              { user_id: mongoose.Types.ObjectId(user_id)},
              { merchant_transaction_id: transaction_id },
            ],
          },
        },
        { $project: project },
      ],
      async function (err, data) {
        console.log("data",data)
        if (err) {
          console.error("Error:", err);
          return next(
            UtilJs.generateNormalOutput({
              status: ConstantJs.failStatus,
              message: "An error occurred while fetching data",
            })
          );
        }
        if (data && data.length > 0) {
          console.log("data",data)
          const row = data[0]; 
          row.request_raised = moment(row.created_at).format(
            "DD-MM-YYYY hh:mm:ss"
          );
          row.deposite_date = moment(row.updated_at).format(
            "DD-MM-YYYY hh:mm:ss"
          );
          return next(
            UtilJs.generateNormalOutput({
              status: ConstantJs.successStatus,
              message: "Transaction found",
              data:row
            })
          );
        } else {
          return next(
            UtilJs.generateNormalOutput({
              status: ConstantJs.failStatus,
              message: "Transaction not found",
            })
          );
        }
      }
    );
  } catch (error) {
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: trans.lang("message.something_went_wrong"),
      })
    );
  }
};
