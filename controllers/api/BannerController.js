const Banner = require('../../models/api/Banner.js');

module.exports.list = async function (req, res, next) {
    Banner.list(req, res, function (data) {
        res.send(data);
    });
};