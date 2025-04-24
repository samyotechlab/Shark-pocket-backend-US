const  mongoose  = require("mongoose");
const RangeModel = require("../schemas/RangeSchema");
const FinalScore = require("../schemas/FinalScore");

module.exports.addWinningRange = async function (data, res) {
  try {
    const { game_id, ranges } = data;

    if (!game_id || !Array.isArray(ranges) || ranges.length === 0) {
      return res.status(400).json({ error: "Invalid data format" });
    }

    const gameObjectId = mongoose.Types.ObjectId(game_id);

    let existingData = await RangeModel.findOne({ game_id: gameObjectId });

    if (existingData) {
      existingData.ranges = ranges;
      await existingData.save();
    } else {
      existingData = new RangeModel({ game_id: gameObjectId, ranges });
      await existingData.save();
    }

    const finalScores = await FinalScore.find({ game_id: gameObjectId }).sort({ rank: 1 });

    for (const score of finalScores) {
      const userRank = score?.rank;
      let winningAmount = 0;

      for (const range of ranges) {
        const { startRange, endRange, value } = range;
        if (userRank >= startRange && userRank <= endRange) {
          winningAmount = value;
          break;
        }
      }

      await FinalScore.findByIdAndUpdate(
        mongoose.Types.ObjectId(score._id),
        { winning_amount: winningAmount },
        { new: true }
      );
    }

    return res.status(201).json({
      message: existingData ? "Ranges updated successfully" : "Ranges added successfully",
      data: existingData
    });
  } catch (error) {
    console.error("Error in addWinningRange:", error);
    return res.status(500).json({ error: error.message });
  }
};

module.exports.getWinningRange = async function (game_id,res) {
    try {
        const rangeData = await RangeModel.findOne({ game_id:mongoose.Types.ObjectId(game_id) });
        if (!rangeData) {
          return res.status(404).json({ error: "No range data found for this game_id" });
        }
        res.json(rangeData);
      } catch (error) {
        console.error("Error in getWinningRange:", error);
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
        console.error("Error in updateWinningRange:", error);
        res.status(500).json({ error: error.message });
      }
    }