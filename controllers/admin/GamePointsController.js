const GamePoints = require('../../models/GamePoints.js');

module.exports.store = async function (req, res, next) {
    GamePoints.store(req, res, function (data) {
        res.send(data);
    });
};

module.exports.getDataByGameId = async function (req, res, next) {
    GamePoints.getDataByGameId(req, res, function (data) {
        res.send(data);
    });
};

module.exports.update = async function (req, res, next) {
    GamePoints.update(req, res, function (data) {
        res.send(data);
    });
};