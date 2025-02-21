const GameScore = require("../../models/api/GameScore");

module.exports.store = async function (req, res, next) {
  GameScore.store(req, res, function (data) {
    res.send(data);
  });
};

module.exports.getScoreByUserIdAndGameId = function (req, res, next) {
  GameScore.getScoreByUserIdAndGameId(req, res, function (data) {
    res.send(data);
  });
};

module.exports.example = async function (req, res, next) {
  GameScore.example(req, res, function (data) {
    res.send(data);
  });
};

module.exports.getByDate = async function (req, res, next) {
  GameScore.getByDate(req, res, function (data) {
    res.send(data);
  });
};

module.exports.getByGameId = async function (req, res, next) {
  GameScore.getByGameId(req, res, function (data) {
    res.send(data);
  });
};

module.exports.getPlayedGamesByUserId = async function (req, res, next) {
  GameScore.getPlayedGamesByUserId(req, res, function (data) {
    res.send(data);
  });
};

module.exports.getScoreByParticularUserId = async function (req, res, next) {
  GameScore.getScoreByParticularUserId(req, res, function (data) {
    res.send(data);
  });
};

