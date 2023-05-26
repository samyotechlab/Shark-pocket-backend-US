var mongoose = require('mongoose');

const AdminSchema = mongoose.Schema({
    
    mobile: { type: Number, required: false, default: "" },
    password: { type: String, trim: true, required: false },
    gender: { type: Number, trim: true, required: false },
    name: { type: String, trim: true, required: false },
    password: { type: String, trim: true, required: false },
    confirm_password: { type: String, trim: true, required: false },
    status: { type: Number, trim: true, required: false },
    created_at: { type: Number, required: false },
    updated_at: { type: Number, required: false },
    salt: { type: String, trim: true, required: false },

});

module.exports = mongoose.model('Admin', AdminSchema);