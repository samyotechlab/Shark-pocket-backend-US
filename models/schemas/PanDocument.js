const mongoose = require('mongoose');

const PanSchema = new mongoose.Schema({
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        required: false
    },
    pan_card: {
        type: String,
        required: false
    },
    status: {
        type: Number,
        required: false
    },
    mobile: { 
        type: String, 
        required: false, 
        default: "" 
    },
    created_at: {
        type: Date,
        default: Date.now
    },
    updated_at: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('PanDocument', PanSchema);
