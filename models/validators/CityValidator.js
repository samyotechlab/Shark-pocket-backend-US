let Validator = require('validatorjs');

module.exports.store = function (req) {
    var data = req;
    let rules = {
        name: "required",
    };
   let validation = new Validator(data, rules);
    
    return validation;
};

module.exports.update = function (req) {
    var data = req;
    let rules = {
        id: "required",
        name: "required",

    };
   let validation = new Validator(data, rules);
    
    return validation;
};