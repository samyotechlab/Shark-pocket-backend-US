const BankAccount = require('../../models/api/BankAccount.js');

module.exports.store = async function (req, res, next) {
    BankAccount.store(req, res, function (data) {
        res.send(data);
    });
};

module.exports.getById = function (req, res, next) {
    BankAccount.getById(req, res, function (data) {
        res.send(data);
    });
};

module.exports.update = async function (req, res, next) {
    BankAccount.update(req,res, function (data) {
        res.send(data);
    });
};

module.exports.delete = async function (req, res, next) {
    BankAccount.delete(req, res, function (data) {
        res.send(data);
    });
};