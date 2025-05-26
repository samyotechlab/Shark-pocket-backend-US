const mongoose = require("mongoose");
const RangeModel = require("../schemas/RangeSchema");
const FinalScore = require("../schemas/FinalScore");
const lambda = require("../../helpers/AwsLambdaConfig");

module.exports.addWinningRange = async function (data, res) {
  try {
    const { game_id, ranges } = data;

    if (!game_id || !Array.isArray(ranges) || ranges?.length === 0) {
      return res.status(400).json({ error: "Invalid data format" });
    }

    const params = {
      FunctionName: "winningRangeFunction",
      InvocationType: "RequestResponse",
      Payload: JSON.stringify({
        body: JSON.stringify({ game_id, ranges }),
      }),
    };

    console.log("params-->", params);

    const result = await lambda.invoke(params).promise();

    const responsePayload = JSON.parse(result.Payload);

    if (responsePayload.statusCode >= 400) {
      return res
        .status(responsePayload.statusCode)
        .json(JSON.parse(responsePayload.body));
    }

    return res.status(200).json(JSON.parse(responsePayload.body));
  } catch (error) {
    console.error("Error invoking Lambda:", error);
    return res.status(500).json({ error: "Failed to invoke Lambda function" });
  }
};

module.exports.getWinningRange = async function (game_id, res) {
  try {
    const rangeData = await RangeModel.findOne({
      game_id: mongoose.Types.ObjectId(game_id),
    });
    if (!rangeData) {
      return res
        .status(404)
        .json({ error: "No range data found for this game_id" });
    }
    res.json(rangeData);
  } catch (error) {
    console.error("Error in getWinningRange:", error);
    res.status(500).json({ error: error.message });
  }
};

module.exports.updateWinningRange = async function (game_id, data, res) {
  try {
    const { ranges } = data;

    if (!Array.isArray(ranges) || ranges.length === 0) {
      return res.status(400).json({ error: "Invalid data format" });
    }

    const updatedRange = await RangeModel.findOneAndUpdate(
      { game_id: mongoose.Types.ObjectId(game_id) },
      { ranges },
      { new: true }
    );

    if (!updatedRange) {
      return res
        .status(404)
        .json({ error: "No range data found for this game_id" });
    }

    res.json({ message: "Ranges updated successfully", data: updatedRange });
  } catch (error) {
    console.error("Error in updateWinningRange:", error);
    res.status(500).json({ error: error.message });
  }
};
