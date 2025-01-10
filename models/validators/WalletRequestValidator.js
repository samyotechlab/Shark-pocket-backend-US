let Validator = require("validatorjs");

module.exports.store = function (req) {
  var data = req;
  let rules = {
    user_id: "required",
    amount: "required",
  };
  let validation = new Validator(data, rules, trans.validationLang());
  validation.setAttributeNames(trans.validationFieldLang());
  return validation;
};

module.exports.approve = function (req) {
  console.log("req.body", req.body);
  var data = req;
  let rules = {
    _id: "required",
    amount: "required",
  };
  let validation = new Validator(data, rules, trans.validationLang());
  validation.setAttributeNames(trans.validationFieldLang());
  return validation;
};

module.exports.wallet = function (req) {
  var data = req;
  let rules = {
    user_id:"required",
    withdraw_request: "required"
  };
  let validation = new Validator(data, rules, trans.validationLang());
  validation.setAttributeNames(trans.validationFieldLang());
  return validation;
};

