var mongoose = require("mongoose");

const TransactionSchema = mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, required: false },
  transaction_amount: { type: Number, required: false },
  actual_amount: { type: Number, required: false },
  gst_amount: { type: Number, required: false },
  transaction_id: { type: String, required: false },
  merchant_transaction_id: { type: String, required: false },
  transaction_note: { type: String, required: false },
  status: { type: Number, required: false }, //0-pending, 1- confirm, 2- cancel
  base64: { type: String, required: false },
  checksum: { type: String, required: false },
  paymentInstrument: { type: Object, required: false },
  created_at: { type: Number, required: false },
  created_by: { type: String, required: false },
  updated_at: { type: Number, required: false },
  updated_by: { type: String, required: false },

  source: { type: String, required: false, default: "Phone Pay" },
});

module.exports = mongoose.model("Transaction", TransactionSchema);
