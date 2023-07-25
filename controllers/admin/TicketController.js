const Ticket = require('../../models/Ticket.js');

module.exports.store = async function (req, res, next) {
    Ticket.store(req, res, function (data) {
        res.send(data);
    });
};
module.exports.list = async function (req, res, next) {
    console.log(req,"sdfdsddfds")
    Ticket.list(req,res, function (data) {
        res.send(data);
    });
};
module.exports.delete = async function (req, res, next) {
    Ticket.delete(req,res, function (data) {
        res.send(data);
    });
};
module.exports.update = async function (req, res, next) {
    Ticket.update(req,res, function (data) {
        res.send(data);
    });
};
module.exports.getById = function (req, res, next) {
    Ticket.getById(req.params._id, function (data) {
        res.send(data);
    });
};

module.exports.status = function (req, res) {
    Ticket.status(req, function (data) {
        res.send(data);
    });
};