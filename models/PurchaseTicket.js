const mongoose = require("mongoose");
const PurchaseTicket = require("./schemas/PurchaseTicket");
const CommonHelper = require("../helpers/CommonHelper.js");
const ConstantJs = require("../helpers/Constant.js");
const UtilJs = require("../helpers/Util.js");
const { use } = require("../routes/api");
const moment = require("moment");

module.exports.getById = function (req, res, next) {
  const { game_id, search = '', page = 1, limit = 10 } = req.body;

  const s_data = { game_id: mongoose.Types.ObjectId(game_id) };

  const matchStage = {
    $match: {
      ...s_data,
      ...(search && {
        $or: [
          { 'user_name': { $regex: search, $options: 'i' } },
          { 'ticket_title': { $regex: search, $options: 'i' } },
          { 'ticket_price': { $regex: search, $options: 'i' } }
        ]
      })
    }
  };

  const project = {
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
    isRefunded: "$isRefunded",
    created_at: "$created_at",
    updated_at: "$updated_at",
  };

  PurchaseTicket.aggregate([
    { $match: s_data },
    {
      $lookup: {
        from: "tickets",
        localField: "ticket_id",
        foreignField: "_id",
        as: "_ticket",
      }
    },
    { $unwind: "$_ticket" },
    {
      $lookup: {
        from: "users",
        localField: "user_id",
        foreignField: "_id",
        as: "_user",
      }
    },
    { $unwind: "$_user" },
    {
      $lookup: {
        from: "games",
        localField: "game_id",
        foreignField: "_id",
        as: "_game",
      }
    },
    { $unwind: "$_game" },
    { $project: project },
    matchStage,
    {
      $facet: {
        data: [
          { $skip: (parseInt(page) - 1) * parseInt(limit) },
          { $limit: parseInt(limit) },
        ],
        total: [{ $count: "count" }],
      }
    }
  ]).then(async ([result]) => {
    const rows = result.data.map(row => ({
      ...row,
      created_at: moment(row.created_at).format("DD-MM-YYYY"),
      updated_at: moment(row.updated_at).format("DD-MM-YYYY")
    }));

    return next(UtilJs.generateOutput({
      data: rows,
      total: result.total[0]?.count || 0,
    }));
  }).catch(err => {
    return next(UtilJs.generateNormalOutput({
      status: ConstantJs.failStatus,
      message: "Purchase Ticket Not Found",
      error: err
    }));
  });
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
            message: "Purchase Ticket Not Found",
            totalRecords: 0,
          })
        );
      }
    }
  );
};
