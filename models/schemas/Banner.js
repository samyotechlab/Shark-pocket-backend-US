var mongoose = require('mongoose');

const BannerSchema = mongoose.Schema({
    banner: { type: Array, required: false, default: "" },
    banner_name: { type: String, required: false, default: "" },
    isClickable: { type: Boolean, required: false, default: false },
    sourceUrl: { type: String, required: false, default: "" },
    created_at: { type: Number, required: false },
    updated_at: { type: Number, required: false },
    status: { type: Number, required: false },
});


module.exports = mongoose.model('banner', BannerSchema);