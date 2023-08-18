let Validator = require('validatorjs');

// module.exports.getPoints = function (req) {
//     var data = req;
//     let rules = {
//         game_id: 'required',
//     };
//     let validation = new Validator(data, rules, trans.validationLang());
//     validation.setAttributeNames(trans.validationFieldLang());
//     return validation;
// };
module.exports.store = function (req) {
    var data = req;
    let rules = {
        single_odd_digit: 'required',
        double_odd_digit: 'required',
        triple_odd_digit: 'required',
        prime_number: 'required',
        pair_first_number: 'required',
        pair_second_number: 'required',
    };
    let validation = new Validator(data, rules, trans.validationLang());
    validation.setAttributeNames(trans.validationFieldLang());
    return validation;
};

module.exports.update = function (req) {
    var data = req;
    let rules = {
        _id:"required",
        single_odd_digit: 'required',
        double_odd_digit: 'required',
        triple_odd_digit: 'required',
        prime_number: 'required',
        pair_first_number: 'required',
        pair_second_number: 'required',
    };
    let validation = new Validator(data, rules, trans.validationLang());
    validation.setAttributeNames(trans.validationFieldLang());
    return validation;
};