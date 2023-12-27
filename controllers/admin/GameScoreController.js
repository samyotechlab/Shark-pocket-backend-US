const GameScore = require('../../models/GameScore.js');

module.exports.list = async function (req, res, next) {
    GameScore.list(req, res, function (data) {
        res.send(data);
    });
};

// module.exports.getById = async function (req, res, next) {
//     GameScore.getById(req,res, function (data) {
//         res.send(data);
//     });
// };


module.exports.getByUserId = async function (req, res, next) {
    GameScore.getByUserId(req, res, function (data) {
        res.send(data);
    });
};

module.exports.getByGameId = async function (req, res, next) {
    GameScore.getByGameId(req, res, function (data) {
        res.send(data);
    });
};

module.exports.getByDate = async function (req, res, next) {
    GameScore.getByDate(req, res, function (data) {
        res.send(data);
    });
};

module.exports.getByDate = async function (req, res, next) {
    GameScore.getByDate(req, res, function (data) {
        res.send(data);
    });
};