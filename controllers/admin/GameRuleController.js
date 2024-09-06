const GameRule = require("../../models/GameRule.js");

module.exports.storeNumberSelection = async function (req, res, next) {
  GameRule.storeNumberSelections(req, res, function (data) {
    res.send(data);
  });
};

module.exports.storeNegativePoint = async function (req, res, next) {
  GameRule.storeNegativePoint(req, res, function (data) {
    res.send(data);
  });
};
module.exports.storeSuperNumber = async function (req, res, next) {
  GameRule.storeSuperNumber(req, res, function (data) {
    res.send(data);
  });
};

module.exports.storeBonusPoint = async function (req, res, next) {
  GameRule.storeBonusPoint(req, res, function (data) {
    res.send(data);
  });
};

module.exports.storePlayerRanking = async function (req, res, next) {
  GameRule.storePlayerRanking(req, res, function (data) {
    res.send(data);
  });
};
