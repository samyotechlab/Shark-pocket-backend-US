var mongoose = require('mongoose');

const UserSchema = mongoose.Schema({
    
    name: { type: String, required: false, default: "" },
    age: { type: Number, required: false, default: "" },
    otp: { type: Number, required: false, default: "" },
    state: { type: String, required: false, trim: true, default: "" },
    city: { type: String, required: false, trim: true, default: "" },
    gender: { type: Number, required: false, default: "" },
    mobile: { type: Number, required: false, default: "" },
    address: { type: String, trim: true, required: false },
    device_id: { type: String, trim: true, required: false },
    pin: { type: String, trim: true, required: false },
    confirm_pin: { type: String, trim: true, required: false },
    password: { type: String, trim: true, required: false },
    confirm_password: { type: String, trim: true, required: false },
    salt: { type: String, trim: true, required: false },
    pancard_no: { type: String, required: false, trim: true, default: "" },
    aadhar_no: { type: Number, required: false, default: "" },
    aadhar_image: { type: Array, required: false, default: "" },
    pancard_image: { type: Array, required: false, default: "" },
    image: { type: Array, required: false, default: "" },
    status: { type: Number, required: true, default: 0 },
    created_at: { type: Number, required: true, default: 0 },
    updated_at: { type: Number, required: false, default: 0 },
});

module.exports = mongoose.model('User', UserSchema);