const mongoose = require("mongoose");

const rangeSchema = new mongoose.Schema({
    game_id: { type: String, required: true },
    ranges: [
      {
        startRange: { type: Number, required: true ,default:0},
        endRange: { type: Number, required: true ,default:0},
        value: { type: String, required: true,default:"" },
      }
    ],
  });
  
 const RangeModel = mongoose.model("Range", rangeSchema);
   module.exports = RangeModel;