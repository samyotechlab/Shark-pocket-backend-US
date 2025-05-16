var mongoose = require('mongoose');

const WinningsSchema = mongoose.Schema({
    user_id: { type: mongoose.Schema.Types.ObjectId, required: false },
    wallet_request_id: { type: mongoose.Schema.Types.ObjectId, required: false },
    winning_amount: { type: Number, required: false },
    user_amount: { type: Number, required: false },
    transaction_id: { type: String, required: false },
    transaction_note: { type: String, required: false },
    type: { type: Number, required: false },  //0 Debit, 1 Credit,
    tdsData: { type: mongoose.Schema.Types.Mixed, required: false },
    status: { type: Number, required: false },
    created_at: { type: Number, required: false },
    created_by: { type: String, required: false },
    updated_at: { type: Number, required: false },
    updated_by: { type: String, required: false },

});

module.exports = mongoose.model('WinningsWallet', WinningsSchema);