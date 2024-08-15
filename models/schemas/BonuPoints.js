var mongoose = require("mongoose");

const BonusPointSchema = mongoose.Schema({
  oddMoreThan10: { type: Number, required: false, default: 0 },
  oddMoreThan30: { type: Number, required: false, default: 0 },
  oddMoreThan70: { type: Number, required: false, default: 0 },
  oddMoreThan100: { type: Number, required: false, default: 0 },
  superMoreThan5: { type: Number, required: false, default: 0 },
  superMoreThan10: { type: Number, required: false, default: 0 },
  superMoreThan20: { type: Number, required: false, default: 0 },
  primeNumberPoints: { type: Number, required: false, default: 0 },
});

module.exports = mongoose.model("BonusPoint", BonusPointSchema);
