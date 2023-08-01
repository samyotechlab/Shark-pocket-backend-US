const PurchaseTicket = require('../../models/PurchaseTicket.js');

module.exports.getById = async function (req, res, next) {
    PurchaseTicket.getById(req,res, function (data) {
        res.send(data);
    });
};
module.exports.getByUserId = async function (req, res, next) {
    PurchaseTicket.getByUserId(req,res, function (data) {
        res.send(data);
    });
};