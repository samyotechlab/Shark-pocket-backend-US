const Game = require('../../models/Game.js');

module.exports.store = async function (req, res, next) {
    Game.store(req, res, function (data) {
        res.send(data);
    });
};
module.exports.list = async function (req, res, next) {
    Game.list(req, res, function (data) {
        res.send(data);
    });
};
module.exports.delete = async function (req, res, next) {
    Game.delete(req, res, function (data) {
        res.send(data);
    });
};
module.exports.update = async function (req, res, next) {
    Game.update(req, res, function (data) {
        res.send(data);
    });
};
module.exports.getById = function (req, res, next) {
    Game.getById(req.params._id, function (data) {
        res.send(data);
    });
};

module.exports.status = function (req, res) {
    Game.status(req, function (data) {
        res.send(data);
    });
};

module.exports.endGame = function (req, res) {
    Game.endGame(req, function (data) {
        res.send(data);
    });
};

module.exports.abandonedGame = function (req, res) {
    Game.abandonedGame(req, function (data) {
        res.send(data);
    });
};

module.exports.addGameInfo=function(req, res,next){
    Game.addGameInfo(req, function (data) {
        res.send(data);
    });
}


module.exports.updateGameInfo=function(req, res,next){
    Game.updateGameInfo(req, function (data) {
        res.send(data);
    });
}


module.exports.getGameInfo=function(req, res,next){
    Game.getGameInfo(req, function (data) {
        res.send(data);
    });
}
module.exports.deleteGameInfo=function(req, res,next){
    Game.deleteGameInfo(req, function (data) {
        res.send(data);
    });
}


