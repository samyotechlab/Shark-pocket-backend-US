var mongoose = require('mongoose');

const NotificationSchema = mongoose.Schema({

    user_id: { type: mongoose.Schema.Types.ObjectId, required: false },
    title: { type: String, required: false, default: "" },
    description: { type: String, required: false, default: "" },
    type: { type: Number, required: false, default: "" },
    read: { type: Boolean, default: false },
    created_at: { type: Number, required: false },
    updated_at: { type: Number, required: false },
    status: { type: Number, required: false },
  
});

module.exports = mongoose.model('Notification', NotificationSchema);