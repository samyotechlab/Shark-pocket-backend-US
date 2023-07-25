var mongoose = require('mongoose');

const TitleSchema = mongoose.Schema({
    title: { type: String, required: false, default: "" },
    price: { type: Number, required: false, default: "" },
    entries: { type: Number, required: false, default: "" },
    status: { type: Number, required: false },
    created_at: { type: Number, required: true, default: 0 },
    updated_at: { type: Number, required: false, default: 0 },

});

module.exports = mongoose.model('Tickets', TitleSchema);