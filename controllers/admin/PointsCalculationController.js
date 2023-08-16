const PointsCalculation = require('../../models/PointsCalculation.js');

module.exports.store = async function (req, res, next) {
    PointsCalculation.store(req, res, function (data) {
        res.send(data);
    });
};

module.exports.list = async function (req, res, next) {
    PointsCalculation.list(req, res, function (data) {
        res.send(data);
    });
};
module.exports.getDataById = async function (req, res, next) {
    PointsCalculation.getDataById(req, res, function (data) {
        res.send(data);
    });
};

module.exports.update = async function (req, res, next) {
    PointsCalculation.update(req,res, function (data) {
        res.send(data);
    });
};