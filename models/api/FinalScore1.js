const FinalScore = require("../schemas/FinalScore.js");
const { getListResults } = require("../GameRule.js");
const ConstantJs = require("../../helpers/Constant.js");
const UtilJs = require("../../helpers/Util.js");
const moment = require("moment");

module.exports.finalscore = async function (req, res, next) {
  const { number, user_id, ticket_id, game_id, superNumber } = req.body;

  if (!number || !user_id || !ticket_id || !game_id) {
    return res
      .status(400)
      .json({ error: "All required fields must be provided" });
  }

  try {
    const numberSelection = await getListResults();
    const {
      oddSelection,
      superNumber: superNumberData,
      negativePoint,
      bonusPoint,
    } = numberSelection;
    const digits = String(number).split(",").map(Number);

    // Initialize counters
    const counts = {
      odd: [0, 0, 0, 0],
      even: [0, 0, 0, 0],
      superMatch: 0,
      prime: 0,
    };
    const matchingSuperNumbers = [];
    const primeNumbers = [];

    const isPrime = (num) =>
      num > 1 &&
      ![1, 3, 5, 7, 9].includes(num) &&
      Array(Math.floor(Math.sqrt(num)) + 1)
        .fill()
        .every((_, i) => i < 2 || num % i);

    digits.forEach((num) => {
      const len = String(num).length;
      const idx = len - 1;

      // Odd/even classification
      if (num % 2 === 0) counts.even[idx]++;
      else {
        counts.odd[idx]++;
        if (len > 1 && String(num).slice(-1) == superNumber)
          counts.superMatch++;
        if (isPrime(num)) counts.prime++;
      }
    });

    const calcBonus = (
      count,
      { moreThan100, moreThan70, moreThan30, moreThan10 }
    ) =>
      count >= 100
        ? moreThan100
        : count >= 70
        ? moreThan70
        : count >= 30
        ? moreThan30
        : count >= 10
        ? moreThan10
        : 0;

    const totalOddCount = counts.odd.reduce((a, b) => a + b);
    const bonusPoints = calcBonus(totalOddCount, bonusPoint);
    const superPoints = calcBonus(counts.superMatch, bonusPoint);

    const calcScore = (count, points) => count * points;
    const oddScore =
      calcScore(counts.odd[1], oddSelection.twoDigit) +
      calcScore(counts.odd[2], oddSelection.threeDigit) +
      calcScore(counts.odd[3], oddSelection.fourDigit);
    const negativeScore =
      calcScore(counts.even[1], negativePoint.negTwoDigit) +
      calcScore(counts.even[2], negativePoint.negThreeDigit) +
      calcScore(counts.even[3], negativePoint.negFourDigit);
    const superNumberScore = calcScore(
      counts.superMatch,
      superNumberData.points
    );
    const primeScore = calcScore(counts.prime, bonusPoint.primeNumberPoints);

    const finalScore =
      oddScore -
      negativeScore +
      superNumberScore +
      primeScore +
      bonusPoints +
      superPoints;

    const finalResult = new FinalScore({
      user_id,
      ticket_id,
      game_id,
      score: finalScore,
      wrong_selection_score: negativeScore,
      bonus_point_score: { bonusPoints, superPoints },
      prime_number: { selected: counts.prime, score: primeScore },
      super_number: { selected: counts.superMatch, score: superNumberScore },
      double_digit: {
        selected: counts.odd[1],
        score: calcScore(counts.odd[1], oddSelection.twoDigit),
      },
      triple_digit: {
        selected: counts.odd[2],
        score: calcScore(counts.odd[2], oddSelection.threeDigit),
      },
      quadruple_digit: {
        selected: counts.odd[3],
        score: calcScore(counts.odd[3], oddSelection.fourDigit),
      },
      game_played_at: new Date(),
      created_at: moment.utc().valueOf(),
      updated_at: moment.utc().valueOf(),
    });

    await finalResult.save();
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.status,
        message: trans.lang("message.gameScore.add_success"),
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
