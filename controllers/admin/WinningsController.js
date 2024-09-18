const Winnings = require("../../models/Winnings.js");

module.exports.list = async function (req, res, next) {
  Winnings.list(req, res, function (data) {
    res.send(data);
  });
};

module.exports.addAmount = async function (req, res, next) {
  Winnings.addAmount(req, res, function (data) {
    res.send(data);
  });
};
