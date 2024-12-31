const BonusWallet = require('../../models/api/BonusWallet');

module.exports.getById = function (req, res, next) {
    BonusWallet.getById(req, res, function (data) {
        res.send(data);
    });
};