const FinalScore = require("../schemas/FinalScore.js");
const { getListResults } = require("../GameRule.js");
const ConstantJs = require("../../helpers/Constant.js");
const UtilJs = require("../../helpers/Util.js");
const mongoose = require("mongoose");
const moment = require("moment");
const lambda = require("../../helpers/AwsLambdaConfig.js");

module.exports.finalscore = async function (req, res, next) {
  const data = JSON.parse(req?.decryptedData);
  // const data = req?.body;
  const { game_id, ticket_id, user_id, defaultNumberStringData, superNumber } =
    data;
  const numberSelection = await getListResults();
  const {
    oddSelection,
    superNumber: superNumberData,
    negativePoint,
    bonusPoint,
  } = numberSelection;

  const payload = {
    game_id: game_id,
    ticket_id: ticket_id,
    user_id: user_id,
    defaultNumberStringData: defaultNumberStringData,
    superNumber: superNumber,
    oddSelection: oddSelection,
    superNumberData: superNumberData,
    negativePoint: negativePoint,
    bonusPoint: bonusPoint,
  };

  const params = {
    FunctionName: "calculatePlayerRankings",
    InvocationType: "RequestResponse",
    Payload: JSON.stringify({ body: JSON.stringify(payload) }),
  };

  lambda.invoke(params, (err, data) => {
    if (err) {
      console.error("Error invoking Lambda:", err);
      return res
        .status(500)
        .json({ error: "Failed to invoke Lambda function" });
    } else {
      const response = JSON.parse(data.Payload);
      console.log("Lambda response:", response);
      return res.status(200).json(response);
    }
  });
};

module.exports.updateRanksForAllGames = async () => {
  try {
    // 1. get all unique game IDs
    const gameIds = await FinalScore.distinct("game_id");
    if (!gameIds || gameIds.length === 0) {
      console.log("No game data found.");
      return;
    }

    console.log(`Found ${gameIds.length} unique game_ids. Processing...`);

    for (const rawGameId of gameIds) {
      const gameId = mongoose.Types.ObjectId(rawGameId);
      console.log(`\n--- Processing game_id: ${gameId} ---`);

      // 2. fetch all scores for this game
      const allScores = await FinalScore.find({ game_id: gameId }).lean();
      console.log(`Fetched ${allScores.length} scores for game_id ${gameId}`);

      // 3. build map of highest per user
      const userHighest = {};
      allScores.forEach((score) => {
        if (!score?._id || !score?.user_id) return; // guard
        const uid = String(score.user_id);
        const existing = userHighest[uid];

        // replace if no existing or if this score wins the tiebreak
        if (
          !existing ||
          score.score > existing.score ||
          (score.score === existing.score &&
            (score.super_number?.score > existing.super_number?.score ||
              score.super_number?.selected > existing.super_number?.selected ||
              score.prime_number?.selected > existing.prime_number?.selected ||
              score.even_number?.selected > existing.even_number?.selected))
        ) {
          userHighest[uid] = score;
        }
      });

      const highestScores = Object.values(userHighest);
      if (highestScores.length === 0) {
        console.log(
          `  No valid highest scores found for game_id ${gameId}, skipping.`
        );
        continue;
      }

      // 4. sort highestScores with your tie‑break rules
      highestScores.sort((a, b) => {
        if (a.score !== b.score) return b.score - a.score;
        if (a.super_number.score !== b.super_number.score)
          return b.super_number.score - a.super_number.score;
        if (a.super_number.selected !== b.super_number.selected)
          return b.super_number.selected - a.super_number.selected;
        if (a.prime_number.selected !== b.prime_number.selected)
          return b.prime_number.selected - a.prime_number.selected;
        return b.even_number.selected - a.even_number.selected;
      });
      console.log(
        "  Sorted highestScores:",
        highestScores.map((s) => ({ _id: s._id, score: s.score }))
      );

      // 5. NULL out all ranks for this game in one go
      const nullRes = await FinalScore.updateMany(
        { game_id: gameId },
        { $set: { rank: null } }
      );
      console.log(
        `  Cleared ranks for game_id ${gameId}: matched=${nullRes.nModified}`
      );

      // 6. Assign ranks one by one
      let currentRank = 1;
      for (let i = 0; i < highestScores.length; i++) {
        const prev = highestScores[i - 1];
        let rankToSet = currentRank;

        // if exact tie with previous, carry forward rank
        if (
          i > 0 &&
          highestScores[i].score === prev.score &&
          highestScores[i].super_number.score === prev.super_number.score &&
          highestScores[i].super_number.selected ===
            prev.super_number.selected &&
          highestScores[i].prime_number.selected ===
            prev.prime_number.selected &&
          highestScores[i].even_number.selected === prev.even_number.selected
        ) {
          rankToSet = prev.rank;
        }
        highestScores[i].rank = rankToSet;

        const upd = await FinalScore.updateOne(
          { _id: mongoose.Types.ObjectId(highestScores[i]._id) },
          { $set: { rank: rankToSet } }
        );
        console.log(
          `    → [HIGHEST] _id=${highestScores[i]._id}  score=${highestScores[i].score}  rank=${rankToSet}  (updated=${upd.nModified})`
        );

        currentRank++;
      }
    }

    console.log("\nAll game ranks updated.");
  } catch (err) {
    console.error("Error in updateRanksForAllGames:", err);
  }
};
