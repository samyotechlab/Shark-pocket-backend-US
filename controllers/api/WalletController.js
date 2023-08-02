const Wallet = require('../../models/api/Wallet.js');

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