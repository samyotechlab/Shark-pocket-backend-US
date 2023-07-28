const Ticket = require('../../models/api/Ticket');


module.exports.getByGameId = async function (req, res, next) {
    Ticket.getByGameId(req,res, function (data) {
        res.send(data);
    });
};
