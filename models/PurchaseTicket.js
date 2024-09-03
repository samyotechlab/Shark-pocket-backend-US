const mongoose = require("mongoose");
const PurchaseTicket = require("./schemas/PurchaseTicket");
const CommonHelper = require("../helpers/CommonHelper.js");
const ConstantJs = require("../helpers/Constant.js");
const UtilJs = require("../helpers/Util.js");
const { use } = require("../routes/api");

module.exports.getById = function (req, res, next) {
  var s_data = { game_id: mongoose.Types.ObjectId(req.body.game_id) };

  var project = {
    _id: "$_id",
    user_id: "$user_id",
    user_name: "$_user.name",
    game_id: "$game_id",
    game_title: "$_game.title",
    ticket_id: "$ticket_id",
    ticket_title: "$_ticket.title",
    ticket_price: "$_ticket.price",
    entries: "$entries",
    status: "$status",
    created_at: "$created_at",
    updated_at: "$updated_at",
  };
  PurchaseTicket.aggregate(
    [
      {
        $lookup: {
          from: "tickets",
          localField: "ticket_id",
          foreignField: "_id",
          as: "_ticket",
        },
      },
      { $unwind: { path: "$_ticket", preserveNullAndEmptyArrays: false } },
      {
        $lookup: {
          from: "users",
          localField: "user_id",
          foreignField: "_id",
          as: "_user",
        },
      },
      { $unwind: { path: "$_user", preserveNullAndEmptyArrays: false } },
      {
        $lookup: {
          from: "games",
          localField: "game_id",
          foreignField: "_id",
          as: "_game",
        },
      },
      { $unwind: { path: "$_game", preserveNullAndEmptyArrays: false } },
      { $match: s_data },
      { $project: project },
    ],
    async function (err, data) {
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
            return next(UtilJs.generateOutput(data, err));
          });
      } else {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: trans.lang("message.purchaseTicket.not_found"),
          })
        );
      }
    }
  );
};

module.exports.getByUserId = function (req, res, next) {
  var s_data = { user_id: mongoose.Types.ObjectId(req.body.user_id) };
  var project = {
    _id: "$_id",
    game_id: "$game_id",
    ticket_id: "$ticket_id",
    ticketTitle: "$_ticket.title",
    ticketPurchase: "$_ticket.created_at",
    gameTitle: "$_game.title",
    ticket_price: "$ticket_price",
    entries: "$entries",
    transaction_id: "$transaction_id",
    status: "$status",
    created_at: "$created_at",
    updated_at: "$updated_at",
  };
  PurchaseTicket.aggregate(
    [
      {
        $lookup: {
          from: "tickets",
          localField: "ticket_id",
          foreignField: "_id",
          as: "_ticket",
        },
      },
      { $unwind: { path: "$_ticket", preserveNullAndEmptyArrays: false } },
      {
        $lookup: {
          from: "games",
          localField: "game_id",
          foreignField: "_id",
          as: "_game",
        },
      },
      { $unwind: { path: "$_game", preserveNullAndEmptyArrays: false } },
      { $match: s_data },
      { $sort: { created_at: -1 } },

      { $project: project },
    ],
    async function (err, data) {
      if (data && data.length > 0) {
        await data
          .reduce(function (promiesRes, row, index) {
            return promiesRes.then(function (data_d) {
              return new Promise(async function (resolve, reject) {
                row.created_at = moment(row.created_at).format("DD-MM-YYYY");
                row.updated_at = moment(row.updated_at).format("DD-MM-YYYY");
                row.ticketPurchase = moment(row.ticketPurchase).format(
                  "DD-MM-YYYY"
                );
                resolve(row);
              });
            });
          }, Promise.resolve(null))
          .then(function (arrayOfResults) {
            return next(UtilJs.generateOutput(data, err));
          });
      } else {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: trans.lang("message.purchaseTicket.not_found"),
            totalRecords: 0,
          })
        );
      }
    }
  );
};
