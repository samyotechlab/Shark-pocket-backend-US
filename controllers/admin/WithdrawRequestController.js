const WalletRequest = require('../../models/WalletRequest.js');

module.exports.list = async function (req, res, next) {
    WalletRequest.list(req, res, function (data) {
        res.send(data);
    });
};

module.exports.getById = function (req, res, next) {
    WalletRequest.getById(req.params._id, function (data) {
        res.send(data);
    });
}

module.exports.reject = async function (req, res, next) {
    WalletRequest.reject(req, res, function (data) {
        res.send(data);
    });
};

module.exports.approve = async function (req, res, next) {
    WalletRequest.approve(req, res, function (data) {
        res.send(data);
    });
};
