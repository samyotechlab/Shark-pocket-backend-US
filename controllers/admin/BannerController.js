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