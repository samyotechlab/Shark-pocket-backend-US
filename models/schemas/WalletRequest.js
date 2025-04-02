var mongoose = require('mongoose');

const WalletRequestSchema = mongoose.Schema({
    user_id: { type: mongoose.Schema.Types.ObjectId, required: false },
    amount: { type: Number, required: false },
    paying_amount: { type: Number, required: false },
    status: { type: Number, required: false },
    image: { type: String, required: false },
    bank_id:{ type: mongoose.Schema.Types.ObjectId, required: false },
    razorpay_payout_data: { type: mongoose.Schema.Types.Mixed, required: false },
    created_at: { type: Number, required: false },
    created_by: { type: String, required: false },
    updated_at: { type: Number, required: false },
    updated_by: { type: String, required: false },

});

module.exports = mongoose.model('WalletRequest', WalletRequestSchema);