const Wallet = require("../../models/api/Wallet.js");

module.exports.list = async function (req, res, next) {
  Wallet.list(req, res, function (data) {
    res.send(data);
  });
};

module.exports.credit = async function (req, res, next) {
  Wallet.credit(req, res, function (data) {
    res.send(data);
  });
};

module.exports.debit = async function (req, res, next) {
  Wallet.debit(req, res, function (data) {
    res.send(data);
  });
};

module.exports.checkStatus = async function (req, res, next) {
  Wallet.checkStatus(req, res, function (data) {
    res.send(data);
  });
};

module.exports.transactionDetails = async function (req, res, next) {
  Wallet.transactionDetails(req.params._id, function (data) {
    res.send(data);
  });
};

module.exports.transactionDepositeDetails = async function (req, res, next) {
  Wallet.transactionDepositeDetails(req,res, function (data) {
    res.send(data);
  });
};
