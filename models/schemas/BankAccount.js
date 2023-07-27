var mongoose = require('mongoose');

const BankAccountSchema = mongoose.Schema({
    user_id: { type: mongoose.Schema.Types.ObjectId, required: false, default: "" },
    bank_name: { type: String, required: false, default: "" },
    ifsc_code: { type: String, required: false, default: "" },
    account_no: { type: Number, required: false, default: "" },
    status: { type: Number, required: false, default: "" },
  
});

module.exports = mongoose.model('BankAccount', BankAccountSchema);