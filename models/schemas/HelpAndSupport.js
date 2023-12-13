var mongoose = require('mongoose');

const HelpAndSupportSchema = mongoose.Schema({
    user_id: { type: mongoose.Schema.Types.ObjectId, required: false },
    title: { type: String, required: false },
    description: { type: String, required: false },
    status: { type: Number, required: false },
    created_at: { type: Number, required: false },
    created_by: { type: String, required: false },
    updated_at: { type: Number, required: false },
    updated_by: { type: String, required: false },

});

module.exports = mongoose.model('HelpAndSupport', HelpAndSupportSchema);