const mongoose = require('mongoose');
const Bonuswallet = require('../schemas/BonusWallet.js')
const ConstantJs = require("../../helpers/Constant.js");
const UtilJs = require("../../helpers/Util.js");
const { status } = require('../Game.js');
const moment = require("moment");

module.exports.GetBonusData = async function (req, res, next) {
  const id = req.body.user_id
  console.log("_id", id)
  try {
    const project = {
      note: 1,
      actual_amount: 1,
      gst_amount: 1,
      created_at: 1,
      updated_at: 1,
      type: 1,
      transaction_id: 1,
      status: 1,
    };
    Bonuswallet.aggregate(
      [
        {
          $match: {
            user_id: mongoose.Types.ObjectId(id),
            status: 0
          },
        },
        { $sort: { created_at: -1 } },
        { $project: project },
      ],

      async function (err, data) {
        console.log("data", data);
        if (err) {
          console.error("Error:", err);
          return next(
            UtilJs.generateNormalOutput({
              status: ConstantJs.failStatus,
              message: "An error occurred while fetching data",
            })
          );
        }
        if (data && data.length > 0) {
          await data.reduce(function (promiesRes, row, index) {
            return promiesRes.then(function (data_d) {
              return new Promise(async function (resolve, reject) {
                row.created_at = moment(row.created_at)
                  .tz('Asia/Kolkata')
                  .format("DD-MM-YYYY hh:mm:ss A");

                row.deposite_date = moment(row.updated_at)
                  .tz('Asia/Kolkata')
                  .format("DD-MM-YYYY hh:mm:ss A");

                row.request_raised = moment(row.created_at)
                  .tz('Asia/Kolkata')
                  .format("DD-MM-YYYY hh:mm:ss A");
                resolve(row);
              });
            });
          },
            Promise.resolve(null)).then(function (arrayOfResults) {
              return next({ status: 1, message: "Data Loaded Successfully", data: data });
            });
        } else {
          return next(
            UtilJs.generateNormalOutput({
              status: ConstantJs.failStatus,
              message: "Transaction not found",
            })
          );
        }
      }
    );
  } catch (error) {
    console.error("Error in fetching bonus data:", error);
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: "Something Went Wrong",
      })
    );
  }
};
