const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const UserWinningExpectationSchema = new Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    default: "",
  },
  game_id: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    default: "",
  },
  userExpectations: {
    type: String,
    required: true,
    default: "",
  },
  created_at: { type: Number, required: true },
  updated_at: { type: Number, required: false},
});

module.exports = mongoose.model(
  "UserWinningExpectation",
  UserWinningExpectationSchema
);
