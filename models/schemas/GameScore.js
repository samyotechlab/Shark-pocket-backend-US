var mongoose = require('mongoose');

const GameScoreSchema = mongoose.Schema({
    game_id: { type: mongoose.Schema.Types.ObjectId, required: false },
    user_id: { type: mongoose.Schema.Types.ObjectId, required: false },
    ticket_id: { type: mongoose.Schema.Types.ObjectId, required: false },
    time_lapse: { type: String, required: false },
    score: { type: Number, required: false },
    wrong_selection: { type: Number, required: false },
    right_selection: { type: Number, required: false },
    prime_number: { type: Number, required: false },
    pair_first_number: { type: Number, required: false },
    pair_second_number: { type: Number, required: false },
    status: { type: Number, required: false },
    is_played: { type: Number, required: false, default:0 },
    created_at: { type: Number, required: true, default: 0 },
    updated_at: { type: Number, required: false, default: 0 },

});

module.exports = mongoose.model('GameScore', GameScoreSchema);