const HelpAndSupport = require('../../models/api/HelpAndSupport.js');

module.exports.store = async function (req, res, next) {
    HelpAndSupport.store(req, res, function (data) {
        res.send(data);
    });
};

module.exports.list = async function (req, res, next) {
    HelpAndSupport.list(req, res, function (data) {
        res.send(data);
    });
};
