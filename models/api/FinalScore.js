const FinalScore = require("../schemas/FinalScore.js");
const { getListResults } = require("../GameRule.js");
const ConstantJs = require("../../helpers/Constant.js");
const UtilJs = require("../../helpers/Util.js");
const mongoose = require("mongoose");
const moment = require("moment");
const lambda = require("../../helpers/AwsLambdaConfig.js");

module.exports.finalscore = async function (req, res, next) {
  const data = req?.body;
  // const data = JSON.parse(req?.decryptedData);

  const { game_id, ticket_id, user_id, defaultNumberStringData, superNumber } =
    data;

  const numberSelection = await getListResults();
  console.log("Number Selection Data:", numberSelection);
  const {
    oddSelection,
    superNumber: superNumberData,
    negativePoint,
    bonusPoint,
  } = numberSelection;

  const payload = {
    game_id,
    ticket_id,
    user_id,
    defaultNumberStringData,
    superNumber,
    oddSelection,
    superNumberData,
    negativePoint,
    bonusPoint,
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
    }

    try {
      const lambdaResponse = JSON.parse(data.Payload);
      const lambdaBody = JSON.parse(lambdaResponse.body);

      const originalData = lambdaBody.data;
      console.log("Lambda Response:", lambdaBody);

      const formattedResponse = {
        status: lambdaBody.status.toString(),
        message: "Game Score added Successfully",
        data: {
          ...originalData,
          is_played: 0,
          winning_amount: "0",
          __v: 0,
          created_at: new Date(originalData.created_at).getTime(),
          updated_at: new Date(originalData.updated_at).getTime(),
        },
      };

      return res.status(200).json(formattedResponse);
    } catch (parseError) {
      console.error("Error parsing Lambda response:", parseError);
      return res.status(500).json({ error: "Failed to parse Lambda response" });
    }
  });
};

// module.exports.finalscore = async function (req, res, next) {
//   // const data = JSON.parse(req?.decryptedData);
//   const data = req?.body;
//   const { game_id, ticket_id, user_id, defaultNumberStringData, superNumber } =
//     data;

//   if (
//     !defaultNumberStringData ||
//     !user_id ||
//     !ticket_id ||
//     !game_id ||
//     !superNumber
//   ) {
//     return res
//       .status(400)
//       .json({ error: "All required fields must be provided" });
//   }

//   const numberSelection = await getListResults();
//   const {
//     oddSelection,
//     superNumber: superNumberData,
//     negativePoint,
//     bonusPoint,
//   } = numberSelection;
//   const digits = String(defaultNumberStringData)?.split(",")?.map(Number);

//   const counts = {
//     odd: { oneDigit: 0, twoDigit: 0, threeDigit: 0, fourDigit: 0 },
//     even: { oneDigit: 0, twoDigit: 0, threeDigit: 0, fourDigit: 0 },
//     superMatch: 0,
//     prime: 0,
//   };

//   const matchingSuperNumbers = [];
//   const primeNumbers = [];

//   const isPrime = (num) => {
//     if ([1, 3, 5, 7, 9]?.includes(num) || num <= 1) return false;
//     for (let i = 2; i <= Math.sqrt(num); i++) {
//       if (num % i === 0) return false;
//     }
//     return true;
//   };

//   digits.forEach((num) => {
//     const strNum = String(num);
//     const len = strNum?.length;

//     if (num % 2 !== 0) {
//       if (len === 1) counts.odd.oneDigit++;
//       else if (len === 2) counts.odd.twoDigit++;
//       else if (len === 3) counts.odd.threeDigit++;
//       else if (len === 4) counts.odd.fourDigit++;

//       if (len > 1 && parseInt(strNum?.slice(-1)) === superNumber) {
//         counts.superMatch++;
//         matchingSuperNumbers.push(num);
//       }

//       if (isPrime(num)) {
//         counts.prime++;
//         primeNumbers.push(num);
//       }
//     } else {
//       if (len === 1) counts.even.oneDigit++;
//       else if (len === 2) counts.even.twoDigit++;
//       else if (len === 3) counts.even.threeDigit++;
//       else if (len === 4) counts.even.fourDigit++;
//     }
//   });

//   const calculateBonusPoints = (count, thresholds) => {
//     if (count >= 100) return thresholds.oddMoreThan100;
//     if (count >= 70) return thresholds.oddMoreThan70;
//     if (count >= 30) return thresholds.oddMoreThan30;
//     if (count >= 10) return thresholds.oddMoreThan10;
//     return 0;
//   };

//   const calculateSuperPoints = (count, thresholds) => {
//     if (count >= 20) return thresholds.superMoreThan20;
//     if (count >= 10) return thresholds.superMoreThan10;
//     if (count >= 5) return thresholds.superMoreThan5;
//     return 0;
//   };

//   const totalOddCount = Object.values(counts.odd).reduce((a, b) => a + b, 0);
//   const bonusPoints = calculateBonusPoints(totalOddCount, bonusPoint);
//   const superPoints = calculateSuperPoints(counts.superMatch, bonusPoint);

//   const oddNumberScore =
//     counts.odd.twoDigit * oddSelection.twoDigit +
//     counts.odd.threeDigit * oddSelection.threeDigit +
//     counts.odd.fourDigit * oddSelection.fourDigit;

//   const negativeScore =
//     counts.even.twoDigit * negativePoint.negTwoDigit +
//     counts.even.threeDigit * negativePoint.negThreeDigit +
//     counts.even.fourDigit * negativePoint.negFourDigit;

//   const superNumberScore = counts.superMatch * superNumberData.points;
//   const primeScore = counts.prime * bonusPoint.primeNumberPoints;

//   const totalScore =
//     oddNumberScore - negativeScore + superNumberScore + primeScore;
//   const finalScore = totalScore + bonusPoints + superPoints + superNumberScore;

//   try {
//     const finalResult = new FinalScore({
//       user_id,
//       ticket_id,
//       game_id,
//       score: finalScore,
//       wrong_selection_score: negativeScore,
//       bonus_point_score: { bonusPoints, superPoints },
//       prime_number: {
//         selected: counts.prime,
//         assignedScore: bonusPoint.primeNumberPoints,
//         score: primeScore,
//       },
//       super_number: {
//         selected: counts.superMatch,
//         assignedScore: superNumberData.points,
//         score: superNumberScore,
//       },
//       double_digit: {
//         selected: counts.odd.twoDigit,
//         assignedScore: oddSelection.twoDigit,
//         score: counts.odd.twoDigit * oddSelection.twoDigit,
//       },
//       triple_digit: {
//         selected: counts.odd.threeDigit,
//         assignedScore: oddSelection.threeDigit,
//         score: counts.odd.threeDigit * oddSelection.threeDigit,
//       },
//       quadruple_digit: {
//         selected: counts.odd.fourDigit,
//         assignedScore: oddSelection.fourDigit,
//         score: counts.odd.fourDigit * oddSelection.fourDigit,
//       },
//       even_number: {
//         selected: Object.values(counts.even).reduce((a, b) => a + b, 0),
//       },
//       selected_number: defaultNumberStringData,
//       super_number_selected: superNumber,
//       game_played_at: new Date(),
//       created_at: moment.utc().valueOf(),
//       updated_at: moment.utc().valueOf(),
//     });

//     const result = await finalResult.save();

//     // RANKING LOGIC
//     const userHighestScores = {};
//     const allUserScores = await FinalScore.find({
//       game_id: mongoose.Types.ObjectId(game_id),
//     })
//       .sort({ score: -1 })
//       .lean();

//     allUserScores.forEach((score) => {
//       const uid = String(score.user_id);
//       if (
//         !userHighestScores[uid] ||
//         userHighestScores[uid].score < score.score
//       ) {
//         userHighestScores[uid] = score;
//       }
//     });

//     const uniqueScores = Object.values(userHighestScores);

//     uniqueScores.sort((a, b) => {
//       if (a.score !== b.score) return b.score - a.score;
//       if (a.super_number.score !== b.super_number.score)
//         return b.super_number.score - a.super_number.score;
//       if (a.super_number.selected !== b.super_number.selected)
//         return b.super_number.selected - a.super_number.selected;
//       if (a.prime_number.selected !== b.prime_number.selected)
//         return b.prime_number.selected - a.prime_number.selected;
//       return a.even_number.selected - b.even_number.selected;
//     });

//     let currentRank = 1;
//     for (let i = 0; i < uniqueScores.length; i++) {
//       if (
//         i > 0 &&
//         uniqueScores[i].score === uniqueScores[i - 1].score &&
//         uniqueScores[i].super_number.score ===
//           uniqueScores[i - 1].super_number.score &&
//         uniqueScores[i].super_number.selected ===
//           uniqueScores[i - 1].super_number.selected &&
//         uniqueScores[i].prime_number.selected ===
//           uniqueScores[i - 1].prime_number.selected &&
//         uniqueScores[i].even_number.selected ===
//           uniqueScores[i - 1].even_number.selected
//       ) {
//         uniqueScores[i].rank = uniqueScores[i - 1].rank;
//       } else {
//         uniqueScores[i].rank = currentRank;
//       }
//       currentRank++;

//       await FinalScore.updateOne(
//         { _id: mongoose.Types.ObjectId(uniqueScores[i]._id) },
//         { $set: { rank: uniqueScores[i].rank } }
//       );
//     }

//     return next(
//       UtilJs.generateNormalOutput({
//         status: ConstantJs.status,
//         message: "Game Score added Successfully",
//         data: result,
//       })
//     );
//   } catch (error) {
//     console.error("Final Score Error: ", error);
//     return next(
//       UtilJs.generateNormalOutput({
//         status: ConstantJs.failStatus,
//         message: "Something Went Wrong",
//       })
//     );
//   }
// };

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
