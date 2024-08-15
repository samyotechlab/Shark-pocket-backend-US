var mongoose = require("mongoose");

const SuperNumberSchema = mongoose.Schema({
  supernumber: { type: String, required: false, default: "" },
  points: { type: Number, required: false, default: "" },
});

module.exports = mongoose.model("SuperNumber", SuperNumberSchema);
