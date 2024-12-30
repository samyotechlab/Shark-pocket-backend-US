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

// module.exports.list = async function (req, res, next) {
//   try {
//     const page = parseInt(req.body.page || 1);
//     const perPage = locals.pages || 10; // Default to 10 if undefined
//     const start = (page - 1) * perPage;

//     const userId = req.body.user_id;
//     if (!userId) {
//       return next({
//         status: 0,
//         message: "User ID is required.",
//       });
//     }

//     // Helper Function: Process Data
//     const processData = async (data, imageField) => {
//       return Promise.all(
//         data.map(async (item) => {
//           if (item[imageField] && item[imageField].length > 0) {
//             item[imageField] = await userHelper.gameImage(item[imageField][0]);
//           }
//           ["start_date", "end_date", "created_at", "updated_at"].forEach(
//             (field) => {
//               if (item[field])
//                 item[field] = moment(item[field]).format("DD-MM-YYYY");
//             }
//           );
//           return item;
//         })
//       );
//     };

//     // Fetch Game Data
//     const [gameData, ticketData, bannerData] = await Promise.all([
//       Game.aggregate([
//         { $match: { status: { $nin: [2, 4] } } },
//         { $sort: { _id: -1 } },
//         {
//           $project: {
//             _id: 1,
//             title: 1,
//             description: 1,
//             start_date: 1,
//             winning_cost: 1,
//             enroll_cost: 1,
//             image: 1,
//             end_date: 1,
//             status: 1,
//             created_at: 1,
//             updated_at: 1,
//           },
//         },
//       ]),
//       PurchaseTicket.aggregate([
//         {
//           $lookup: {
//             from: "tickets",
//             localField: "ticket_id",
//             foreignField: "_id",
//             as: "_ticket",
//           },
//         },
//         { $unwind: "$_ticket" },
//         {
//           $lookup: {
//             from: "games",
//             localField: "game_id",
//             foreignField: "_id",
//             as: "game",
//           },
//         },
//         { $unwind: { path: "$game", preserveNullAndEmptyArrays: true } },
//         {
//           $match: {
//             status: { $ne: 2 },
//             user_id: mongoose.Types.ObjectId(userId),
//           },
//         },
//         { $sort: { _id: -1 } },
//         { $skip: start },
//         { $limit: perPage },
//         {
//           $group: {
//             _id: "$game_id",
//             game: { $first: "$game" },
//           },
//         },
//         {
//           $project: {
//             _id: 1,
//             game_id: 1,
//             game_title: "$game.title",
//             game_image: "$game.image",
//             game_winning_cost: "$game.winning_cost",
//             game_description: "$game.description",
//             game_start_date: "$game.start_date",
//             game_end_date: "$game.end_date",
//           },
//         },
//       ]),
//       Banner.aggregate([
//         { $match: { status: { $ne: 2 } } },
//         { $sort: { created_at: -1 } },
//       ]),
//     ]);

//     // Process Images and Dates
//     await Promise.all([
//       processData(gameData, "image"),
//       processData(ticketData, "game_image"),
//       processData(bannerData, "banner"),
//     ]);

//     // Send Response
//     return next({
//       status: 1,
//       message: trans.lang("message.loaded_success"),
//       data: gameData,
//       myGames: ticketData,
//       banner: bannerData,
//       totalRecords: gameData.length,
//       tickets: ticketData.length,
//       banners: bannerData.length,
//     });
//   } catch (err) {
//     return next({
//       status: 0,
//       message: trans.lang("message.error_occurred"),
//       error: err.message,
//     });
//   }
// };

module.exports.list = async function (req, res, next) {
  try {
    // Step 1: Fetch the Game data
    var game_s_data = {
      status: { $nin: [2, 4] },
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
      created_at: "$created_at",
      updated_at: "$updated_at",
    };
    let gameData = await Game.aggregate([
      { $match: game_s_data },
      { $sort: { _id: -1 } },
      { $project: game_project },
    ]);
    let gameTotal = gameData.length;
    // Step 2: Fetch the user's active tickets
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
    // Process Ticket Data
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
    // Process Banner Data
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
    console.log("gameData", gameData);
    // Step 4: Combine results and send response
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

// module.exports.list = async (req, res, next) => {
//   try {
//     const { user_id, page = 1 } = req.body;
//     const perPage = locals.pages;
//     const start = (page - 1) * perPage;

//     // Helper function to format dates
//     const formatDates = (row) => {
//       row.start_date = moment(row.start_date).format("DD-MM-YYYY");
//       row.end_date = moment(row.end_date).format("DD-MM-YYYY");
//       row.created_at = moment(row.created_at).format("DD-MM-YYYY");
//       row.updated_at = moment(row.updated_at).format("DD-MM-YYYY");
//       return row;
//     };

//     // Helper function to process images
//     const processImages = async (rows, imageField, helperFn) => {
//       await Promise.all(
//         rows.map(async (row) => {
//           if (row[imageField]?.length) {
//             row[imageField][0] = await userHelper[helperFn](row[imageField][0]);
//           }
//           return formatDates(row);
//         })
//       );
//     };

//     // Fetch Game Data
//     const gameQuery = { status: { $nin: [2, 4] } };
//     const gameProjection = {
//       _id: 1,
//       title: 1,
//       description: 1,
//       start_date: 1,
//       winning_cost: 1,
//       enroll_cost: 1,
//       image: 1,
//       end_date: 1,
//       status: 1,
//       created_at: 1,
//       updated_at: 1,
//     };
//     const gameData = await Game.aggregate([
//       { $match: gameQuery },
//       { $sort: { _id: -1 } },
//       { $project: gameProjection },
//     ]);
//     console.log("gameData",gameData)
//     const gameTotal = gameData.length;
//     await processImages(gameData, "image", "gameImage");

//     // Fetch User's Active Tickets
//     var ticket_s_data = {
//             status: { $ne: 2 },
//             user_id: mongoose.Types.ObjectId(req.body.user_id),
//           };
//     var ticket_project = {
//       _id: "$_id",
//       game_id: "$game_id",
//       game_title: "$game.title",
//       game_image: "$game.image",
//       game_winning_cost: "$game.winning_cost",
//       game_description: "$game.description",
//       game_start_date: "$game.start_date",
//       game_end_date: "$game.end_date",
//     };
//     let ticketData = await PurchaseTicket.aggregate([
//       {
//         $lookup: {
//           from: "tickets",
//           localField: "ticket_id",
//           foreignField: "_id",
//           as: "_ticket",
//         },
//       },
//       { $unwind: { path: "$_ticket", preserveNullAndEmptyArrays: false } },
//       {
//         $lookup: {
//           from: "games",
//           localField: "game_id",
//           foreignField: "_id",
//           as: "game",
//         },
//       },
//       { $unwind: { path: "$game", preserveNullAndEmptyArrays: true } },
//       { $match: ticket_s_data },
//       { $sort: { _id: -1 } },
//       {
//         $group: {
//           _id: "$game_id",
//           game: { $first: "$game" },
//         },
//       },
//       { $skip: Number(start) },
//       { $limit: Number(perPage) },
//       { $project: ticket_project },
//     ]);

//     console.log("ticket_data",ticketData)
//     const ticketTotal = ticketData.length;
//     await processImages(ticketData, "game.image", "gameImage");

//     // Fetch Banners
//     const bannerQuery = { status: { $ne: 2 } };
//     const bannerData = await Banner.aggregate([
//       { $match: bannerQuery },
//       { $sort: { created_at: -1 } },
//     ]);
//     console.log("bannerData",bannerData)
//     const bannerTotal = bannerData.length;
//     await processImages(bannerData, "banner", "bannerImage");

//     // Response
//     return next({
//       status: 1,
//       message: trans.lang("message.loaded_success"),
//       data: gameData,
//       myGames: ticketData,
//       banner: bannerData,
//       totalRecords: gameTotal,
//       tickets: ticketTotal,
//       banners: bannerTotal,
//     });
//   } catch (err) {
//     return next({
//       status: 0,
//       message: trans.lang("message.error_occurred"),
//       error: err.message,
//     });
//   }
// };
