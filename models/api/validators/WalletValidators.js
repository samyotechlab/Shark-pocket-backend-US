let Validator = require("validatorjs");

module.exports.store = function (req) {
  var data = req;
  let rules = {
    user_id: "required",
    transaction_amount: "required",
  };
 let validation = new Validator(data, rules);
  
  return validation;
};

module.exports.update = function (req) {
  var data = req;
  let rules = {
    _id: "required",
    user_id: "required",
    transaction_amount: "required",
  };
 let validation = new Validator(data, rules);
  
  return validation;
};
module.exports.invoice = function (req) {
  var data = req;
  let rules = {
    user_id: "required",
    wallet_id: "required",
  };
 let validation = new Validator(data, rules);
  return validation;
};
