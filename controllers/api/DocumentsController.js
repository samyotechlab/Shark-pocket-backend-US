const Documents = require('../../models/api/Documents.js');

module.exports.store = async function (req, res, next) {
        Documents.store(req, res, function (data) {
        res.send(data);
    });
};

module.exports.update = function (req, res) {
        Documents.update(req,res, function (data) {
        res.send(data);
    });
};

module.exports.getById = function (req, res, next) {
    Documents.getById(req, res, function (data) {
        res.send(data);
    });
};

module.exports.aadhar = function (req, res, next) {
    Documents.aadhar(req, res, function (data) {
        res.send(data);
    });
};

module.exports.pan_card = function (req, res, next) {
    Documents.panCard(req, res, function (data) {
        res.send(data);
    });
};
module.exports.bank_account = function (req, res, next) {
    Documents.bankAccount(req, res, function (data) {
        res.send(data);
    });
};




