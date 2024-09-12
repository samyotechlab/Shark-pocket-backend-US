const PurchaseTicket = require("../../models/api/PurchaseTicket.js");

module.exports.store = async function (req, res, next) {
  PurchaseTicket.store(req, res, function (data) {
    res.send(data);
  });
};

module.exports.list = async function (req, res, next) {
  PurchaseTicket.list(req, res, function (data) {
    res.send(data);
  });
};
module.exports.delete = async function (req, res, next) {
  PurchaseTicket.delete(req, res, function (data) {
    res.send(data);
  });
};
module.exports.update = async function (req, res, next) {
  PurchaseTicket.update(req, res, function (data) {
    res.send(data);
  });
};

module.exports.getById = function (req, res, next) {
  PurchaseTicket.getById(req, res, function (data) {
    res.send(data);
  });
};

module.exports.getUserActiveTickets = async function (req, res, next) {
  PurchaseTicket.getUserActiveTickets(req, res, function (data) {
    res.send(data);
  });
};
