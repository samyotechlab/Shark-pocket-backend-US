const GameScore = require('../../models/GameScore.js');

module.exports.getById = async function (req, res, next) {
    GameScore.getById(req,res, function (data) {
        res.send(data);
    });
};