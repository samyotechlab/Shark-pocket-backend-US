const mongoose = require('mongoose');
const User = require('../schemas/User');
// const Otp = require('../schemas/Otp');
const UserValidator = require('./validators/UserValidator');
const CommonHelper = require('../../helpers/CommonHelper');
const UploadHelper = require('../../helpers/UploadHelper');
const UserHelper = require('../../helpers/UserHelper');
const SmsHelper = require('../../helpers/SmsHelper');
const ConstantJs = require('../../helpers/Constant');
const UtilJs = require('../../helpers/Util');
const jwt = require('jsonwebtoken');
const { log } = require('node-env-file');
const { pipeline } = require('nodemailer/lib/xoauth2');


module.exports.isMobileExists = function (mobile, _id = false) {
    return new Promise(function (resolve, reject) {
        var where = { mobile: mobile };
        if (_id) {
            where._id = { $ne: _id };
        }
        User.findOne().where(where).then(function (data, err) {
            if (data)
                resolve(true);
            resolve(false);
        });
    });
};

module.exports.getById = function (id) {
    return new Promise(function (resolve, reject) {
        User.findOne().where({ _id: mongoose.Types.ObjectId(id) }).then(async function (data, err) {
            if (!data) {
                resolve(data); return;
            }
            resolve(data);
        });
    });
};

module.exports.getByMobile = function (mobile_number) {
    return new Promise(function (resolve, reject) {
        User.findOne().where({ mobile_number }).then(async function (data, err) {
            resolve(data);
            return;
        });
    });
};

module.exports.checkOtpMobile = function (mobile_number, otp) {
    return new Promise(function (resolve, reject) {
        User.findOne().where({ mobile_number, otp }).then(async function (data, err) {
            resolve(data);
            return;
        });
    });
};

module.exports.verifyOtp= async function(req, res, next){
    const self = this;
    const isValid = UserValidator.verifyOtp(req.body);
    if (isValid.fails()) {
        return next({ status: ConstantJs.errorStatus, message: CommonHelper.errorsAPIValidate(isValid.errors.errors), data: [] });
    }
    let userData = await self.getById(req.body.user_id);
    if(userData.otp == req.body.otp){
        User.updateOne({_id:req.body.user_id},{is_mobile_verified:1},function(err){
            return next(UtilJs.returnJson({status:ConstantJs.successStatus,message:trans.lang('message.user.otp_verify_success')}))
        });
    }
    else{
        return next(UtilJs.returnJson({status:ConstantJs.failStatus,message:trans.lang('message.something_went_wrong'),data:[]}))
    }
}


module.exports.signUp = async function (req, res, next) {
    const self = this;
    const isValid = UserValidator.signUp(req.body);
    if (isValid.fails()) {
        return next({ status: ConstantJs.errorStatus, message: CommonHelper.errorsAPIValidate(isValid.errors.errors), data: [] });
    }
    const mobile = (req.body.mobile)
    const isExistsUser = await self.isMobileExists(mobile);
    var salt_pass = CommonHelper.hashPassword(req.body.password);
    var otp = CommonHelper.generateOTP()
    if (!isExistsUser) {
        const userObjData = new User({
            name: req.body.name,
            state: req.body.state,
            city: req.body.city,
            gender:req.body.gender,
            mobile: req.body.mobile,
            password: salt_pass.hash,
            salt: salt_pass.salt,
            otp:otp,
            created_at: moment.utc().valueOf(),
            updated_at: moment.utc().valueOf(),
            status:ConstantJs.successStatus,
            pin:ConstantJs.failStatus,
            is_mobile_verified:ConstantJs.failStatus,
            is_verified:ConstantJs.failStatus,
            total_balance:ConstantJs.failStatus,
            wallet:ConstantJs.failStatus,
        });
        console.log("userObjData",userObjData)
        userObjData.save(async function (error, respData) {
            if (error) {
                return next(UtilJs.returnJson({status:ConstantJs.failStatus,message:trans.lang('message.something_went_wrong'),data:[]}))

            } else {
                return next(UtilJs.returnJson({status:ConstantJs.successStatus,message:trans.lang('message.loaded_success'),data:[{user_id:respData._id,mobile:respData.mobile,otp:respData.otp}]}))
            }
        });
    } else {
        return next(UtilJs.returnJson({status:ConstantJs.failStatus,message:trans.lang('message.user.mobile_already_exists'),data: []}))

    }
};

module.exports.userLogin = function (req, res, next) {
    const password = req.body.password;
    const where = {
        mobile: req.body.mobile,
    };
    User.findOne().where(where).then(async function (data, err) {
        if (err) {
            return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.something_went_wrong')}))
        }
        if (!data) {
            return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.auth_fail')}))
        }
        if(data.is_mobile_verified == 0){
            // Ill write down the code of OTP
            return next(UtilJs.returnJson({status:ConstantJs.notVerified, message:trans.lang('message.not_verified'),otp:data.otp,mobile:data.mobile}))
        }
        var is_correct = CommonHelper.isPasswordCorrect(data.password, data.salt, password);
        var token = jwt.sign({
            user_id: data._id,
        }, "secret", { expiresIn: "365D" });
        if (is_correct) {
            var id = (data._id);
            // data.image = await UserHelper.userAvatar(data.image);
            req.session.user = data;
            CommonHelper.sessionrefresh(req);
            return next(UtilJs.returnJson({status:ConstantJs.successStatus, message:trans.lang('message.success_login'),data:data,token: token}))
        } else {
            return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.auth_fail')}))
        }
    });
};

module.exports.profileUpdate = async function (req, res, next) {
    const self = this;
    const isValid = UserValidator.userUpdateProfile(req.body);
    if (isValid.fails()) {
        return next({ status: 2, message: CommonHelper.errorsValidate(isValid.errors.errors) });
    }
    const user_id = req.session.user._id;
    let userData = await self.getById(user_id);
    console.log(userData,"userData===")
    if (!userData) {
        return next({ status: 0, message: trans.lang('message.user.not_found') });
    }
    let user_data = {
        name: req.body.name,
        age: req.body.age,
        state: req.body.state,
        city: req.body.city,
        gender: req.body.gender,
        mobile: req.body.mobile,
        address: req.body.address,
        device_id: req.body.device_id,
        aadhar_no: req.body.aadhar_no,
        pancard_no: req.body.pancard_no,
        updated_at: moment.utc().valueOf(),
        status:ConstantJs.successStatus,
        pin:ConstantJs.failStatus
        // aadhar_image: req.body.aadhar_image,
        // pancard_image: req.body.pancard_image,
        // image: req.body.image,

    }
    await User.updateOne({ _id: user_id }, user_data);

    userData = await self.getById(user_id);
    req.session.user = userData;
    CommonHelper.sessionrefresh(req);
    return next({ status: 1, message: trans.lang('message.user.success_update_profile') });
};

module.exports.changePasswordUpdate = async function (req, res, next) {
    var self = this;
    let isValid = UserValidator.userResetPin(req.body);
    if (isValid.fails()) {
        return next({ status: 2, message: CommonHelper.errorsValidate(isValid.errors.errors) });
    }
    const user_id = req.tokendata.user_id;
    console.log(user_id,"123456")
    let userData = await self.getById(user_id);
    if (!userData) {
        return next({ status: 0, message: trans.lang('message.user.not_found'), user_id });
    }
    var is_correct = CommonHelper.isPasswordCorrect(userData.pin, userData.salt, req.body.old_pin + "");
    if (is_correct) {
        var password_arr = CommonHelper.hashPassword(req.body.new_pin.trim());
        await User.updateOne({ _id: user_id }, { pin: password_arr.hash, salt: password_arr.salt });

        return next({ status: 1, message: trans.lang('message.user.success_change_password') });
    } else {
        return next({ status: 0, message: trans.lang('message.something_went_wrong') });
    }
};

module.exports.generatePin = async function (req, res, next) {
    const isValid = UserValidator.generatePin(req.body);
    if (isValid.fails()) {
        return next({ status: 2, message: CommonHelper.errorsValidate(isValid.errors.errors) });
    }
    const subscriptionData = {
        pin: req.body.pin,
    }

    User.findOneAndUpdate({_id: mongoose.Types.ObjectId(req.body._id)}, subscriptionData,async function (err, data) {
        if (err) {
            return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.something_went_wrong')}))

        }
        if (!data) {
            return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.something_went_wrong')}))
        }
        const dd = await User.findById(req.body._id);
        return next(UtilJs.generateNormalOutput({status:ConstantJs.successStatus,message:trans.lang('message.loaded_success')}))
    });
};


 