const Wallet = require('../../models/Wallet.js');

module.exports.list = async function (req, res, next) {
    Wallet.list(req, res, function (data) {
        res.send(data);
    });
};

module.exports.addUserBalance = async function (req, res, next) {
    Wallet.addUserBalance(req, res, function (data) {
        res.send(data);
    });
};
