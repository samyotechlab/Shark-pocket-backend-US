let Validator = require("validatorjs");

module.exports.store = function (req) {
  console.log("req", req);
  var data = req;
  let rules = {
    user_id: "required",
  };
  let validation = new Validator(data, rules, trans.validationLang());
  validation.setAttributeNames(trans.validationFieldLang());
  return validation;
};

module.exports.update = function (req) {
  console.log("req", req);
  var data = req;
  let rules = {
    _id: "required",
    user_id: "required",
  };
  let validation = new Validator(data, rules, trans.validationLang());
  validation.setAttributeNames(trans.validationFieldLang());
  return validation;
};
