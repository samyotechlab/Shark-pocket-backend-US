const mongoose = require("mongoose");
const TaxInvoice = require("../schemas/TaxInvoice.js");
const WalletValidator = require("./validators/WalletValidators.js");
const UtilJs = require("../../helpers/Util.js");
const ConstantJs = require("../../helpers/Constant.js");
const fs = require("fs");
const pdf = require("pdf-creator-node");
const path = require("path");
const { update } = require("./Transaction.js");

module.exports.taxInvoice = async function (req, res, next) {
  const isValid = WalletValidator.invoice(req.body);
  if (isValid.fails()) {
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: CommonHelper.errorsValidate(isValid.errors.errors),
      })
    );
  }
  const taxInvoiceData = new TaxInvoice({
    user_id: req.body.user_id,
    wallet_id: req.body.wallet_id,
    created_at: moment.utc().valueOf(),
    updated_at: moment.utc().valueOf(),
  });
  taxInvoiceData.save(async function (err, data) {
    console.log("data", data);
    if (err) {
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
          message: "invoice request generate Successfully",
        })
      );
    }
  });
};
