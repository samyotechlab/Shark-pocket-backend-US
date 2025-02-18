const  mongoose  = require("mongoose");
const RangeModel = require("../schemas/RangeSchema");

module.exports.addWinningRange = async function (data,res) {
    try {
        const { game_id, ranges } = data;
    
        if (!game_id || !Array.isArray(ranges) || ranges?.length === 0) {
          return res.status(400).json({ error: "Invalid data format" });
        }
    
        const existingData = await RangeModel.findOne({ game_id:mongoose.Types.ObjectId(game_id) });
    
        if (existingData) {
          return res.status(400).json({ error: "Data already exists for this game_id" });
        }

        const newRange = new RangeModel({ game_id:mongoose.Types.ObjectId(game_id), ranges });
        await newRange.save();
    
      return  res.json({ message: "Ranges saved successfully", data: newRange });
      } catch (error) {
        return res.status(500).json({ error: error.message });
      }
}


module.exports.getWinningRange = async function (game_id,res) {
  console.log("===================>",game_id)
    try {
        const rangeData = await RangeModel.findOne({ game_id:mongoose.Types.ObjectId(game_id) });
        if (!rangeData) {
          return res.status(404).json({ error: "No range data found for this game_id" });
        }
        res.json(rangeData);
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    }

module.exports.updateWinningRange = async function (game_id, data,res) {
    try {
        const { ranges } = data;
    
        if (!Array.isArray(ranges) || ranges.length === 0) {
          return res.status(400).json({ error: "Invalid data format" });
        }
    
        const updatedRange = await RangeModel.findOneAndUpdate(
          { game_id:mongoose.Types.ObjectId(game_id) },
          { ranges },
          { new: true }
        );
    
        if (!updatedRange) {
          return res.status(404).json({ error: "No range data found for this game_id" });
        }
    
        res.json({ message: "Ranges updated successfully", data: updatedRange });
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    }