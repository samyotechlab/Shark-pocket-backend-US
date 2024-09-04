const FinalScore = require("../schemas/FinalScore.js");
const { getListResults } = require("../GameRule.js");
const ConstantJs = require("../../helpers/Constant.js");
const UtilJs = require("../../helpers/Util.js");

module.exports.finalscore = async function (req, res, next) {
  console.log("request body", req.body);

  const {
    number,
    score,
    user_id,
    ticket_id,
    game_id,
    superNumber,
    double_selection_count,
    triple_selection_count,
    quadruple_selection_count,
    prime_selection_count,
    super_number_selection_count,
    bonus_points,
    wrong_selection_points,
    total_score,
  } = req.body;
  if (!number) {
    return res.status(400).json({ error: "Number is required" });
  }
  if (!user_id || !ticket_id || !game_id) {
    return res
      .status(400)
      .json({ error: "user_id, ticket_id, and game_id are required" });
  }
  const numberSeletion = await getListResults();

  // console.log("numberSeletion", numberSeletion);

  const digits = String(number).split(",").map(Number);

  let oddOneDigitCount = 0;
  let oddTwoDigitCount = 0;
  let oddThreeDigitCount = 0;
  let oddFourDigitCount = 0;
  let evenTwoDigitCount = 0;
  let evenThreeDigitCount = 0;
  let evenFourDigitCount = 0;
  let superNumberMatchCount = 0;
  const matchingSuperNumbers = [];
  let primeCount = 0;
  const primeNumber = [];
  let bonusPoints = 0;
  let superPoints = 0;

  function isPrime(num) {
    if ([1, 3, 5, 7, 9].includes(num)) {
      return false;
    }

    if (num <= 1 || num == 3 || num == 5 || num == 7 || num == 9) {
      return false;
    }
    for (let i = 2; i <= Math.sqrt(num); i++) {
      if (num % i === 0) {
        return false;
      }
    }

    return true;
  }

  digits.forEach((num) => {
    const strNum = String(num);
    console.log(strNum);
    if (num % 2 !== 0) {
      if (strNum.length === 1) {
        oddOneDigitCount++;
      } else if (strNum.length === 2) {
        oddTwoDigitCount++;
      } else if (strNum.length === 3) {
        oddThreeDigitCount++;
      } else if (strNum.length === 4) {
        oddFourDigitCount++;
      }
      if (strNum.length > 1 && parseInt(strNum.slice(-1)) == superNumber) {
        superNumberMatchCount++;
        matchingSuperNumbers.push(num);
      }
      if (isPrime(strNum)) {
        primeCount++;
        primeNumber.push(strNum);
      }
    } else {
      if (strNum.length === 2) {
        evenTwoDigitCount++;
      } else if (strNum.length === 3) {
        evenThreeDigitCount++;
      } else if (strNum.length === 4) {
        evenFourDigitCount++;
      }
    }
  });
  console.log("oddTwoDigitCount", oddTwoDigitCount);
  console.log("oddTwoDigitCount", oddThreeDigitCount);
  console.log("oddTwoDigitCount", oddFourDigitCount);

  console.log("superNumberMAtchCount", superNumberMatchCount);

  const bonusOddSelectionCount =
    oddOneDigitCount +
    oddTwoDigitCount +
    oddThreeDigitCount +
    oddFourDigitCount;
  console.log("totalOddNumber", bonusOddSelectionCount);

  if (bonusOddSelectionCount >= 10 && bonusOddSelectionCount < 30) {
    bonusPoints += 10;
  } else if (bonusOddSelectionCount >= 30 && bonusOddSelectionCount < 70) {
    bonusPoints += 50;
  } else if (bonusOddSelectionCount >= 70 && bonusOddSelectionCount < 100) {
    bonusPoints += 75;
  } else if (bonusOddSelectionCount >= 100) {
    bonusPoints += 150;
  } else {
    console.log("no bonus point ");
  }

  if (superNumberMatchCount >= 5 && superNumberMatchCount < 10) {
    superPoints += 10;
  } else if (superNumberMatchCount >= 10 && superNumberMatchCount < 20) {
    superPoints += 30;
  } else if (superNumberMatchCount >= 20) {
    superPoints += 50;
  } else {
    console.log("no super number point ");
  }

  console.log("bonusPoints", bonusPoints);
  console.log("superPoints", superPoints);

  const oddNumberCalculate =
    oddTwoDigitCount * 2 + oddThreeDigitCount * 3 + oddFourDigitCount * 4;
  console.log("oddNumberCalculate", oddNumberCalculate);
  const negativeNumberCalculate =
    evenTwoDigitCount * 0.3 +
    evenThreeDigitCount * 0.45 +
    evenFourDigitCount * 0.6;

  const superNumberCalculate = superNumberMatchCount * 5;

  const primeNumberCalculate = primeCount * 10;

  const totalScore =
    oddNumberCalculate -
    negativeNumberCalculate +
    superNumberCalculate +
    primeNumberCalculate;
  console.log("finalScore", totalScore);
  console.log("negativeNumberCalculate", negativeNumberCalculate);
  const finalScore = totalScore + bonusPoints + superPoints;

  console.log("finalScore", finalScore);
  // const matchingSuperNumber = JSON.stringify(matchingSuperNumbers);
  const matchingSuperNumber = matchingSuperNumbers.join(",");

  // const primeNumbers = JSON.stringify(primeNumber);
  const primeNumbers = primeNumber.join(",");

  console.log("matchingSuperNumber", matchingSuperNumber);
  console.log("primeNumbers", primeNumbers);
  try {
    const finalResult = new FinalScore({
      user_id: user_id,
      ticket_id: ticket_id,
      game_id: game_id,
      score: finalScore,
      wrong_selection_score: negativeNumberCalculate,
      bonus_point_score: bonusPoints,
      prime_number: {
        selected: primeCount,
        assignedScore: 10,
        score: primeNumberCalculate,
      },
      super_number: {
        selected: superNumberMatchCount,
        assignedScore: numberSeletion.superNumber.points,
        score: superNumberCalculate,
      },
      double_digit: {
        selected: oddTwoDigitCount,
        assignedScore: numberSeletion.oddSelection.twoDigit,
        score: oddTwoDigitCount * numberSeletion.oddSelection.twoDigit,
      },
      triple_digit: {
        selected: oddThreeDigitCount,
        assignedScore: numberSeletion.oddSelection.threeDigit,
        score: oddThreeDigitCount * numberSeletion.oddSelection.threeDigit,
      },
      quadruple_digit: {
        selected: oddFourDigitCount,
        assignedScore: numberSeletion.oddSelection.fourDigit,
        score: oddFourDigitCount * numberSeletion.oddSelection.fourDigit,
      },
      game_played_at: new Date(),
      created_at: moment.utc().valueOf(),
      updated_at: moment.utc().valueOf(),
    });

    await finalResult.save(function (error, data) {
      console.log("==================================>");
      console.log("data", data);
      if (error) {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: trans.lang("message.something_went_wrong"),
          })
        );
      } else {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.status,
            message: trans.lang("message.gameScore.add_success"),
          })
        );
      }
    });
  } catch (error) {
    console.log("errroe", error);
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: trans.lang("message.something_went_wrong"),
      })
    );
  }
};
