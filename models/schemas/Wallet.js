var mongoose = require("mongoose");

const WalletSchema = mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, required: false },
  game_id: { type: mongoose.Schema.Types.ObjectId, required: false },
  ticket_id: { type: mongoose.Schema.Types.ObjectId, required: false },
  transaction_amount: { type: Number, required: false },
  total_balance: { type: Number, required: false },
  transaction_id: { type: String, required: false },
  merchant_transaction_id: { type: String, required: false },
  transaction_note: { type: String, required: false },
  type: { type: Number, required: false }, //0 Debit, 1 Credit,
  status: { type: Number, required: false },
  created_at: { type: Number, required: false },
  created_by: { type: String, required: false },
  updated_at: { type: Number, required: false },
  updated_by: { type: String, required: false },
  source: { type: String, required: false, default: "Phone Pay" },
});

module.exports = mongoose.model("Wallet", WalletSchema);
