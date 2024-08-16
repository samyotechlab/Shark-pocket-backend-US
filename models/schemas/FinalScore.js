var mongoose = require("mongoose");

const FinalScoreSchema = mongoose.Schema({
  game_id: { type: mongoose.Schema.Types.ObjectId, required: false },
  user_id: { type: mongoose.Schema.Types.ObjectId, required: false },
  ticket_id: { type: mongoose.Schema.Types.ObjectId, required: false },
  score: { type: Number, required: false },

  two_digit_count: { type: Number, required: false },
  two_digit_score: { type: Number, required: false },
  three_digit_count: { type: Number, required: false },
  three_digit_score: { type: Number, required: false },
  four_digit_count: { type: Number, required: false },
  four_digit_score: { type: Number, required: false },

  two_digit_neg_count: { type: Number, required: false },
  two_digit_neg_score: { type: Number, required: false },
  three_digit_neg_count: { type: Number, required: false },
  three_digit_neg_score: { type: Number, required: false },
  four_digit_neg_count: { type: Number, required: false },
  four_digit_neg_score: { type: Number, required: false },

  super_number_count: { type: Number, required: false },
  super_number: { type: String, required: false },
  super_number_score: { type: Number, required: false },

  bonus_odd_selection_count: { type: Number, required: false },
  bonus_odd_selection_score: { type: Number, required: false },

  bonus_super_no_selection_count: { type: Number, required: false },
  bonus_super_no_selection_score: { type: Number, required: false },

  prime_no_selection_count: { type: Number, required: false },
  prime_number: { type: String, required: false },
  prime_number_score: { type: Number, required: false },

  created_at: { type: Number, required: true, default: 0 },
  updated_at: { type: Number, required: false, default: 0 },
});
module.exports = mongoose.model("FinalScore", FinalScoreSchema);
