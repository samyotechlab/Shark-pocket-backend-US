const HelpAndSupport = require('../../models/HelpAndSupport.js');

module.exports.list = async function (req, res, next) {
    HelpAndSupport.list(req, res, function (data) {
        res.send(data);
    });
};
