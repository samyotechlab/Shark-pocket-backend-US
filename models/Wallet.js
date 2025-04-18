const mongoose = require("mongoose");
const Wallet = require("./schemas/Wallet.js");
const User = require("./schemas/User.js");
const WalletValidator = require("./validators/WalletValidator.js");
const CommonHelper = require("../helpers/CommonHelper");
const ConstantJs = require("../helpers/Constant.js");
const UtilJs = require("../helpers/Util.js");
const Transaction = require("./schemas/Transaction.js");
const BonusWallet = require("./schemas/BonusWallet.js");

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

module.exports.list = async function (req, res, next) {
  let page =
    req.body.page !== undefined && req.body.page !== "" ? req.body.page : 1;
  let perPage = locals.pages;
  let start = parseInt(page * perPage) - perPage;

  var s_data = {
    user_id: mongoose.Types.ObjectId(req.body.user_id),
  };

  if (req.body.type !== undefined) {
    s_data = Object.assign(s_data, { type: Number(req.body.type) });
  }
  const amount = await this.getById(req.body.user_id);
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
      { $skip: Number(start) },
      { $limit: Number(perPage) },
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
              totalAmount: amount.total_balance,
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

// module.exports.addUserBalance = async function (req, res, next) {

//   const isValid = WalletValidator.addUserBalance(req.body);
//   if (isValid.fails()) {
//     return next({
//       status: 2,
//       message: CommonHelper.errorsValidate(isValid.errors.errors),
//     });
//   }
//   const balanceData = new Wallet({
//     transaction_id: CommonHelper.generateCustomId(),
//     user_id: req.body.user_id,
//     transaction_amount: req.body.transaction_amount,
//     transaction_note: ConstantJs.credit_transaction_note,
//     type: 1, // 1 credit
//     status: ConstantJs.successStatus,
//     created_at: moment.utc().valueOf(),
//     updated_at: moment.utc().valueOf(),
//   });
//   balanceData.save(async function (error, data) {
//     if (error) {
//       return next(
//         UtilJs.generateNormalOutput({
//           status: ConstantJs.failStatus,
//           message: trans.lang("message.something_went_wrong"),
//         })
//       );
//     } else {
//       await User.updateOne(
//         { _id: mongoose.Types.ObjectId(req.body.user_id) },
//         { $inc: { total_balance: +Number(req.body.transaction_amount) } }
//       );
//       return next(
//         UtilJs.generateNormalOutput({
//           status: ConstantJs.successStatus,
//           message: trans.lang("message.wallet.credit"),
//         })
//       );
//     }
//   });
// };

module.exports.addUserBalance = async function (req, res, next) {
  const isValid = WalletValidator.addUserBalance(req.body);
  if (isValid.fails()) {
    return next({
      status: 2,
      message: CommonHelper.errorsValidate(isValid.errors.errors),
    });
  }

  try {
    const transaction_amount = req.body.transaction_amount;
    const actual_amt = (transaction_amount * 100) / 128;
    const gst_amt = transaction_amount - actual_amt;
    const transactionId = CommonHelper.generateCustomId();

    // Create a new Wallet entry
    const balanceData = new Wallet({
      transaction_id: transactionId,
      user_id: req.body.user_id,
      transaction_amount: transaction_amount,
      actual_amount: actual_amt,
      gst_amount: gst_amt,
      transaction_note: ConstantJs.credit_transaction_note,
      type: 1, // 1 for credit
      status: ConstantJs.successStatus,
      created_at: moment.utc().valueOf(),
      updated_at: moment.utc().valueOf(),
    });

    const bonus_wallet = BonusWallet({
      user_id: req.body.user_id,
      transaction_id: transactionId,
      actual_amount: actual_amt,
      gst_amount: gst_amt,
      status: ConstantJs.successStatus,
      type: ConstantJs.credit,
      note: ConstantJs.credit_bonus_transaction_note,
      created_at: moment.utc().valueOf(),
      updated_at: moment.utc().valueOf(),
    });
    await bonus_wallet.save(function (error, data) {
      if (error) {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: trans.lang("message.something_went_wrong"),
          })
        );
      }
    });

    const ticketData = new Transaction({
      transaction_id: transactionId,
      merchant_transaction_id: transactionId,
      user_id: req.body.user_id,
      transaction_amount: transaction_amount,
      actual_amount: actual_amt,
      gst_amount: gst_amt,
      transaction_note: ConstantJs.credit_transaction_note,
      status: ConstantJs.transactionPending,
      base64: "",
      checksum: "",
      environment_type: "Production",
      created_at: moment.utc().valueOf(),
      updated_at: moment.utc().valueOf(),
    });

    await ticketData.save(function (error, data) {
      if (error) {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: trans.lang("message.something_went_wrong"),
          })
        );
      }
    });
    await balanceData.save(async function (error, data) {
      if (error) {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: trans.lang("message.something_went_wrong"),
          })
        );
      } else {
        // Update the user's total balance
        await User.updateOne(
          { _id: mongoose.Types.ObjectId(req.body.user_id) },
          { $inc: { total_balance: +Number(actual_amt) } }
        );

        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.successStatus,
            message: trans.lang("message.wallet.credit"),
            transaction_id: data.transaction_id,
            actual_amount: data.actual_amount,
            gst: data.gst_amount,
            transaction_amount: data.transaction_amount,
          })
        );
      }
    });
  } catch (error) {
    console.error("Error in addUserBalance:", error.message);
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: trans.lang("message.something_went_wrong"),
      })
    );
  }
};

module.exports.getTotalDepositBalance = async function (userId) {
  const totalDepositBalance = await Wallet.aggregate([
    {
      $match: {
        user_id: mongoose.Types.ObjectId(userId),
        type: 1,
      },
    },
    {
      $group: {
        _id: null,
        total: { $sum: "$transaction_amount" },
      },
    },
  ]);
  return totalDepositBalance.length > 0 ? totalDepositBalance[0].total : 0;
};
