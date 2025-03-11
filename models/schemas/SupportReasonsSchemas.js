var mongoose = require('mongoose');

const SupportTitleSchema = mongoose.Schema({
    title: { type: String, required: false, default: "" },
    
});

module.exports = mongoose.model('supportTitle', SupportTitleSchema);