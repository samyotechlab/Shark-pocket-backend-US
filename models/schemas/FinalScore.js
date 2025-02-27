var mongoose = require("mongoose");
const BonuPoints = require("./BonuPoints");

const FinalScoreSchema = mongoose.Schema({
  game_id: { type: mongoose.Schema.Types.ObjectId, required: false },
  user_id: { type: mongoose.Schema.Types.ObjectId, required: false },
  ticket_id: { type: mongoose.Schema.Types.ObjectId, required: false },
  score: { type: Number, required: false },
  wrong_selection_score: { type: Number, required: false },
  // bonus_point_score: { type: Number, required: false },
  bonus_point_score: {
    bonusPoints: { type: Number, required: false },
    superPoints: { type: Number, required: false },
  },
  prime_number: {
    selected: { type: Number, required: false },
    assignedScore: { type: Number, required: false },
    score: { type: Number, required: false },
  },
  super_number: {
    selected: { type: Number, required: false },
    assignedScore: { type: Number, required: false },
    score: { type: Number, required: false },
  },
  double_digit: {
    selected: { type: Number, required: false },
    assignedScore: { type: Number, required: false },
    score: { type: Number, required: false },
  },
  triple_digit: {
    selected: { type: Number, required: false },
    assignedScore: { type: Number, required: false },
    score: { type: Number, required: false },
  },
  quadruple_digit: {
    selected: { type: Number, required: false },
    assignedScore: { type: Number, required: false },
    score: { type: Number, required: false },
  },
  even_number: {
    selected: { type: Number, required: false },
  },
  rank: { type: Number, required: false },
  game_played_at: { type: Date, required: false },
  selected_number: { type: String, required: false },
  created_at: { type: Number, required: true, default: 0 },
  updated_at: { type: Number, required: false, default: 0 },
  is_played: { type: Number, required: false, default: 0 },
  winning_amount: { type: String, required: false, default: "0" },
  is_displayed: { type: Number, required: false },
  super_number_selected: { type: Number, required: false },

  // 0 - false
  // 1 - true
});
module.exports = mongoose.model("FinalScore", FinalScoreSchema);
