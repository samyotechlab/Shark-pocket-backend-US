const mongoose = require('mongoose');
const { def } = require('validatorjs/src/lang/en');

const BankAccountSchema = new mongoose.Schema({
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        required: false
    },
    bank_id: {
        type: mongoose.Schema.Types.ObjectId,
        required: false
    },
    bank_image: {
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
    remark: {
        type: String,
        required: false,
        default:""
    },
    reasons: {
        type: String,
        required: false,
        default:""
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

module.exports = mongoose.model('BankDocument', BankAccountSchema);
