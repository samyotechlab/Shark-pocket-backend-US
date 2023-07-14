var mongoose = require('mongoose');

const StateSchema = mongoose.Schema({
    
    state: { type: String, required: false, default: "" },
    latitude: { type: String, required: false, default: "" },
    longitude: { type: String, required: false, default: "" },
});

module.exports = mongoose.model('State', StateSchema);