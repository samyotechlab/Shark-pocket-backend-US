const WalletRequest = require('../../models/api/WalletRequest.js');

module.exports.store = async function (req, res, next) {
    WalletRequest.store(req, res, function (data) {
        res.send(data);
    });
};

module.exports.approved = async function (req, res, next) {
    WalletRequest.approved(req, res, function (data) {
        res.send(data);
    });
};

module.exports.list = async function (req, res, next) {
    WalletRequest.list(req,res, function (data) {
        res.send(data);
    });
};

// module.exports.tdsCalculation = async function (req, res, next) {
//     WalletRequest.tdsCalculation(req,res, function (data) {
//         res.send(data);
//     });
// };

module.exports.showTdsCalculation = async function (req, res, next) {
    WalletRequest.showTdsCalculation(req,res, function (data) {
        res.send(data);
    });
};
