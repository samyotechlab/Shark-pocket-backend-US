const FinalScore = require("../schemas/FinalScore.js");
const { getListResults } = require("../GameRule.js");
const ConstantJs = require("../../helpers/Constant.js");
const UtilJs = require("../../helpers/Util.js");
const  mongoose  = require("mongoose");

module.exports.finalscore = async function (req, res, next) {
  const data = JSON.parse(req?.decryptedData)

  const game_id = data.game_id
  const ticket_id = data.ticket_id
  const user_id = data.user_id

  if (!data.defaultNumberStringData || !data.user_id || !data.ticket_id || !data.game_id || !data.superNumber) {
    return res
      .status(400)
      .json({ error: "All required fields must be provided" });
  }

  const numberSelection = await getListResults();

  const {
    oddSelection,
    superNumber: superNumberData,
    negativePoint,
    bonusPoint,
  } = numberSelection;

  const digits = String(data.defaultNumberStringData).split(",").map(Number);

  // Initialize counters
  const counts = {
    odd: { oneDigit: 0, twoDigit: 0, threeDigit: 0, fourDigit: 0 },
    even: { oneDigit: 0, twoDigit: 0, threeDigit: 0, fourDigit: 0 },
    superMatch: 0,
    prime: 0,
  };
  let superNumberMatche = 0;
  const matchingSuperNumbers = [];
  const primeNumbers = [];

  function isPrime(num) {
    if ([1, 3, 5, 7, 9].includes(num) || num <= 1) return false;
    for (let i = 2; i <= Math.sqrt(num); i++) {
      if (num % i === 0) return false;
    }
    return true;
  }

  // Process digits
  digits.forEach((num) => {
    const strNum = String(num);
    const len = strNum.length;

    if (num % 2 !== 0) {
      if (len === 1) counts.odd.oneDigit++;
      else if (len === 2) counts.odd.twoDigit++;
      else if (len === 3) counts.odd.threeDigit++;
      else if (len === 4) counts.odd.fourDigit++;

      if (len > 1 && parseInt(strNum.slice(-1)) == data.superNumber) {
        counts.superMatch++;
        matchingSuperNumbers.push(num);
      }

      if (isPrime(num)) {
        counts.prime++;
        primeNumbers.push(num);
      }
    }

    else {
      if (len === 1) counts.even.oneDigit++;
      else if (len === 2) counts.even.twoDigit++;
      else if (len === 3) counts.even.threeDigit++;
      else if (len === 4) counts.even.fourDigit++;
    }
  });

  // Calculate bonus points
  const calculateBonusPoints = (count, thresholds) => {
    if (count >= 100) return thresholds.oddMoreThan100;
    if (count >= 70) return thresholds.oddMoreThan70;
    if (count >= 30) return thresholds.oddMoreThan30;
    if (count >= 10) return thresholds.oddMoreThan10;
    return 0;
  };
  // Calculate super points
  const calculateSuperPoints = (count, thresholds) => {
    if (count >= 20) return thresholds.superMoreThan20;
    if (count >= 10) return thresholds.superMoreThan10;
    if (count >= 5) return thresholds.superMoreThan5;

    return 0;
  };

  const totalOddCount =
    counts.odd.oneDigit +
    counts.odd.twoDigit +
    counts.odd.threeDigit +
    counts.odd.fourDigit;

  const bonusPoints = calculateBonusPoints(totalOddCount, bonusPoint);

  const superPoints = calculateSuperPoints(counts.superMatch, bonusPoint);

  const oddNumberScore =
    counts.odd.twoDigit * oddSelection.twoDigit +
    counts.odd.threeDigit * oddSelection.threeDigit +
    counts.odd.fourDigit * oddSelection.fourDigit;

  const negativeScore =
    counts.even.twoDigit * negativePoint.negTwoDigit +
    counts.even.threeDigit * negativePoint.negThreeDigit +
    counts.even.fourDigit * negativePoint.negFourDigit;

  const superNumberScore = counts.superMatch * superNumberData.points;
  const primeScore = counts.prime * bonusPoint.primeNumberPoints;

  const superNumberMatches = digits.filter((number) => number == data.superNumber);
  if (superNumberMatches.length > 0) {
    superNumberMatche = counts.superMatch * superNumberData.points;
  }

  const totalScore =
    oddNumberScore - negativeScore + superNumberScore + primeScore;

  const finalScore = totalScore + bonusPoints + superPoints + superNumberMatche;

  try {
    const finalResult = new FinalScore({
      user_id,
      ticket_id,
      game_id,
      score: finalScore,
      wrong_selection_score: negativeScore,
      bonus_point_score: { bonusPoints, superPoints },
      prime_number: {
        selected: counts.prime,
        assignedScore: 10,
        score: primeScore,
      },
      super_number: {
        selected: counts.superMatch,
        assignedScore: superNumberData.points,
        score: superNumberScore,
      },
      double_digit: {
        selected: counts.odd.twoDigit,
        assignedScore: oddSelection.twoDigit,
        score: counts.odd.twoDigit * oddSelection.twoDigit,
      },
      triple_digit: {
        selected: counts.odd.threeDigit,
        assignedScore: oddSelection.threeDigit,
        score: counts.odd.threeDigit * oddSelection.threeDigit,
      },
      quadruple_digit: {
        selected: counts.odd.fourDigit,
        assignedScore: oddSelection.fourDigit,
        score: counts.odd.fourDigit * oddSelection.fourDigit,
      },
      even_number: {
        selected: counts?.even?.oneDigit + counts?.even?.twoDigit + counts?.even?.threeDigit + counts?.even?.fourDigit,
      },
      selected_number : data.defaultNumberStringData,
      super_number_selected: data.superNumber,
      game_played_at: new Date(),
      created_at: moment.utc().valueOf(),
      updated_at: moment.utc().valueOf(),
    });

    const result = await finalResult.save();
    const userHighestScores = {};

    const filteredScores = await FinalScore.find({game_id:mongoose.Types.ObjectId(game_id)})?.sort({ score: -1 })?.lean();
    filteredScores?.forEach((score) => {
      if (
        !userHighestScores[score?.user_id] ||
        userHighestScores[score?.user_id].score < score?.score
      ) {
        userHighestScores[score?.user_id] = score;
      }
    });

    const allScores = Object.values(userHighestScores);
     allScores?.sort((a, b) => {
       if (a?.score !== b?.score) return b?.score - a?.score;
       if (a?.super_number?.score !== b?.super_number?.score) return b?.super_number?.score - a?.super_number?.score;
       if (a?.super_number?.selected !== b?.super_number?.selected) return b?.super_number?.selected - a?.super_number?.selected;
       if (a?.prime_number?.selected !== b?.prime_number?.selected) return b?.prime_number?.selected - a?.prime_number?.selected;
       return a?.even_number?.selected - b?.even_number?.selected; 
     });
      let currentRank = 1;
     for (let i = 0; i < allScores?.length; i++) {
       if (i > 0 && 
           allScores[i]?.score === allScores[i - 1]?.score &&
           allScores[i]?.super_number?.score === allScores[i - 1]?.super_number?.score &&
           allScores[i]?.super_number?.selected === allScores[i - 1]?.super_number?.selected &&
           allScores[i]?.prime_number?.selected === allScores[i - 1]?.prime_number?.selected &&
           allScores[i]?.even_number?.selected === allScores[i - 1]?.even_number?.selected) {
         allScores[i].rank = allScores[i - 1]?.rank;
       } else {
         allScores[i].rank = currentRank;
       }
       currentRank++;
       await FinalScore.updateOne({ _id:mongoose.Types.ObjectId(allScores[i]?._id) }, { $set: { rank: allScores[i]?.rank } });
     }
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.status,
        message: trans.lang("message.gameScore.add_success"),
        data: result,
      })
    );
  } catch (error) {
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: trans.lang("message.something_went_wrong"),
      })
    );
  }
};

 module.exports.updateRanksForAllGames = async () => {
  try {
    const gameIds = await FinalScore.distinct("game_id");

    if (!gameIds.length) {
      console.log("No game data found.");
      return;
    }

    console.log(`Found ${gameIds?.length} unique game_ids. Processing...`);


    for (const game_id of gameIds) {
      console.log(`Processing ranks for game_id: ${game_id}`);
      const userHighestScores = {};

      const filteredScores = await FinalScore.find({game_id:mongoose.Types.ObjectId(game_id)})?.lean();
      filteredScores?.forEach((score) => {
        if (
          !userHighestScores[score?.user_id] ||
          userHighestScores[score?.user_id].score < score?.score
        ) {
          userHighestScores[score?.user_id] = score;
        }
      });

      const allScores = Object.values(userHighestScores);

      allScores?.sort((a, b) => {
        if (a?.score !== b?.score) return b?.score - a?.score;
        if (a?.super_number?.score !== b?.super_number?.score) return b?.super_number?.score - a?.super_number?.score;
        if (a?.super_number?.selected !== b?.super_number?.selected) return b?.super_number?.selected - a?.super_number?.selected;
        if (a?.prime_number?.selected !== b?.prime_number?.selected) return b?.prime_number?.selected - a?.prime_number?.selected;
        return a?.even_number?.selected - b?.even_number?.selected; 
      });
        let currentRank = 1;
      for (let i = 0; i < allScores?.length; i++) {
        if (i > 0 && 
            allScores[i]?.score === allScores[i - 1]?.score &&
            allScores[i]?.super_number?.score === allScores[i - 1]?.super_number?.score &&
            allScores[i]?.super_number?.selected === allScores[i - 1]?.super_number?.selected &&
            allScores[i]?.prime_number?.selected === allScores[i - 1]?.prime_number?.selected &&
            allScores[i]?.even_number?.selected === allScores[i - 1]?.even_number?.selected) {
          allScores[i].rank = allScores[i - 1]?.rank;
        } else {
          allScores[i].rank = currentRank;
        }
        currentRank++;
        await FinalScore.updateOne({ _id:mongoose.Types.ObjectId(allScores[i]?._id) }, { $set: { rank: allScores[i]?.rank } });
      }
        // Assign rank 0 to all other scores for the same users
    for (const score of filteredScores) {
      if (!userHighestScores[score.user_id] || userHighestScores[score.user_id]._id.toString() !== score._id.toString()) {
        await FinalScore.updateOne(
          { _id: mongoose.Types.ObjectId(score._id) },
          { $set: { rank: 0 } }
        );
      }
    }


      console.log(`Ranks updated successfully for game_id: ${game_id}`);
    }

  } catch (error) {
    console.error("Error updating ranks:", error);
  }
}