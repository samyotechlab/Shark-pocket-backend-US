let Validator = require('validatorjs');



module.exports.signUp = function(data) {
    let rules = {
        name: "required",
        age: "required|numeric",
        state: "required",
        city: "required",
        gender: "required|numeric",
        mobile: "required|numeric",
        address: "required",
        pin: "required|numeric",
        confirm_pin: "required|same:pin",
        device_id: "required",
        aadhar_no: "required|numeric",
        pancard_no: "required",
        // aadhar_image: "required",
        // pancard_image: "required",
        // image: "required",
    };
    let validation = new Validator(data, rules, trans.validationLang());
    validation.setAttributeNames(trans.validationFieldLang());
    return validation;
};

module.exports.userUpdateProfile = function (data) {
    let rules = {
        name: "required",
        // age: "required|numeric",
        // state: "required",
        // city: "required",
        // gender: "required|numeric",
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