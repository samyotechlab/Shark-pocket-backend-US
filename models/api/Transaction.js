const mongoose = require("mongoose");
const Transaction = require("../schemas/Transaction.js");
const CommonHelper = require("../../helpers/CommonHelper.js");
const userHelper = require("../../helpers/UserHelper.js");
const ConstantJs = require("../../helpers/Constant.js");
const UtilJs = require("../../helpers/Util.js");

module.exports.getDataByMerchantTransactioId = (merchant_transaction_id) => {
  console.log("merchant_transaction_id", merchant_transaction_id);
  return new Promise(function (resolve, reject) {
    Transaction.findOne()
      .where({ merchant_transaction_id: merchant_transaction_id })
      .then(async function (data, err) {
        return resolve(data);
      });
  });
};

module.exports.store = async function (req, res, next) {
  const { transaction_amount } = req.body;
  const actual_amt = (transaction_amount * 100) / 128;
  const gst_amt = transaction_amount - actual_amt;
  const ticketData = new Transaction({
    transaction_id: "",
    merchant_transaction_id: CommonHelper.generateCustomId(),
    user_id: req.body.user_id,
    transaction_amount: req.body.transaction_amount,
    actual_amount: actual_amt,
    gst_amount: gst_amt,
    transaction_note: ConstantJs.credit_transaction_note,
    status: ConstantJs.transactionPending,
    created_at: moment.utc().valueOf(),
    updated_at: moment.utc().valueOf(),
  });
  ticketData.save(function (error, data) {
    if (error) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: trans.lang("message.something_went_wrong"),
        })
      );
    } else {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.successStatus,
          message: trans.lang("message.transaction.add_success"),
          merchant_transaction_id: data.merchant_transaction_id,
          url: ConstantJs.urlWithCode + data.merchant_transaction_id,
          actualAmount: data.actual_amount,
          GST: data.gst_amount,
        })
      );
    }
  });
};

module.exports.update = async function (
  _id,
  merchant_transaction_id,
  transaction_id,
  status
) {
  try {
    const transactionData = {
      transaction_id: transaction_id,
      status: status,
      updated_at: moment.utc().valueOf(),
    };

    Transaction.findOneAndUpdate(
      { merchant_transaction_id: merchant_transaction_id },
      transactionData,
      async function (err, data) {
        if (err) {
          return UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: trans.lang("message.something_went_wrong"),
          });
        }
        if (!data) {
          return UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: trans.lang("message.something_went_wrong"),
          });
        }
        if (data) {
          return UtilJs.generateNormalOutput({
            status: ConstantJs.successStatus,
            message: trans.lang("message.update_success"),
          });
        }
      }
    );
    // return(UtilJs.generateNormalOutput({ status: ConstantJs.successStatus, message: trans.lang('message.update_success') }));
  } catch (error) {
    return UtilJs.generateNormalOutput({
      status: ConstantJs.failStatus,
      message: "Errorrr",
    });
  }
};

// module.exports.update = async function (req, res, next) {

//     const isValid = TicketValidator.update(req.body);
//     if (isValid.fails()) {
//         return next({ status: 2, message: CommonHelper.errorsValidate(isValid.errors.errors) });
//     }
//     const ticketData = {
//         title: req.body.title,
//         price: req.body.price,
//         entries: req.body.entries,
//         game_id: req.body.game_id,
//         status: ConstantJs.successStatus,
//         created_at: moment.utc().valueOf(),
//         updated_at: moment.utc().valueOf(),
//     }
//     Transaction.findOneAndUpdate({ _id: mongoose.Types.ObjectId(req.body._id) }, ticketData, async function (err, data) {

//         if (err) {
//             return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: trans.lang('message.something_went_wrong') }))
//         }
//         if (!data) {
//             return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: trans.lang('message.something_went_wrong') }))
//         }
//         if (data) {
//             return next(UtilJs.generateNormalOutput({ status: ConstantJs.successStatus, message: trans.lang('message.update_success') }))
//         }
//     });
// };
