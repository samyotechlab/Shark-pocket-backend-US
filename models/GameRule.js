const mongoose = require("mongoose");
const Numbers = require("./schemas/Numbers.js");
const ConstantJs = require("../helpers/Constant.js");
const NumberSelection = require("./schemas/NumberSelection.js");
const SuperNumber = require("./schemas/SuperNumber.js");
const NegativePoints = require("./schemas/NegativePoints.js");
const BonusPoint = require("./schemas/BonuPoints.js");
const PlayerRanking = require("./schemas/PlayerRanking.js");

const storeNumberSelections = async function (req, res, next) {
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
        message: "Document Not Found",
      });
    }
    return res.json({
      status: ConstantJs.successStatus,
      numberSelection: updatedDoc,
    });
  } catch (err) {
    console.error("Error updating number selections:", err);
    return res.status(500).json({
      status: ConstantJs.failStatus,
      message: "Something Went Wrong",
    });
  }
};

const storeNegativePoint = async function (req, res, next) {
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
    if (!updatedDoc) {
      return res.status(404).json({
        status: ConstantJs.failStatus,
        message: "Document Not Found",
      });
    }
    return res.json({
      status: ConstantJs.successStatus,
      negativePoint: updatedDoc,
    });
  } catch (err) {
    console.error("Error updating negative points:", err);
    return res.status(500).json({
      status: ConstantJs.failStatus,
      message: "Something Went Wrong",
    });
  }
};

const storeSuperNumber = async function (req, res, next) {
  const { id } = req.params;
  const { points } = req.body;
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
        message: "Document Not Found",
      });
    }
    return res.json({
      status: ConstantJs.successStatus,
      negativePoint: updatedDoc,
    });
  } catch (err) {
    console.error("Error updating super number:", err);
    return res.status(500).json({
      status: ConstantJs.failStatus,
      message: "Something Went Wrong",
    });
  }
};

const storeBonusPoint = async function (req, res, next) {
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
    if (!updatedDoc) {
      return res.status(404).json({
        status: ConstantJs.failStatus,
        message: "Document Not Found",
      });
    }
    return res.json({
      status: ConstantJs.successStatus,
      bonusPoint: updatedDoc,
    });
  } catch (error) {
    console.error("Error updating bonus points:", error);
    return res.status(500).json({
      status: ConstantJs.failStatus,
      message: "Something Went Wrong",
    });
  }
};
const storePlayerRanking = async function (req, res, next) {
  const { id } = req.params;
  const { ruleName, status } = req.body;

  try {
    const gameRules = await PlayerRanking.findByIdAndUpdate(
      id,
      { [ruleName]: status },
      { new: true }
    );
    return res.json({
      status: ConstantJs.successStatus,
      gameRules: gameRules,
    });
  } catch (error) {
    console.error("Error updating player ranking:", error);
    return res.status(500).json({
      status: ConstantJs.failStatus,
      message: "Something Went Wrong",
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

    if (
      !docs &&
      selected &&
      supernumber &&
      negativepoint &&
      bonuspoints &&
      palyerranking
    ) {
      return {
        status: ConstantJs.failStatus,
        message: "Data Not Found",
      };
    }
    return {
      status: ConstantJs.successStatus,
      message: "Data Loaded Successfully",
      numbers: docs,
      oddSelection: selected,
      superNumber: supernumber,
      negativePoint: negativepoint,
      bonusPoint: bonuspoints,
      playerRanking: palyerranking,
    };
  } catch (err) {
    console.error("Error fetching data:", err);
    return {
      status: ConstantJs.failStatus,
      message: "Something Went Wrong",
    };
  }
}
module.exports = {
  getListResults,
  storeNumberSelections,
  storeNegativePoint,
  storeSuperNumber,
  storeBonusPoint,
  storePlayerRanking,
};

module.exports.list = async function (req, res, next) {
  const result = await getListResults();
  return res.json(result);
};
