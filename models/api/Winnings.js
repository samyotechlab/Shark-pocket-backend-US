const mongoose = require('mongoose');
const Winnings = require('../schemas/Winnings.js');
const Game = require('../../models/Game.js');
const CommonHelper = require('../../helpers/CommonHelper');
const User = require('../schemas/User.js');
const ConstantJs = require('../../helpers/Constant.js');
const UtilJs = require('../../helpers/Util.js');
const Wallet = require('../../models/Wallet.js')
const moment = require("moment");

module.exports.list = async function (req, res, next) {
   try {
    let page =
    req.body.page !== undefined && req.body.page !== "" ? req.body.page : 1;
  let perPage = req.body.perPage !== undefined && req.body.perPage !== "" ? req.body.perPage : 10;
  let start = parseInt(page * perPage) - perPage;

  var s_data = {
    user_id: mongoose.Types.ObjectId(req.body.user_id),
  };
  if (req.body.type !== undefined) {
    s_data = Object.assign(s_data, { type: Number(req.body.type) });
  }
  const winningAmount = await Wallet.getById(req.body.user_id);
  var project = {
    _id: "$_id",
    user_id: "$user_id",
    game_id: { $ifNull: ["$game_id", null] },
    gameTitle: "",
    winning_amount: "$winning_amount",
    user_amount: "$user_amount",
    transaction_id: "$transaction_id",
    transaction_note: "$transaction_note",
    type: "$type",
    tds: "$tds",
    status: "$status",
    created_at: "$created_at",
  };
  Winnings.aggregate(
    [
      { $match: s_data },
      { $sort: { created_at: -1 } },
      { $skip: Number(start) },
      { $limit: Number(perPage) },
      // { $lookup: { from: "games", localField: "game_id", foreignField: "_id", as: "_game" } },
      // { $unwind: { "path": "$_game", "preserveNullAndEmptyArrays": false } },
      { $project: project },
    ],
    async function (err, data) {
      let total = await Winnings.aggregate([
        { $match: s_data },
        { $project: project },
      ]);
      total = total ? total.length : 0;
      if (data && data.length > 0) {
        await data
          .reduce(function (promiesRes, row, index) {
            return promiesRes.then(function (data_d) {
              return new Promise(async function (resolve, reject) {
                row.created_at = moment(row.created_at)
                .tz('Asia/Kolkata')
                .format("DD-MM-YYYY hh:mm:ss A");
                if (row.game_id) {
                  const gameDetails = await Game.getAllById(row.game_id);
                  // row.gameTitle = gameDetails.title;
                }
                console.log("row==>",row)
                resolve(row);
              });
            });
          }, Promise.resolve(null))
          .then(function (arrayOfResults) {
            return next({
              status: 1,
              message: "Data Loaded Successfully",
              data: data,
              totalRecords: total,
              totalEarning: winningAmount.total_earning,
            });
          });
      } else {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: "Data Loaded Successfully",
            totalRecords: 0,
          })
        );
      }
    }
  );
   } catch (error) {
      console.error("Error in listing winnings:", error);
      return next(
         UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: "Something Went Wrong",
         })
      );
    
   }
  };