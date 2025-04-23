let Validator = require('validatorjs');

module.exports.store = function (req) {
    var data = req;
    let rules = {
        user_id: "required",
        title: "required",
        description: "required",
    };
   let validation = new Validator(data, rules);
    
    return validation;
};

module.exports.broadcast = function (req) {
    var data = req;
    let rules = {
        title: "required",
        description: "required"
    };
   let validation = new Validator(data, rules);
    
    return validation;
};
