var mongoose = require('mongoose');

const PointsCategorySchema = mongoose.Schema({
    title: { type: String, required: false, default: "" },
    points: { type: Number, required: false },
    status: { type: Number, required: false },
    created_at: { type: Number, required: false },
    updated_at: { type: Number, required: false },

});

module.exports = mongoose.model('PointsCategory', PointsCategorySchema);