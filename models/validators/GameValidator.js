let Validator = require('validatorjs');

module.exports.store = function (req) {
    var data = req;
    let rules = {
        title: "required",
        description: "required",
        start_date: "required",
        end_date: "required",
        winning_cost: "required|numeric",
        enroll_cost: "required|numeric",
    };
    let validation = new Validator(data, rules, trans.validationLang());
    validation.setAttributeNames(trans.validationFieldLang());
    return validation;
};

module.exports.update = function (req) {
    var data = req;
    let rules = {
        _id: "required",
        title: "required",
        description: "required",
        start_date: "required",
        end_date: "required",
        winning_cost: "required|numeric",
        enroll_cost: "required|numeric",

    };
    let validation = new Validator(data, rules, trans.validationLang());
    validation.setAttributeNames(trans.validationFieldLang());
    return validation;
};