const mongoose = require("mongoose");
const Transaction = require("../schemas/Transaction.js");
const CommonHelper = require("../../helpers/CommonHelper.js");
const userHelper = require("../../helpers/UserHelper.js");
const ConstantJs = require("../../helpers/Constant.js");
const UtilJs = require("../../helpers/Util.js");
const sha256 = require("sha256");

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
  const transactionId = CommonHelper.generateCustomId();
  const environment_type = "PRODUCTION";

  let requestBody = {
    merchantId: ConstantJs.merchantId,
    merchantTransactionId: transactionId,
    merchantUserId: ConstantJs.merchantUserId,
    amount: transaction_amount * 100,
    // redirectUrl: ConstantJs.redirectUrlTest,
    redirectUrl: ConstantJs.redirectUrlLive,
    redirectMode: "POST",
    // callbackUrl: ConstantJs.callbackUrlTest,
    callbackUrl: ConstantJs.callbackUrlLive,
    mobileNumber: 9876464847,
    paymentInstrument: {
      type: "PAY_PAGE",
    },
  };

  let saltKey = ConstantJs.saltKey;
  let saltIndex = ConstantJs.saltIndex;
  //++++++++++++++++++++++++++++++++++++++++++++++++++++++
  let bufferObj = Buffer.from(JSON.stringify(requestBody), "utf8");

  let base64String = bufferObj.toString("base64");

  //+++++++++++++++++++++++++++++++++++++++++++++++++++++
  console.log(base64String);
  //+++++++++++++++++++++++++++++++++++++++++++++++++++++
  let string = base64String + "/pg/v1/pay" + saltKey;

  //+++++++++++++++++++++++++++++++++++++++++++++++++++++
  let sha256_val = sha256(string);

  let checksum = sha256_val + "###" + saltIndex;

  const ticketData = new Transaction({
    transaction_id: "",
    merchant_transaction_id: transactionId,
    user_id: req.body.user_id,
    transaction_amount: req.body.transaction_amount,
    actual_amount: actual_amt,
    gst_amount: gst_amt,
    transaction_note: ConstantJs.credit_transaction_note,
    status: ConstantJs.transactionPending,
    base64: base64String,
    checksum: checksum,
    environment_type: environment_type,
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
          transaction_id: data.merchant_transaction_id,
          // url: ConstantJs.urlWithCode + data.merchant_transaction_id,
          // actual_amount: data.actual_amount,
          // gst: data.gst_amount,
          transaction_amount: data.transaction_amount,
          base64: base64String,
          checksum: checksum,
          environment_type: environment_type,
          merchant_id: ConstantJs.merchantId,
          callBack_url: ConstantJs.callbackUrlLive,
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
