const FinalScore = require("../schemas/FinalScore.js");
const { getListResults } = require("../GameRule.js");
const ConstantJs = require("../../helpers/Constant.js");
const UtilJs = require("../../helpers/Util.js");

module.exports.finalscore = async function (req, res, next) {
  console.log("req.decryptedData---->",req?.decryptedData) 
  const data = JSON.parse(req?.decryptedData)

  const game_id = data.game_id
  const ticket_id = data.ticket_id
  const user_id = data.user_id
  console.log("data.defaultNumberStringData",data.defaultNumberStringData)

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
      selected_number : data.defaultNumberStringData,
      game_played_at: new Date(),
      created_at: moment.utc().valueOf(),
      updated_at: moment.utc().valueOf(),
    });

    const result = await finalResult.save();
    console.log("result", result);
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.status,
        message: trans.lang("message.gameScore.add_success"),
        data: result,
      })
    );
  } catch (error) {
    console.log("error",error)
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: trans.lang("message.something_went_wrong"),
      })
    );
  }
};
