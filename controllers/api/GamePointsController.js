const GamePoints = require('../../models/api/GamePoints.js');

module.exports.getDataByGameId = async function (req, res, next) {
    GamePoints.getDataByGameId(req, res, function (data) {
        res.send(data);
    });
};