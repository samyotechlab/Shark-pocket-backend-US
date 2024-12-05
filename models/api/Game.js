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
    status: { $nin: [2, 4, 1] },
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
// ==========================================================

module.exports.list = async function (req, res, next) {
  try {
    const page = parseInt(req.body.page || 1);
    const perPage = locals.pages || 10; // Default to 10 if undefined
    const start = (page - 1) * perPage;

    const userId = req.body.user_id;
    if (!userId) {
      return next({
        status: 0,
        message: "User ID is required.",
      });
    }

    // Helper Function: Process Data
    const processData = async (data, imageField) => {
      return Promise.all(
        data.map(async (item) => {
          if (item[imageField] && item[imageField].length > 0) {
            item[imageField] = await userHelper.gameImage(item[imageField][0]);
          }
          ["start_date", "end_date", "created_at", "updated_at"].forEach(
            (field) => {
              if (item[field])
                item[field] = moment(item[field]).format("DD-MM-YYYY");
            }
          );
          return item;
        })
      );
    };

    // Fetch Game Data
    const [gameData, ticketData, bannerData] = await Promise.all([
      Game.aggregate([
        { $match: { status: { $nin: [2, 4] } } },
        { $sort: { _id: -1 } },
        {
          $project: {
            _id: 1,
            title: 1,
            description: 1,
            start_date: 1,
            winning_cost: 1,
            enroll_cost: 1,
            image: 1,
            end_date: 1,
            status: 1,
            created_at: 1,
            updated_at: 1,
          },
        },
      ]),
      PurchaseTicket.aggregate([
        {
          $lookup: {
            from: "tickets",
            localField: "ticket_id",
            foreignField: "_id",
            as: "_ticket",
          },
        },
        { $unwind: "$_ticket" },
        {
          $lookup: {
            from: "games",
            localField: "game_id",
            foreignField: "_id",
            as: "game",
          },
        },
        { $unwind: { path: "$game", preserveNullAndEmptyArrays: true } },
        {
          $match: {
            status: { $ne: 2 },
            user_id: mongoose.Types.ObjectId(userId),
          },
        },
        { $sort: { _id: -1 } },
        { $skip: start },
        { $limit: perPage },
        {
          $group: {
            _id: "$game_id",
            game: { $first: "$game" },
          },
        },
        {
          $project: {
            _id: 1,
            game_id: 1,
            game_title: "$game.title",
            game_image: "$game.image",
            game_winning_cost: "$game.winning_cost",
            game_description: "$game.description",
            game_start_date: "$game.start_date",
            game_end_date: "$game.end_date",
          },
        },
      ]),
      Banner.aggregate([
        { $match: { status: { $ne: 2 } } },
        { $sort: { created_at: -1 } },
      ]),
    ]);

    // Process Images and Dates
    await Promise.all([
      processData(gameData, "image"),
      processData(ticketData, "game_image"),
      processData(bannerData, "banner"),
    ]);

    // Send Response
    return next({
      status: 1,
      message: trans.lang("message.loaded_success"),
      data: gameData,
      myGames: ticketData,
      banner: bannerData,
      totalRecords: gameData.length,
      tickets: ticketData.length,
      banners: bannerData.length,
    });
  } catch (err) {
    return next({
      status: 0,
      message: trans.lang("message.error_occurred"),
      error: err.message,
    });
  }
};
