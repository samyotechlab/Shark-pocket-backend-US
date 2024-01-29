const Transaction = require('../../models/api/Transaction.js');

module.exports.store = async function (req, res, next) {
    Transaction.store(req, res, function (data) {
        res.send(data);
    });
};