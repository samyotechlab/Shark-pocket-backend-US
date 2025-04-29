const mongoose = require("mongoose");
const Ticket = require("../schemas/Ticket.js");
const User = require("../schemas/User.js");
const PurchaseTicket = require("../api/PurchaseTicket.js");
const GameScore = require("../api/GameScore.js");
const ConstantJs = require("../../helpers/Constant.js");
const UtilJs = require("../../helpers/Util.js");
const moment = require("moment");

module.exports.list = async function (req, res, next) {
  try {
    let page =
      req.body.page !== undefined && req.body.page !== "" ? req.body.page : 1;
    let perPage =
      req.body.perPage !== undefined && req.body.perPage !== ""
        ? req.body.perPage
        : 10;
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
                message: "Data Loaded Successfully",
                data: data,
                totalRecords: total,
              });
            });
        } else {
          return next(
            UtilJs.generateNormalOutput({
              status: ConstantJs.failStatus,
              message: "Ticket Not Found",
            })
          );
        }
      }
    );
  } catch (error) {
    console.error("Error in listing tickets:", error);
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: "Something Went Wrong",
      })
    );
  }
};

module.exports.getUserTickets = async function (req, res, next) {
  try {
    let page =
      req.body.page !== undefined && req.body.page !== "" ? req.body.page : 1;
    let perPage =
      req.body.perPage !== undefined && req.body.perPage !== ""
        ? req.body.perPage
        : 10;
    let start = parseInt(page * perPage) - perPage;
    const userId = mongoose.Types.ObjectId(req.body.user_id);

    var s_data = {
      status: { $ne: 2 },
      game_id: mongoose.Types.ObjectId(req.body.game_id),
    };

    console.log("payload", req.body);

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
      minimum_ticket_count: "$_game.minmum_ticket_count", // <-- assuming you have this field in games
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
              console.log("row", row);
              return promiesRes.then(function (data_d) {
                return new Promise(async function (resolve, reject) {
                  const ticketId = row._id;

                  const purchaseData =
                    await PurchaseTicket.getSumOfPurchaseTicketEntries(
                      userId,
                      ticketId
                    );

                  // NEW: Get total purchase count for this ticket
                  const purchaseCount =
                    await PurchaseTicket.getPurchaseCountByTicketId(
                      req.body.game_id
                    );
                  row.purchase_count = purchaseCount || 0; // Add new field

                  if (purchaseData) {
                    let remainingEntries = 0;
                    let isBought = 0;
                    const scoreCount =
                      await GameScore.getCountByUserIdAndTicketId(
                        userId,
                        ticketId
                      );

                    if (scoreCount) {
                      if (purchaseData > scoreCount) {
                        remainingEntries = purchaseData - scoreCount;
                        isBought = 1;
                      }
                      if (purchaseData === scoreCount) {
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
                      const totalScorePlayed =
                        await GameScore.getPlayedCountByUserIdAndTicketId(
                          userId,
                          ticketId
                        );
                      if (totalEntries === totalScorePlayed) {
                        row.remaining_entries = 0;
                        row.is_bought = 0; // 0 - false / 1 - true
                      } else {
                        row.remaining_entries = purchaseData;
                        row.is_bought = 1; // 0 - false / 1 - true
                      }
                    }
                  } else {
                    row.remaining_entries = 0;
                    row.is_bought = 0; // 0 - false / 1 - true
                  }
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
              });
            });
        } else {
          return next(
            UtilJs.generateNormalOutput({
              status: ConstantJs.failStatus,
              message: "Ticket Not Found",
            })
          );
        }
      }
    );
  } catch (error) {
    console.error("Error in listing tickets:", error);
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: "Something Went Wrong",
      })
    );
  }
};
