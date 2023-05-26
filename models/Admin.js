const mongoose = require('mongoose');
const Admin = require('./schemas/Admin.js');
const AdminValidator = require('./validators/AdminValidator.js');
const CommonHelper = require('../helpers/CommonHelper');
const UploadHelper = require('../helpers/UploadHelper');
const UserHelper = require('../helpers/UserHelper');
const jwt = require('jsonwebtoken');
const ConstantJs = require('../helpers/Constant')
const UtilJs = require('../helpers/Util.js');





module.exports.login = function (req, res, next) {
    const password = req.body.password;
    const where = {
        mobile: req.body.mobile,
    };
    Admin.findOne().where(where).then(async function (data, err) {
        console.log(data,"data------")
        if (err) {
            return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.something_went_wrong')}))
        }
        if (!data) {
            console.log(data,"data------")
            return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.auth_fail')}))
        }
        var is_correct = CommonHelper.isPasswordCorrect(data.password, data.salt, password);
        var token = jwt.sign({
            admin_id: data._id,
        }, "secret", { expiresIn: "365D" });
        if (is_correct) {
            var id = (data._id);
            req.session.admin = data;
            console.log(req.session.admin,"req.session.admin====");
            CommonHelper.sessionrefresh(req);
            return next(UtilJs.returnJson({status:ConstantJs.successStatus, message:trans.lang('message.success_login'),token: token,data:data}))
        } else {
            return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.auth_fail')}))
        }
    });
};