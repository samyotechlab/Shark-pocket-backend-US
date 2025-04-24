const mongoose = require("mongoose");
const TaxInvoice = require("../schemas/TaxInvoice.js");
const WalletValidator = require("./validators/WalletValidators.js");
const UtilJs = require("../../helpers/Util.js");
const ConstantJs = require("../../helpers/Constant.js");
const fs = require("fs");
const pdf = require("pdf-creator-node");
const path = require("path");
const { update } = require("./Transaction.js");
const moment = require("moment");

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

  try {
    const existingInvoice = await TaxInvoice.findOne({
      user_id: req.body.user_id,
      wallet_id: req.body.wallet_id,
    });

    if (existingInvoice) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.alreadyGeneratedStatus,
          message: "Invoice request already generated for this user and wallet",
          data:existingInvoice
        })
      );
    }

    const taxInvoiceData = new TaxInvoice({
      user_id: req.body.user_id,
      wallet_id: req.body.wallet_id,
      created_at: moment.utc().valueOf(),
      updated_at: moment.utc().valueOf(),
    });

    await taxInvoiceData.save();

    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.successStatus,
        message: "Invoice Request Generated Successfully",
      })
    );
  } catch (err) {
    console.error("Error in generating invoice:", err);
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: "Something Went Wrong",
      })
    );
  }
};



