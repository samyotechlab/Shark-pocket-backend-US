let Validator = require('validatorjs');

module.exports.store = function (req) {
    var data = req;
    let rules = {
        user_id: "required",
        ticket_id: "required",
        game_id: "required",
        // ticket_price: "required",
        // entries: "required",
    };
    let validation = new Validator(data, rules, trans.validationLang());
    validation.setAttributeNames(trans.validationFieldLang());
    return validation;
};