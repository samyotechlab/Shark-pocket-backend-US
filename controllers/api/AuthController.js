const User = require('../../models/api/User');

exports.sendOtp = function (req, res, next) {
    User.sendOtp(req, res, function (data) {
        res.status(200).json(data);
    });
};

module.exports.signUp = function (req, res) {
    User.signUp(req, res, function (data) {
        res.send(data);
    });
};

// module.exports.login = function (req, res, next) {
//     User.userLogin(req, res, function (data) {
//         res.send(data);
//     });
// };

module.exports.login = function (req, res, next) {
    User.loginByPhoneNumber(req, res, function (data) {
        res.send(data);
    });
};

module.exports.loginWithoutOtp = function (req, res, next) {
    User.loginByPhoneNumberWithoutOtp(req, res, function (data) {
        res.send(data);
    });
};

module.exports.verifyOtp = function (req, res) {
    User.verifyOtp(req, res, function (data) {
        res.send(data);
    });
};

module.exports.verifyLogin = function (req, res) {
    User.verifyLogin(req, res, function (data) {
        res.send(data);
    });
};

module.exports.verifyPasswordOtp = function (req, res) {
    User.verifyPasswordOtp(req, res, function (data) {
        res.send(data);
    });
};

module.exports.profileUpdate = function (req, res, next) {
    User.profileUpdate(req, res, function (data) {
        res.send(data);
    });
};

module.exports.changePasswordUpdate = async function (req, res, next) {
    User.changePasswordUpdate(req, res, function (data) {
        res.send(data);
    });
};

module.exports.forgetPasswordUpdate = async function (req, res, next) {
    User.forgetPasswordUpdate(req, res, function (data) {
        res.send(data);
    });
};

module.exports.logout = function (req, res, next) {
    req.session.destroy(function () {
        return res.json({ message: trans.lang('message.user.success_logout') })
    });
};

module.exports.generatePin = function (req, res) {
    User.generatePin(req, res, function (data) {
        res.send(data);
    });
};


module.exports.getDetails = function (req, res, next) {
    User.getDetails(req, res, function (data) {
        res.send(data);
    });
};

module.exports.imageUpdate = function (req, res, next) {
    User.imageUpdate(req, res, function (data) {
        res.send(data);
    });
};
