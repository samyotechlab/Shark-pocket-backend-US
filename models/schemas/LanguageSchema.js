var mongoose = require('mongoose');

const LanguageSchema = mongoose.Schema({
    language: { type: String, required: false, default: "" },
    created_at: { type: Number, required: false },
    updated_at: { type: Number, required: false },
    
});

module.exports = mongoose.model('language', LanguageSchema);