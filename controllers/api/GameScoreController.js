const GameScore = require('../../models/api/GameScore');


module.exports.store = async function (req, res, next) {
    GameScore.store(req,res, function (data) {
        res.send(data);
    });
};

module.exports.getAllScoreOfUser = function (req, res, next) {
    GameScore.getAllScoreOfUser(req, res, function (data) {
        res.send(data);
    });
};

module.exports.getByDate = async function (req, res, next) {
    GameScore.getByDate(req,res, function (data) {
        res.send(data);
    });
};

module.exports.getByGameId = async function (req, res, next) {
    GameScore.getByGameId(req,res, function (data) {
        res.send(data);
    });
};