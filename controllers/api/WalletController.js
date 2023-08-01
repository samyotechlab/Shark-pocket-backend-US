const Wallet = require('../../models/api/Wallet.js');

module.exports.store = async function (req, res, next) {
        Wallet.store(req, res, function (data) {
        res.send(data);
    });
};

module.exports.list = async function (req, res, next) {
    Wallet.list(req,res, function (data) {
        res.send(data);
    });
};

// module.exports.store = async function (req, res, next) {
//         Wallet.winningStore(req, res, function (data) {
//         res.send(data);
//     });
// };