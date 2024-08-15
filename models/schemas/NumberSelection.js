var mongoose = require("mongoose");

const NumberSelection = mongoose.Schema({
  oneDigit: { type: Number, required: false, default: "" },
  twoDigit: { type: Number, required: false, default: 0 },
  threeDigit: { type: Number, required: false, default: 0 },
  fourDigit: { type: Number, required: false, default: 0 },
});

module.exports = mongoose.model("NumberSelection", NumberSelection);
