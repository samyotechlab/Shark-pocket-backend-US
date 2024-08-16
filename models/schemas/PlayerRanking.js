var mongoose = require("mongoose");

const PlayerRankingSchema = mongoose.Schema({
  high_score_desc: { type: Number, required: false },
  total_score_super_no_desc: { type: Number, required: false },
  total__super_no_sel_desc: { type: Number, required: false },
  total__prime_no_sel_desc: { type: Number, required: false },
  total__even_no_sel_desc: { type: Number, required: false },
});

module.exports = mongoose.model("PlayerRanking", PlayerRankingSchema);
