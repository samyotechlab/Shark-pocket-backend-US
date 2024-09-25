var mongoose = require("mongoose");

const TaxInvoiceSchema = mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, required: false },
  wallet_id: { type: mongoose.Schema.Types.ObjectId, required: false },
  status: { type: Number, required: false, default: 0 },
  file_path: { type: String, required: false, default: "" },
  created_at: { type: Number, required: false },
  updated_at: { type: Number, required: false },
});
module.exports = mongoose.model("TaxInvoice", TaxInvoiceSchema);
