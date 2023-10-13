const WalletRequest = require('../../models/WalletRequest.js');

module.exports.store = async function (req, res, next) {
    WalletRequest.store(req, res, function (data) {
        res.send(data);
    });
};

module.exports.list = async function (req, res, next) {
    WalletRequest.list(req,res, function (data) {
        res.send(data);
    });
};
