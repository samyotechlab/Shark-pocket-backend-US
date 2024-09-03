const GameRule = require("../../models/GameRule");

module.exports.list = async function (req, res, next) {
  console.log("response", res);
  console.log("=======================================.");
  GameRule.list(req, res, function (data) {
    res.send(data);
  });
};
