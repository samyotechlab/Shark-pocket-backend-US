const mongoose = require("mongoose");
const Transaction = require("../schemas/Transaction.js");
const CommonHelper = require("../../helpers/CommonHelper.js");
const userHelper = require("../../helpers/UserHelper.js");
const ConstantJs = require("../../helpers/Constant.js");
const UtilJs = require("../../helpers/Util.js");
const sha256 = require("sha256");
var axios = require("axios");
const WalletModel = require("./Wallet.js");
const BonusWallet = require("../schemas/BonusWallet.js");
const { bonusWallet } = require("../../controllers/api/TransactionController.js");
const User = require("../schemas/User.js");

module.exports.getDataByMerchantTransactioId = async (
  merchant_transaction_id
) => {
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
    redirectUrl: ConstantJs.redirectUrlLive,
    redirectMode: "POST",
    callbackUrl: ConstantJs.callbackUrlLive,
    mobileNumber: 9876464847,
    paymentInstrument: {
      type: "PAY_PAGE",
    },
  };

  let saltKey = ConstantJs.saltKey;
  let saltIndex = ConstantJs.saltIndex;
  let bufferObj = Buffer.from(JSON.stringify(requestBody), "utf8");

  let base64String = bufferObj.toString("base64");

  console.log(base64String);
  let string = base64String + "/pg/v1/pay" + saltKey;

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
    console.log("data", data)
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
          actual_amount: data.actual_amount,
          gst: data.gst_amount,
          transaction_amount: data.transaction_amount,
          base64: base64String,
          checksum: checksum,
          environment_type: environment_type,
          merchant_id: ConstantJs.merchantId,
          callBack_url: ConstantJs.callbackUrlLive,
          _id:data._id,
          user_id:data.user_id,
        })
      );
    }
  });
};

module.exports.checkPaymentStatus = async function (req, res, next) {
  try {
      if (req.body.transactionId) {
        let saltKey = ConstantJs.saltKey;
        let saltIndex = ConstantJs.saltIndex;
        let surl =
          ConstantJs.paymentStatus +
          ConstantJs.merchantId +
          "/" +
          req.body.transactionId;
        console.log(surl, "surl");
        let string =
          "/pg/v1/status/" +
          ConstantJs.merchantId +
          "/" +
          req.body.transactionId +
          saltKey;
        let sha256_val = sha256(string);
        let checksum = sha256_val + "###" + saltIndex;
        console.log(checksum, "checksumm----");
        axios
          .get(surl, {
            headers: {
              "Content-Type": "application/json",
              "X-VERIFY": checksum,
              "X-MERCHANT-ID": ConstantJs.merchantId,
              accept: "application/json",
            },
          })
          .then(async function (response) {
            console.log("reponse ==== > ", response.data.data);

            if (response.data.data.state == "COMPLETED") {
              const transactionData =
                await module.exports.getDataByMerchantTransactioId(
                  response.data.data.merchantTransactionId
                );
              const data = await module.exports.update(
                transactionData._id,
                response.data.data.merchantTransactionId,
                response.data.data.transactionId,
                ConstantJs.transactionComplete,
                response.data.data.paymentInstrument.cardType
              );
              const obj = {
                user_id: transactionData.user_id,
                transaction_amount: transactionData.transaction_amount,
                transaction_id:response.data.data.merchantTransactionId
              };
              const transData = {
                _id: transactionData.user_id,
                gst_amount: transactionData.gst_amount
              }
              const walletData = await WalletModel.userCredit(obj);
              await module.exports.updateBonusWallet(transData);
              return next(
                UtilJs.generateNormalOutput({
                  status: ConstantJs.successStatus,
                  message: trans.lang("message.transaction.add_success"),
                })
              );
            } else {
              console.log("else");
              const transactionData =
                await module.exports.getDataByMerchantTransactioId(
                  response.data.data.merchantTransactionId
                );

              const data1= await module.exports.update(
                transactionData._id,
                response.data.data.merchantTransactionId,
                response.data.data.transactionId,
                ConstantJs.transactionFailure,
                response.data.data.paymentInstrument.cardType
              );
              console.log("data1",data1)
              return next(
                UtilJs.generateNormalOutput({
                  status: ConstantJs.successStatus,
                  message: trans.lang("message.transaction.add_success"),
                  data:  data1.data
                })
              );
            }
          })
          .catch(async function (error) {
            return next(
              UtilJs.generateNormalOutput({
                status: ConstantJs.failStatus,
                message: trans.lang("message.something_went_wrong"),
              })
            );
          });
      } else {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: trans.lang("message.something_went_wrong"),
          })
        );
      }
  } catch (error) {
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: trans.lang("message.something_went_wrong"),
      })
    );
  }
};

module.exports.bonusWallet = async function (req, res, next) {
  const { user_id, transaction_id, actual_amt, gst_amt } = req.body
  const bonus_wallet = BonusWallet({
    user_id: user_id,
    transaction_id: transaction_id,
    actual_amount: actual_amt,
    gst_amount: gst_amt,
    type: 1,
    note: "bonus wallet debit successfully",
    created_at: moment.utc().valueOf(),
    updated_at: moment.utc().valueOf(),
  })
  bonus_wallet.save(function (error, data) {
    if (error) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: trans.lang("message.something_went_wrong"),
        })
      );
    }
    else {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.successStatus,
          message: trans.lang("message.data_add_successfully")
        })
      )
    }
  })
}

module.exports.update = async function (
  _id,
  merchant_transaction_id,
  transaction_id,
  status,
  paymentInstrument
) {
  console.log("merchant_transaction_id",
    _id,
    merchant_transaction_id,
    transaction_id,
    status,
    paymentInstrument)
  try {
    return new Promise(function (resolve, reject) {
      Transaction.findOneAndUpdate(
        { merchant_transaction_id: merchant_transaction_id },
        {
          transaction_id: transaction_id,
          status: status,
          paymentInstrument: paymentInstrument,
          updated_at: Date.now(), // Use native Date API
        },
        { new: true, upsert: false },
        async function (err, data) {
          if (err) {
            return resolve(
              UtilJs.generateNormalOutput({
                status: ConstantJs.failStatus,
                message: trans.lang("message.something_went_wrong"),
              })
            );
          }
          if (!data) {
            return resolve(
              UtilJs.generateNormalOutput({
                status: ConstantJs.failStatus,
                message: trans.lang("message.something_went_wrong"),
              })
            );
          }
          if (data) {
            return resolve(
              UtilJs.generateNormalOutput({
                status: ConstantJs.successStatus,
                message: trans.lang("message.update_success"),
                data:data
              })
            );
          }
        }
      );
    });
  } catch (error) {
    return UtilJs.generateNormalOutput({
      status: ConstantJs.failStatus,
      message: trans.lang("message.something_went_wrong"),
    });
  }
};

module.exports.updateBonusWallet = async function (req, res, next) {
  console.log("updateBonusWallet", req)
  try {
    return new Promise(async function (resolve, reject) {
      await User.updateOne(
        { _id: req._id },
        { $inc: { bonus_wallet: +Number(req.gst_amount) } }
      );
      resolve(
        UtilJs.generateNormalOutput({
          status: ConstantJs.successStatus,
          message: trans.lang("message.wallet.credit"),
        })
      );
    });
  }
  catch (error) {
    return UtilJs.generateNormalOutput({
      status: ConstantJs.failStatus,
      message: trans.lang("message.something_went_wrong"),
    });
  }
}