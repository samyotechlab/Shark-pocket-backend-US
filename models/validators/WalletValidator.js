let Validator = require('validatorjs');

module.exports.addUserBalance = function (req) {
    var data = req;
    let rules = {
        user_id: "required",
        transaction_amount: "required"
    };
   let validation = new Validator(data, rules);
    
    return validation;
};