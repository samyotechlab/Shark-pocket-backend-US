const mongoose = require('mongoose');

const AadhaarSchema = new mongoose.Schema({
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        required: false
    },
    aadhar_front: {
        type: String,
        required: false
    },
    aadhar_back: {
        type: String,
        required: false
    },
    mobile: {
        type: String,
        required: false,
        default: ""
    },
    status: {
        type: Number,
        required: false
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

module.exports = mongoose.model('AadhaarDocument', AadhaarSchema);
