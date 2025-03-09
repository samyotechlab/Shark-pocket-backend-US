var mongoose = require('mongoose');

const ReasonSchema = mongoose.Schema({
    reason: { type: String, required: false, default: "" },
    
});

module.exports = mongoose.model('reason', ReasonSchema);