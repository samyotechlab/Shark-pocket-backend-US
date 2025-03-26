const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const VersionSchema = new Schema({
  android: { type: mongoose.Types.Decimal128, required: true },
  ios: { type: mongoose.Types.Decimal128, required: true },
  created_at: { type: Number, required: true },
  updated_at: { type: Number, required: false },
});

module.exports = mongoose.model(
  "version",
  VersionSchema
);
