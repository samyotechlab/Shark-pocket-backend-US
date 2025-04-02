const User = require("../../models/User");

module.exports.list = function (req, res, next) {
  User.list(req, res, function (data) {
    res.send(data);
  });
};

module.exports.delete = function (req, res, next) {
  User.delete(req, res, function (data) {
    res.send(data);
  });
};

module.exports.getById = function (req, res, next) {
  User.getById(req.params._id, function (data) {
    res.send(data);
  });
};

module.exports.isVerified = function (req, res) {
  User.isVerified(req, function (data) {
    res.send(data);
  });
};

module.exports.generateRazorPayContactId = function (req, res) {
  User.generateRazorpayContactId(req, function (data) {
    res.send(data);
  });
};
