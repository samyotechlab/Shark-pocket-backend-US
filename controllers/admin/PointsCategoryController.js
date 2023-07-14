const PointsCategory = require('../../models/PointsCategory.js');

module.exports.store = async function (req, res, next) {
    PointsCategory.store(req, res, function (data) {
        res.send(data);
    });
};

module.exports.list = async function (req, res, next) {
    PointsCategory.list(req,res, function (data) {
        res.send(data);
    });
};

module.exports.update = async function (req, res, next) {
    PointsCategory.update(req,res, function (data) {
        res.send(data);
    });
};
module.exports.getById = function (req, res, next) {
    PointsCategory.getById(req.params._id, function (data) {
        res.send(data);
    });
};