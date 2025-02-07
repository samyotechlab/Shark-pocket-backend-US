const mongoose = require("mongoose");
const Game = require("../schemas/Game.js");
const CommonHelper = require("../../helpers/CommonHelper.js");
const userHelper = require("../../helpers/UserHelper.js");
const ConstantJs = require("../../helpers/Constant.js");
const UtilJs = require("../../helpers/Util.js");
const PurchaseTicket = require("../schemas/PurchaseTicket.js");
const Banner = require("../schemas/Banner.js");

module.exports.gameList = async function (req, res, next) {
  var s_data = {
    status: { $nin: [2, 1] },
  };
  var project = {
    _id: "$_id",
    title: "$title",
    description: "$description",
    start_date: "$start_date",
    winning_cost: "$winning_cost",
    enroll_cost: "$enroll_cost",
    image: "$image",
    end_date: "$end_date",
    status: "$status",
    gameColor:"$gameColor",
    winning_price:"$winning_price",
    created_at: "$created_at",
    updated_at: "$updated_at",
  };
  Game.aggregate(
    [{ $match: s_data }, { $sort: { _id: -1 } }, { $project: project }],
    async function (err, data) {
      let total = await Game.aggregate([
        { $match: s_data },
        { $project: project },
      ]);
      total = total ? total.length : 0;
      if (data && data.length > 0) {
        await data
          .reduce(function (promiesRes, row, index) {
            return promiesRes.then(function (data_d) {
              return new Promise(async function (resolve, reject) {
                if (row.image && row.image.length > 0) {
                  row.image[0] = await userHelper.gameImage(row.image[0]);
                }
                row.start_date = moment(row.start_date).format("DD-MM-YYYY");
                row.end_date = moment(row.end_date).format("DD-MM-YYYY");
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
        return next({ data: [], message: trans.lang("message.no_data") });
      }
    }
  );
};

module.exports.list = async function (req, res, next) {
  try {

    var game_s_data = {
      status: { $nin: [2] },
    };
    var game_project = {
      _id: "$_id",
      title: "$title",
      description: "$description",
      start_date: "$start_date",
      winning_cost: "$winning_cost",
      enroll_cost: "$enroll_cost",
      image: "$image",
      end_date: "$end_date",
      status: "$status",
      winning_price:'$winning_price',
      game_info:'$game_info',
      gameColor:"$gameColor",
      frequency:"$frequency",
      questions:"$questions",
      created_at: "$created_at",
      updated_at: "$updated_at",

    };
    let gameData = await Game.aggregate([
      { $match: game_s_data },
      { $sort: { _id: -1 } },
      { $project: game_project },
    ]);


    let gameTotal = gameData.length;

    let page =
      req.body.page !== undefined && req.body.page !== "" ? req.body.page : 1;
    let perPage = locals.pages;
    let start = parseInt(page * perPage) - perPage;
    var ticket_s_data = {
      status: { $ne: 2 },
      user_id: mongoose.Types.ObjectId(req.body.user_id),
    };
    var ticket_project = {
      _id: "$_id",
      game_id: "$game_id",
      game_title: "$game.title",
      game_image: "$game.image",
      game_winning_cost: "$game.winning_cost",
      game_description: "$game.description",
      game_start_date: "$game.start_date",
      game_end_date: "$game.end_date",
      gameColor : "$game.gameColor"
    };
    let ticketData = await PurchaseTicket.aggregate([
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
          as: "game",
        },
      },
      { $unwind: { path: "$game", preserveNullAndEmptyArrays: true } },
      { $match: ticket_s_data },
      { $sort: { _id: -1 } },
      {
        $group: {
          _id: "$game_id",
          game: { $first: "$game" },
        },
      },
      { $skip: Number(start) },
      { $limit: Number(perPage) },
      { $project: ticket_project },
    ]);
    let ticketTotal = ticketData.length;
    // Step 3: Fetch the banners
    var banner_s_data = {
      status: { $ne: 2 },
    };
    let bannerData = await Banner.aggregate([
      { $match: banner_s_data },
      { $sort: { created_at: -1 } },
    ]);
    let bannerTotal = bannerData.length;
    // Process Game Data (e.g., format dates or images)
    if (gameData.length > 0) {
      await Promise.all(
        gameData.map(async (row) => {
          if (row.image && row.image.length > 0) {
            row.image[0] = await userHelper.gameImage(row.image[0]);
          }
          row.start_date = moment(row.start_date).format("DD-MM-YYYY");
          row.end_date = moment(row.end_date).format("DD-MM-YYYY");
          row.created_at = moment(row.created_at).format("DD-MM-YYYY");
          row.updated_at = moment(row.updated_at).format("DD-MM-YYYY");
          return row;
        })
      );
    }

    if (ticketData.length > 0) {
      await Promise.all(
        ticketData.map(async (row) => {
          if (row.game_image && row.game_image.length > 0) {
            row.game_image = await userHelper.gameImage(row.game_image);
          }
          row.game_start_date = moment(row.game_start_date).format(
            "DD-MM-YYYY"
          );
          row.game_end_date = moment(row.game_end_date).format("DD-MM-YYYY");
          row.created_at = moment(row.created_at).format("DD-MM-YYYY");
          row.updated_at = moment(row.updated_at).format("DD-MM-YYYY");
          return row;
        })
      );
    }

    if (bannerData.length > 0) {
      await Promise.all(
        bannerData.map(async (row) => {
          if (row.banner && row.banner.length > 0) {
            row.banner = await userHelper.bannerImage(row.banner[0]);
          }
          row.created_at = moment(row.created_at).format("DD-MM-YYYY");
          row.updated_at = moment(row.updated_at).format("DD-MM-YYYY");
          return row;
        })
      );
    }

    return next({
      status: 1,
      message: trans.lang("message.loaded_success"),
      data: gameData,
      myGames: ticketData,
      banner: bannerData,
      totalRecords: gameTotal,
      tickets: ticketTotal,
      banners: bannerTotal,
    });
  } catch (err) {
    return next({
      status: 0,
      message: trans.lang("message.error_occurred"),
      error: err.message,
    });
  }
};
