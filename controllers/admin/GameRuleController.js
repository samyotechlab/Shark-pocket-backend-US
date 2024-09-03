const GameRule = require("../../models/GameRule");
module.exports.storeNumberSeletion = async function (req, res, next) {
  GameRule.storeNumberSeletion(req, res, function (data) {
    res.send(data);
  });
};

module.exports.storeNegativePoint = async function (req, res, next) {
  GameRule.storeNegativePoint(req, res, function (data) {
    res.send(data);
  });
};

module.exports.superNumberStore = async function (req, res, next) {
  GameRule.superNumberStore(req, res, function (data) {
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
