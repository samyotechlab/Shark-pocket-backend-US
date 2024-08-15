var mongoose = require("mongoose");

const NegativePoints = mongoose.Schema({
  negTwoDigit: { type: Number, required: false, default: "" },
  negThreeDigit: { type: Number, required: false, default: "" },
  negFourDigit: { type: Number, required: false, default: "" },
});

module.exports = mongoose.model("NegativePoints", NegativePoints);
