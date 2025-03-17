const Documents = require('../../models/Documents.js')
module.exports.aadharList = function (req, res, next) {
    Documents.aadharList(req, res, function (data) {
        res.send(data);
    });
};

module.exports.panCardList = function (req, res, next) {
    Documents.panCardList(req, res, function (data) {
        res.send(data);
    });
};

module.exports.bankList = function (req, res, next) {
    Documents.bankAccountList(req, res, function (data) {
        res.send(data);
    });
};

module.exports.bankById = function (req, res, next) {
    Documents.bankAccountById(req, res, function (data) {
        res.send(data);
    });
};
module.exports.verifyBank = function (req, res, next) {
    Documents.verifyBankAccount(req, res, function (data) {
        res.send(data);
    });
};
module.exports.verifyPan = function (req, res, next) {
    Documents.verifyPan(req, res, function (data) {
        res.send(data);
    });
};