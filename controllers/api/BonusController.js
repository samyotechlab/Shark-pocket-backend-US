const BonusWallet = require('../../models/api/BonusWallet');

module.exports.getById = function (req, res, next) {
    BonusWallet.GetBonusData(req, res, function (data) {
        res.send(data);
    });
};

