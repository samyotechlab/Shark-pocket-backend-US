const PurchaseTicket = require('../../models/PurchaseTicket.js');

module.exports.getByTicketId = async function (req, res, next) {
    PurchaseTicket.getByTicketId(req,res, function (data) {
        res.send(data);
    });
};