var mongoose = require('mongoose');

const DocumentsSchema = mongoose.Schema({
    user_id: { type: mongoose.Schema.Types.ObjectId, required: false },
    aadhar_front: { type: [String], required: false, default: "" },
    aadhar_back: { type: [String], required: false, default: "" },
    pancard: { type: [String], required: false, default: "" },
    status: { type: Number, required: false },
    created_at: { type: Number, required: false },
    created_by: { type: String, required: false },
    updated_at: { type: Number, required: false },
    updated_by: { type: String, required: false },

});

module.exports = mongoose.model('Documents', DocumentsSchema);