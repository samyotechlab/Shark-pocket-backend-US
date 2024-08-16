const GameRule = require("../../models/GameRule");

module.exports.list = async function (req, res, next) {
  GameRule.list(req, res, function (data) {
    res.send(data);
  });
};
