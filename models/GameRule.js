const mongoose = require("mongoose");
const Numbers = require("./schemas/Numbers.js");
const UtilJs = require("../helpers/Util.js");
const ConstantJs = require("../helpers/Constant.js");
const NumberSelection = require("./schemas/NumberSelection.js");
const SuperNumber = require("./schemas/SuperNumber.js");
const NegativePoints = require("./schemas/NegativePoints.js");
const BonusPoint = require("./schemas/BonuPoints.js");
const PlayerRanking = require("./schemas/PlayerRanking.js");

module.exports.storeNumberSeletion = async function (req, res, next) {
  const { oneDigit, twoDigit, threeDigit, fourDigit } = req.body;
  const { id } = req.params;

  const data = {
    oneDigit,
    twoDigit,
    threeDigit,
    fourDigit,
  };

  try {
    const updatedDoc = await NumberSelection.findOneAndUpdate(
      { _id: id },
      data,
      { new: true }
    );
    if (!updatedDoc) {
      return res.status(404).json({
        status: ConstantJs.failStatus,
        message: "Number selection document not found",
      });
    }

    return res.json({
      status: ConstantJs.successStatus,
      numberSelection: updatedDoc,
    });
  } catch (err) {
    console.error("Error updating number selection:", err);
    return res.status(500).json({
      status: ConstantJs.failStatus,
      message: trans.lang("message.something_went_wrong"),
    });
  }
};

module.exports.storeNegativePoint = async function (req, res, next) {
  const { negTwoDigit, negThreeDigit, negFourDigit } = req.body;
  const { id } = req.params;
  const data = {
    negTwoDigit,
    negThreeDigit,
    negFourDigit,
  };
  try {
    const updatedDoc = await NegativePoints.findOneAndUpdate(
      { _id: id },
      data,
      {
        new: true,
      }
    );
    console.log("updatedDoc", updatedDoc);
    if (!updatedDoc) {
      return res.status(404).json({
        status: ConstantJs.failStatus,
        message: "Number selection document not found",
      });
    }

    return res.json({
      status: ConstantJs.successStatus,
      negativePoint: updatedDoc,
    });
  } catch (err) {
    console.error("Error updating number selection:", err);
    return res.status(500).json({
      status: ConstantJs.failStatus,
      message: trans.lang("message.something_went_wrong"),
    });
  }
};

module.exports.updateNegativePointById = async function (req, res, next) {
  const { id } = req.params;
  const { negTwoDigit, negThreeDigit, negFourDigit } = req.body;

  try {
    const updatedDoc = await NegativePoints.findByIdAndUpdate(
      id,
      {
        negTwoDigit,
        negThreeDigit,
        negFourDigit,
      },
      { new: true }
    );

    if (!updatedDoc) {
      return res.status(404).json({
        status: ConstantJs.failStatus,
        message: "Negative point document not found",
      });
    }

    return res.json({
      status: ConstantJs.successStatus,
      negativePoint: updatedDoc,
    });
  } catch (err) {
    return res.status(500).json({
      status: ConstantJs.failStatus,
      message: trans.lang("message.something_went_wrong"),
    });
  }
};

module.exports.superNumberStore = async function (req, res, next) {
  const { id } = req.params;
  const { points } = req.body;
  console.log("points", points);
  try {
    const updatedDoc = await SuperNumber.findByIdAndUpdate(
      id,
      { points },
      {
        new: true,
      }
    );

    if (!updatedDoc) {
      return res.status(404).json({
        status: ConstantJs.failStatus,
        message: "Negative point document not found",
      });
    }
    return res.json({
      status: ConstantJs.successStatus,
      negativePoint: updatedDoc,
    });
  } catch (err) {
    return res.status(500).json({
      status: ConstantJs.failStatus,
      message: trans.lang("message.something_went_wrong"),
    });
  }
};

module.exports.storeBonusPoint = async function (req, res, next) {
  const {
    oddMoreThan10,
    oddMoreThan30,
    oddMoreThan70,
    oddMoreThan100,
    superMoreThan5,
    superMoreThan10,
    superMoreThan20,
    primeNumberPoints,
  } = req.body;
  const { id } = req.params;
  const data = {
    oddMoreThan10: oddMoreThan10,
    oddMoreThan30: oddMoreThan30,
    oddMoreThan70: oddMoreThan70,
    oddMoreThan100: oddMoreThan100,
    superMoreThan5: superMoreThan5,
    superMoreThan10: superMoreThan10,
    superMoreThan20: superMoreThan20,
    primeNumberPoints: primeNumberPoints,
  };

  try {
    const updatedDoc = await BonusPoint.findOneAndUpdate({ _id: id }, data, {
      new: true,
    });
    console.log("updatedDoc", updatedDoc);
    if (!updatedDoc) {
      return res.status(404).json({
        status: ConstantJs.failStatus,
        message: "Number selection document not found",
      });
    }

    return res.json({
      status: ConstantJs.successStatus,
      bonusPoint: updatedDoc,
    });
  } catch (err) {
    console.error("Error updating number selection:", err);
    return res.status(500).json({
      status: ConstantJs.failStatus,
      message: trans.lang("message.something_went_wrong"),
    });
  }
};

async function getListResults() {
  try {
    const docs = await Numbers.findOne();
    const selected = await NumberSelection.findOne();
    const supernumber = await SuperNumber.findOne();
    const negativepoint = await NegativePoints.findOne();
    const bonuspoints = await BonusPoint.findOne();
    const palyerranking = await PlayerRanking.findOne();

    if (!docs) {
      return {
        status: ConstantJs.failStatus,
        message: "No documents found",
      };
    }

    return {
      status: ConstantJs.successStatus,
      message: "Results",
      numbers: docs,
      oddSelection: selected,
      superNumber: supernumber,
      negativePoint: negativepoint,
      bonusPoint: bonuspoints,
      playerRanking: palyerranking,
    };
  } catch (err) {
    console.error(err); // Log the error for debugging
    return {
      status: ConstantJs.failStatus,
      message: "Something went wrong",
    };
  }
}

module.exports = {
  getListResults,
};

module.exports.list = async function (req, res, next) {
  console.log("list show ");
  const result = await getListResults();
  console.log("result", result);
  return res.json(result);
};
// module.exports.list = async function (req, res, next) {
//   console.log("response json", res);
//   try {
//     const docs = await Numbers.findOne();
//     const selected = await NumberSelection.findOne();
//     const supernumber = await SuperNumber.findOne();
//     const negativepoint = await NegativePoints.findOne();
//     const bonuspoints = await BonusPoint.findOne();
//     const palyerranking = await PlayerRanking.findOne();
//     console.log(docs);
//     console.log(selected);
//     console.log(supernumber);
//     console.log(negativepoint);
//     console.log(bonuspoints);

//     if (!docs || docs.length === 0) {
//       return res.json({
//         status: ConstantJs.failStatus,
//         message: "No documents found",
//       });
//     }

//     return res.json({
//       status: ConstantJs.successStatus,
//       message: "Results",
//       numbers: docs,
//       oddSelection: selected,
//       superNumber: supernumber,
//       negativePoint: negativepoint,
//       bonusPoint: bonuspoints,
//       playerRanking: palyerranking,
//     });
//   } catch (err) {
//     return res.json({
//       status: ConstantJs.failStatus,
//       message: "Something went wrong",
//     });
//   }
// };

module.exports.storePlayerRanking = async function (req, res, next) {
  const { id } = req.params;
  const { ruleName, status } = req.body;

  try {
    const gameRules = await PlayerRanking.findByIdAndUpdate(
      id,
      { [ruleName]: status },
      { new: true }
    );
    res.json(gameRules);
  } catch (error) {
    res.status(500).send("Error updating game rule");
  }
};
