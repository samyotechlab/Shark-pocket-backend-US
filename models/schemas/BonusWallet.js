var mongoose = require('mongoose');
const { status } = require('../Game');

const BonusWallet = mongoose.Schema({
    user_id: { type: mongoose.Schema.Types.ObjectId, required: false },
    transaction_id: { type: String, required: false },
    status: { type: Number, required: false },
    type: {type:Number,required:false},  
    actual_amount: { type: Number, required: false },
    gst_amount: { type: Number, required: false },
    note:{type:String,required:false},
    created_at: { type: Date, default: new Date().valueOf().toString() },
    updated_at: { type: Date, default: new Date().valueOf().toString() }
    
});

module.exports = mongoose.model('bonuswallets', BonusWallet);