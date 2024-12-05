const Transaction = require("../../models/api/Transaction.js");
const ConstantJs = require("../../helpers/Constant.js");
const UtilJs = require("../../helpers/Util.js");
var axios = require("axios");
var sha256 = require("sha256");
const WalletModel = require("../../models/api/Wallet.js");

module.exports.store = async function (req, res, next) {
  Transaction.store(req, res, function (data) {
    res.send(data);
  });
};

module.exports.checkPaymentStatus = async function (req, res, next) {
  Transaction.checkPaymentStatus(req, res, function (data) {
    res.send(data);
  });
};

module.exports.bonusWallet = async function (req, res, next) {
  Transaction.bonusWallet(req, res, function (data) {
    res.send(data);
  });
};

