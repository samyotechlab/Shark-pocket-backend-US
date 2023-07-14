const State = require('../../models/admin/State.js');

module.exports.list = async function (req, res, next) {
    State.list(req,res, function (data) {
        res.send(data);
    });
};