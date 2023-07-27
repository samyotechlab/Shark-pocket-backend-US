let Validator = require('validatorjs');

module.exports.store = function (req) {
    var data = req;
    let rules = {
        bank_name: "required",
        ifsc_code: "required",
        account_no: "required",
        user_id: "required",
    };
    let validation = new Validator(data, rules, trans.validationLang());
    validation.setAttributeNames(trans.validationFieldLang());
    return validation;
};

module.exports.update = function (req) {
    var data = req;
    let rules = {
        _id: "required",
        bank_name: "required",
        ifsc_code: "required",
        account_no: "required",
        // user_id: "required",

    };
    let validation = new Validator(data, rules, trans.validationLang());
    validation.setAttributeNames(trans.validationFieldLang());
    return validation;
};