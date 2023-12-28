const Winnings = require('../../models/api/Winnings.js');

module.exports.list = async function (req, res, next) {
    Winnings.list(req, res, function (data) {
        res.send(data);
    });
};
