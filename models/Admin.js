const mongoose = require('mongoose');
const Admin = require('./schemas/Admin.js');
const AdminValidator = require('./validators/AdminValidator.js');
const CommonHelper = require('../helpers/CommonHelper');
const UploadHelper = require('../helpers/UploadHelper');
const UserHelper = require('../helpers/UserHelper');
const jwt = require('jsonwebtoken');
const ConstantJs = require('../helpers/Constant')
const UtilJs = require('../helpers/Util.js');
const bcrypt = require('bcrypt')

module.exports.login = async function (req, res, next) {
    try {
        const password = req.body.password;
        const where = {
            mobile: req.body.mobile,
        };

        Admin.findOne().where(where).then(async function (data, err) {
            if (err) {
                return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: "Something Went Wrong" }))
            }
            if (!data) {
                return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: "User Authentication Fail" }))
            }
            const is_correct = await bcrypt.compare(password, data.password)
            var token = jwt.sign({
                admin_id: data._id,
            }, "secret", { expiresIn: "365D" });
            if (is_correct) {
                var id = (data._id);
                req.session.admin = data;
                CommonHelper.sessionrefresh(req);
                return next(UtilJs.returnJson({ status: ConstantJs.successStatus, message: "User Login Successfully", token: token, data: data }))
            } else {
                return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: "User Authentication Fail" }))
            }
        });
    } catch (error) {
        console.error("Error in login:", error);
        return next(
            UtilJs.generateNormalOutput({
                status: ConstantJs.failStatus,
                message: "User Authentication Fail",
            })
        );
    }
};