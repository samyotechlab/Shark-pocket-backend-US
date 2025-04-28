let Validator = require("validatorjs");

module.exports.store = function (req) {
  var data = req;
  let rules = {
    title: "required",
    price: "required",
    entries: "required",
    game_id: "required",
    minimum_ticket_count: "required",
  };
  let validation = new Validator(data, rules);

  return validation;
};

module.exports.update = function (req) {
  var data = req;
  let rules = {
    _id: "required",
    title: "required",
    price: "required",
    entries: "required",
    game_id: "required",
    minimum_ticket_count: "required",
  };
  let validation = new Validator(data, rules);

  return validation;
};
