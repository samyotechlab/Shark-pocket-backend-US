var mongoose = require('mongoose');

const PurchaseTicketsSchema = mongoose.Schema({
    user_id: { type: mongoose.Schema.Types.ObjectId, required: false },
    ticket_id: { type: mongoose.Schema.Types.ObjectId, required: false },
    game_id: { type: mongoose.Schema.Types.ObjectId, required: false },
    ticket_price: { type: Number, required: false },
    entries: { type: Number, required: false },
    transaction_id: { type: String, required: false },
    status: { type: Number, required: false },
    isRefunded:{type:Number,required:false,default:0},
    created_at: { type: Number, required: false },
    updated_at: { type: Number, required: false },

});

module.exports = mongoose.model('PurchaseTickets', PurchaseTicketsSchema);