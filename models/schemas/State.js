var mongoose = require('mongoose');

const StateSchema = mongoose.Schema({
    
    name: { type: String, required: false, default: "" },
    latitude: { type: String, required: false, default: "" },
    longitude: { type: String, required: false, default: "" },
    status: { type: Number, required: false, default: "" },
});

module.exports = mongoose.model('State', StateSchema);