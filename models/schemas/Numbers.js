var mongoose = require("mongoose");

const NumberSchema = mongoose.Schema({
  start_no: { type: String, required: false, default: {} },
  end_no: { type: String, required: false, default: {} },
});

module.exports = mongoose.model("Numbers", NumberSchema);
