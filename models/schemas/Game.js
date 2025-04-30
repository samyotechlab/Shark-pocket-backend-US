var mongoose = require('mongoose');

const GameSchema = mongoose.Schema({
    title: { type: String, required: false, default: "" },
    description: { type: String, required: false, default: "" },
    start_date: { type: Number, required: false, default: "" },
    end_date: { type: Number, required: false, default: "" },
    image: { type: Array, required: false, default: "" },
    image_name: { type: String, required: false, default: "" },
    winning_cost: { type: Number, required: false, default: "" },
    enroll_cost: { type: Number, required: false, default: "" },
    minmum_ticket_count:{type:Number,required:false,default:0},
    gameColor:{ type: String, required: false, default: "" },
    status: { type: Number, required: false },
    winning_price: { type: String, required: false, default: "" },
    game_info: [
        {
          language: { type: String, required: false ,default: ""},
          description: { type: String, required: false, default: "" },
        },
      ],
    frequency: { type: String, required: false, default: "" },
    questions: { type: String, required: false, default: "" },
});

module.exports = mongoose.model('Game', GameSchema);