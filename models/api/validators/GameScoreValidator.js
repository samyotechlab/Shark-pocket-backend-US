let Validator = require('validatorjs');

module.exports.store = function (req) {
    var data = req;
    let rules = {
        user_id: "required",
        ticket_id: "required",
        game_id: "required",
        score: "required",
    };
   let validation = new Validator(data, rules);
    
    return validation;
};