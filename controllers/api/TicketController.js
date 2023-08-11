const Ticket = require('../../models/api/Ticket');

module.exports.list = async function (req, res, next) {
    Ticket.list(req,res, function (data) {
        res.send(data);
    });
};

module.exports.getTicketsByGameIdAndUserId = async function (req, res, next) {
    Ticket.getTicketsByGameIdAndUserId(req,res, function (data) {
        res.send(data);
    });
};
