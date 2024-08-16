const FinalScore = require("./schemas/FinalScore.js");
const NumberSelection = require("./schemas/NumberSelection.js");

module.exports.finalscore = async function (req, res, next) {
  const { number, score, user_id, ticket_id, game_id, superNumber } = req.body;
  if (!number) {
    return res.status(400).json({ error: "Number is required" });
  }
  if (!user_id || !ticket_id || !game_id) {
    return res
      .status(400)
      .json({ error: "user_id, ticket_id, and game_id are required" });
  }
  const numberSeletion = NumberSelection.findOne();
  console.log(numberSeletion);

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
  const bonusOddSelectionCount =
    oddTwoDigitCount + oddThreeDigitCount + oddFourDigitCount;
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
  const oddNumberCalculate =
    oddTwoDigitCount * 2 + oddThreeDigitCount * 3 + oddFourDigitCount * 4;

  const negativeNumberCalculate =
    evenTwoDigitCount * 0.3 +
    evenThreeDigitCount * 0.45 +
    evenFourDigitCount * 0.6;

  const superNumberCalculate = superNumberMatchCount * 5;

  const primeNumberCalculate = primeCount * 10;

  const finalScore =
    oddNumberCalculate -
    negativeNumberCalculate +
    superNumberCalculate +
    bonusPoints +
    superPoints +
    primeNumberCalculate;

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
      two_digit_count: oddTwoDigitCount,
      three_digit_count: oddThreeDigitCount,
      four_digit_count: oddFourDigitCount,
      two_digit_neg_count: evenTwoDigitCount,
      three_digit_neg_count: evenThreeDigitCount,
      four_digit_neg_count: evenFourDigitCount,
      super_number_count: superNumberMatchCount,
      super_number: matchingSuperNumber,
      prime_no_selection_count: primeCount,
      prime_number: primeNumbers,
      bonus_odd_selection_count: bonusPoints,
      bonus_super_no_selection_count: superPoints,
    });

    await finalResult.save();

    return res
      .status(201)
      .json({ message: "Game result saved successfully", status: 1 });
  } catch (error) {
    console.error("Error saving game result:", error);
    return res.status(500).json({ message: "Failed", status: 0 });
  }
};
