const Documents = require('../../models/api/Documents.js');

module.exports.store = async function (req, res, next) {
        Documents.store(req, res, function (data) {
        res.send(data);
    });
};

module.exports.update = function (req, res) {
        Documents.update(req,res, function (data) {
        res.send(data);
    });
};

module.exports.getById = function (req, res, next) {
    Documents.getById(req.params._id, function (data) {
        res.send(data);
    });
};
