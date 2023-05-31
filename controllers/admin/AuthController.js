const Admin = require('../../models/Admin.js');
const ejs = require('ejs');

// module.exports.index = async function (req, res, next) {
//         res.render('backend/auth/login', { layout: 'backend/auth/login' });
// };

module.exports.logout = function (req, res, next) {
    req.session.destroy(function () {
        return res.json({message:trans.lang('message.user.success_logout')})
    });
};

exports.login = function (req, res, next) {
    Admin.login(req, res, function (data) {
        res.send(data);
    });
};

// module.exports.changePassword = function (req, res, next) {
//     res.render('backend/profile/change_password', {
//         layout: 'backend/layouts/layout', pageTitle: 'Change Password'
//     });
// };

exports.resetPassword = function (req, res, next) {
    User.adminResetPassword(req, res, function (data) {
        res.status(200).json(data);
    });
};


// module.exports.editProfile = async function (req, res, next) {
//     const user_id = req.session.user._id;
//     const data = await User.getById(user_id);
//     res.render('backend/profile/edit_profile', {
//         layout: 'backend/layouts/layout', pageTitle: 'Edit Profile', data
//     });
// };

exports.updateProfile = function (req, res, next) {
    User.adminUpdateProfile(req, res, function (data) {
        res.status(200).json(data);
    });
};