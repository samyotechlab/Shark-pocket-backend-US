const Notification = require('../../models/Notification.js');

module.exports.store = async function (req, res, next) {
    Notification.store(req, res, function (data) {
        res.send(data);
    });
};
module.exports.broadcast = async function (req, res, next) {
    Notification.broadcast(req, res, function (data) {
        res.send(data);
    });
};

module.exports.list = async function (req, res) {
    Notification.list(req, function (data) {
        res.send(data);
    });
};

module.exports.getNotificationById = function (req, res, next) {
    Notification.getNotificationById(req, function (data) {
        res.send(data);
    });
};

module.exports.markNotificationAsRead = function (req, res, next) {
    Notification.markNotificationAsRead(req, function (data) {
        res.send(data);
    });
};