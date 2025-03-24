const Game = require("../../models/api/Game.js");

module.exports.list = async function (req, res, next) {
  Game.list(req, res, function (data) {
    res.send(data);
  });
};

module.exports.gameList = async function (req, res, next) {
  Game.gameList(req, res, function (data) {
    res.send(data);
  });
};

module.exports.gameListByUserId = async function (req, res, next) {
  Game.gameListByUserId(req, res, function (data) {
    res.send(data);
  });
};

module.exports.historyListByUserId = async function (req, res, next) {
  Game.historyListByUserId(req, res, function (data) {
    res.send(data);
  });
};