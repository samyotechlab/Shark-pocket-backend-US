const Banner = require('../../models/Banner.js');

module.exports.store = async function (req, res, next) {
    Banner.store(req, res, function (data) {
        res.send(data);
    });
};
module.exports.list = async function (req, res, next) {
    Banner.list(req, res, function (data) {
        res.send(data);
    });
};
module.exports.delete = async function (req, res, next) {
    Banner.delete(req, res, function (data) {
        res.send(data);
    });
};