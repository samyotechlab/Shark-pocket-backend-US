const WalletRequest = require('../../models/WalletRequest.js');

module.exports.list = async function (req, res, next) {
    WalletRequest.list(req,res, function (data) {
        res.send(data);
    });
};