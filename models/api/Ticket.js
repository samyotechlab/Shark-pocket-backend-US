const mongoose = require("mongoose");
const Ticket = require("../schemas/Ticket.js");
const User = require("../schemas/User.js");
const PurchaseTicket = require("../api/PurchaseTicket.js");
const GameScore = require("../api/GameScore.js");
const ConstantJs = require("../../helpers/Constant.js");
const UtilJs = require("../../helpers/Util.js");
const { use } = require("passport");

module.exports.list = async function (req, res, next) {
  let page =
    req.body.page !== undefined && req.body.page !== "" ? req.body.page : 1;
  let perPage = locals.pages;
  let start = parseInt(page * perPage) - perPage;

  var s_data = {
    status: { $ne: 2 },
    game_id: mongoose.Types.ObjectId(req.body.game_id),
  };
  var project = {
    _id: "$_id",
    title: "$title",
    price: "$price",
    entries: "$entries",
    game_id: "$game_id",
    status: "$status",
    created_at: "$created_at",
    updated_at: "$updated_at",
  };
  Ticket.aggregate(
    [
      { $match: s_data },
      { $sort: { _id: -1 } },
      { $skip: Number(start) },
      { $limit: Number(perPage) },
      { $project: project },
    ],
    async function (err, data) {
      let total = await Ticket.aggregate([
        { $match: s_data },
        { $project: project },
      ]);
      total = total ? total.length : 0;
      if (data && data.length > 0) {
        await data
          .reduce(function (promiesRes, row, index) {
            return promiesRes.then(function (data_d) {
              return new Promise(async function (resolve, reject) {
                row.created_at = moment(row.created_at).format("DD-MM-YYYY");
                row.updated_at = moment(row.updated_at).format("DD-MM-YYYY");

                resolve(row);
              });
            });
          }, Promise.resolve(null))
          .then(function (arrayOfResults) {
            return next({
              status: 1,
              message: trans.lang("message.loaded_success"),
              data: data,
              totalRecords: total,
            });
          });
      } else {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: trans.lang("message.ticket.not_found"),
          })
        );
      }
    }
  );
};

module.exports.getUserTickets = async function (req, res, next) {
  let page =
    req.body.page !== undefined && req.body.page !== "" ? req.body.page : 1;
  let perPage = locals.pages;
  let start = parseInt(page * perPage) - perPage;
  const userId = mongoose.Types.ObjectId(req.body.user_id);
  var s_data = {
    status: { $ne: 2 },
    game_id: mongoose.Types.ObjectId(req.body.game_id),
  };
  var project = {
    _id: "$_id",
    title: "$title",
    price: "$price",
    entries: "$entries",
    game_id: "$game_id",
    game_status: "$_game.status",
    status: "$status",
    created_at: "$created_at",
    updated_at: "$updated_at",
    remaining_entries: "",
    is_bought: "",
  };
  Ticket.aggregate(
    [
      {
        $lookup: {
          from: "games",
          localField: "game_id",
          foreignField: "_id",
          as: "_game",
        },
      },
      { $unwind: { path: "$_game", preserveNullAndEmptyArrays: true } },
      { $match: s_data },
      { $sort: { _id: -1 } },
      { $skip: Number(start) },
      { $limit: Number(perPage) },
      { $project: project },
    ],
    async function (err, data) {
      let total = await Ticket.aggregate([
        { $match: s_data },
        { $project: project },
      ]);
      total = total ? total.length : 0;

      if (data && data.length > 0) {
        await data
          .reduce(function (promiesRes, row, index) {
            return promiesRes.then(function (data_d) {
              return new Promise(async function (resolve, reject) {
                const ticketId = row._id;
                console.log("sgdygagd", ticketId);
                const purchaseData =
                  await PurchaseTicket.getSumOfPurchaseTicketEntries(
                    userId,
                    ticketId
                  );
                console.log("purchaseData=====>", purchaseData);
                if (purchaseData) {
                  let remainingEntries = 0;
                  let isBought = 0;
                  const scoreCount =
                    await GameScore.getCountByUserIdAndTicketId(
                      userId,
                      ticketId
                    );
                  console.log("scoreCount", scoreCount);
                  if (scoreCount) {
                    if (purchaseData > scoreCount) {
                      console.log("purchase data is greater than scorecount");
                      remainingEntries = purchaseData - scoreCount;
                      isBought = 1;
                    }
                    if (purchaseData === scoreCount) {
                      console.log("scoreCount is equal to purchase daat");
                      await GameScore.updateScoreByUserIdAndTicketId(
                        userId,
                        ticketId
                      );
                      remainingEntries = purchaseData - scoreCount;
                      isBought = 0;
                    }
                    row.remaining_entries = remainingEntries;
                    row.is_bought = isBought;
                  } else {
                    const totalEntries =
                      await PurchaseTicket.getSumOfPurchaseTicketEntries(
                        userId,
                        ticketId
                      );
                    console.log("total_entries", totalEntries);
                    const totalScorePlayed =
                      await GameScore.getPlayedCountByUserIdAndTicketId(
                        userId,
                        ticketId
                      );
                    console.log("totalscoredplayed", totalScorePlayed);
                    if (totalEntries === totalScorePlayed) {
                      row.remaining_entries = 0;
                      row.is_bought = 0; // 0- false/ 1 - true
                    } else {
                      row.remaining_entries = purchaseData;
                      row.is_bought = 1; // 0- false/ 1 - true
                    }
                  }
                } else {
                  row.remaining_entries = 0;
                  row.is_bought = 0; // 0- false/ 1 - true
                }
                resolve(row);
              });
            });
          }, Promise.resolve(null))
          .then(function (arrayOfResults) {
            return next({
              status: 1,
              message: trans.lang("message.loaded_success"),
              data: data,
              totalRecords: total,
            });
          });
      } else {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: trans.lang("message.ticket.not_found"),
          })
        );
      }
    }
  );
};
