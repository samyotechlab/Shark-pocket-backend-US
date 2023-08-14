let Validator = require('validatorjs');



module.exports.signUp = function(data) {
    let rules = {
        name: "required",
        state: "required",
        gender: "required|numeric",
        mobile: "required|numeric",
        password: "required",
    };
    let validation = new Validator(data, rules, trans.validationLang());
    validation.setAttributeNames(trans.validationFieldLang());
    return validation;
};

module.exports.userUpdateProfile = function (data) {
    let rules = {
        name: "required",
        // age: "required|numeric",
        state: "required",
        gender: "required|numeric",
        mobile: "required|numeric",
        // address: "required",
        // aadhar_no: "required|numeric",
        // pancard_no: "required",
        // aadhar_image: "required",
        // pancard_image: "required",
        // image: "required"
    };
    let validation = new Validator(data, rules, trans.validationLang());
    validation.setAttributeNames(trans.validationFieldLang());
    return validation;
};

module.exports.generatePin = function (data) {
    let rules = {
        _id:"required",
        pin: "required",
    };
    let validation = new Validator(data, rules, trans.validationLang());
    validation.setAttributeNames(trans.validationFieldLang());
    return validation;
};

module.exports.userResetPin = function (data) {
    let rules = {
        old_pin: "required",
        new_pin: "required",
        confirm_pin: "required|same:new_pin"
    };
    let validation = new Validator(data, rules, trans.validationLang());
    validation.setAttributeNames(trans.validationFieldLang());
    return validation;
};

module.exports.verifyOtp = function (data) {
    let rules = {
        otp: "required",
        user_id:"required",
        // is_mobile_verified:"required"

    };
    let validation = new Validator(data, rules, trans.validationLang());
    validation.setAttributeNames(trans.validationFieldLang());
    return validation;
};

module.exports.verifyPasswordOtp = function (data) {
    let rules = {
        otp: "required",
        // is_mobile_verified:"required"

    };
    let validation = new Validator(data, rules, trans.validationLang());
    validation.setAttributeNames(trans.validationFieldLang());
    return validation;
};

module.exports.sendOtp = function (data) {
    let rules = {
        mobile:"required",
    };
    let validation = new Validator(data, rules, trans.validationLang());
    validation.setAttributeNames(trans.validationFieldLang());
    return validation;
};

