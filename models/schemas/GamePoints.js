var mongoose = require('mongoose');

const GamePointsSchema = mongoose.Schema({
    game_id: { type: mongoose.Schema.Types.ObjectId, required: false },
    single_odd_digit: { type: Number, required: false },
    double_odd_digit: { type: Number, required: false },
    triple_odd_digit: { type: Number, required: false },
    prime_number: { type: Number, required: false },
    pair_first_number: { type: Number, required: false },
    pair_second_number: { type: Number, required: false },
    created_at: { type: Number, required: false },
    updated_at: { type: Number, required: false },

});

module.exports = mongoose.model('GamePoints', GamePointsSchema);