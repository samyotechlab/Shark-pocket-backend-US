const mongoose = require('mongoose');

const deletedBankAccountSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, required: true },
  account_no: { type: String, required: true },
  ifsc_code: { type: String, required: true },
  bank_name: { type: String, required: true },
  deleted_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('DeletedBankAccount', deletedBankAccountSchema);