const mongoose = require("mongoose");
const Game = require("../schemas/Game.js");
const CommonHelper = require("../../helpers/CommonHelper.js");
const userHelper = require("../../helpers/UserHelper.js");
const ConstantJs = require("../../helpers/Constant.js");
const UtilJs = require("../../helpers/Util.js");
const PurchaseTicket = require("../schemas/PurchaseTicket.js");
const Banner = require("../schemas/Banner.js");
const { GetObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner')
const { s3Bucket } = require("../../helpers/S3Bucket.js");
const FinalScore = require("../schemas/FinalScore.js");

const s3 = s3Bucket();
const bucketName = process.env.BUCKET_NAME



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
    gameColor: "$gameColor",
    winning_price: "$winning_price",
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
      image: "$image_name",
      end_date: "$end_date",
      status: "$status",
      winning_price: '$winning_price',
      game_info: '$game_info',
      gameColor: "$gameColor",
      frequency: "$frequency",
      questions: "$questions",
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
      status: { $ne: [2, 4] },
      user_id: mongoose.Types.ObjectId(req.body.user_id),
    };
    var ticket_project = {
      _id: "$_id",
      game_id: "$game_id",
      game_title: "$game.title",
      game_image: "$game.image_name",
      game_winning_cost: "$game.winning_cost",
      game_winning_price: "$game.winning_price",
      game_description: "$game.description",
      game_start_date: "$game.start_date",
      game_end_date: "$game.end_date",
      gameColor: "$game.gameColor",
      game_info: '$game.game_info',
      frequency: "$game.frequency",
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
      {
        $match: {
          ...ticket_s_data,
          "game.status": { $nin: [2, 4] },
        },
      },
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
          console.log("row=====>",row)
          if (row.image && row.image.length > 0) {
            console.log("row.image",row.image)
            const imageName = row.image;
            const getObjectParams = {
              Bucket: bucketName,
              Key: `game_image/${imageName}`,
            };
            const command = new GetObjectCommand(getObjectParams);
            console.log("command",command)
            row.imageUrl = await getSignedUrl(s3, command, { expiresIn: 3600 });
            console.log("imageUrl",row.imageUrl)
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
          const imageName = row.banner_name;
          const getObjectParams = {
            Bucket: bucketName,
            Key: `banner/${imageName}`,
          };
          const command = new GetObjectCommand(getObjectParams);
          row.bannerUrl = await getSignedUrl(s3, command, { expiresIn: 3600 });
          row.created_at = moment(row.created_at).format("DD-MM-YYYY");
          row.updated_at = moment(row.updated_at).format("DD-MM-YYYY");
          return row;
        })
      );
    }

    return next({
      status: ConstantJs.successStatus,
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
      status: ConstantJs.failStatus,
      message: trans.lang("message.something_went_wrong"),
      error: err.message,
    });
  }
};


module.exports.gameListByUserId = async function (req, res, next) {
  try {
    const { user_id } = req?.params
    const tickets = await PurchaseTicket?.find({ user_id: mongoose.Types.ObjectId(user_id) }).select("game_id");

    if (!tickets || tickets?.length === 0) {
      return next({ status: 0, message: trans.lang("message.no_data"), data: [] });
    }

    const gameIds = tickets?.map(ticket => ticket?.game_id);

    const games = await Game.aggregate([
      { $match: { _id: { $in: gameIds.map(id => mongoose.Types.ObjectId(id)) } } },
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
          gameColor: 1,
          winning_price: 1,
          frequency: 1,
          created_at: 1,
          updated_at: 1,
        }
      }
    ]);

    let totalRecords = games?.length;

    for (let game of games) {
      if (game?.image && game?.image?.length > 0) {
        game.image[0] = await userHelper?.gameImage(game.image[0]);
      }
      game.start_date = moment(game.start_date).format("DD-MM-YYYY");
      game.end_date = moment(game.end_date).format("DD-MM-YYYY");
      game.created_at = moment(game.created_at).format("DD-MM-YYYY");
      game.updated_at = moment(game.updated_at).format("DD-MM-YYYY");
    }

    return next({
      status: 1,
      message: trans.lang("message.loaded_success"),
      data: games,
      totalRecords,
    });

  } catch (error) {
    console.error("Error fetching games:", error);
    return next({ status: 0, message: "Internal server error" });
  }
};

module.exports.historyListByUserId = async function (req, res, next) {
  try {
    if (!req.body.user_id) {
      return next({ status: ConstantJs.failStatus, message: trans.lang("message.user_id_not_found") });
    }

    let userId;
    try {
      userId = mongoose.Types.ObjectId(req.body.user_id);
    } catch (err) {
      return next({ data: [], status: ConstantJs.failStatus, message: trans.lang("message.user.invalid") });
    }

    let finalScoreGames = await FinalScore.find(
      { user_id: userId },
      { game_id: 1, ticket_id: 1, user_id: 1 }
    );

    if (!finalScoreGames.length) {
      return next({ data: [], status: ConstantJs.failStatus, message: trans.lang("message.not_found") });
    }

    let gameIdsInFinalScore = finalScoreGames.map((fs) => fs.game_id);

    let gamesInFinalScore = await Game.find({
      status: 4,
      _id: { $in: gameIdsInFinalScore },
    });

    if (!gamesInFinalScore.length) {
      return next({ data: [], status: ConstantJs.failStatus, message: trans.lang("message.game.not_found") });
    }
    let formattedGames = gamesInFinalScore.map((game) => ({
      ...game.toObject(),
      start_date: moment(game.start_date).format("DD-MM-YYYY"),
      end_date: moment(game.end_date).format("DD-MM-YYYY"),
    }));

    return next({
      status: ConstantJs.successStatus,
      message: trans.lang("message.loaded_success"),
      data: formattedGames,
      totalRecords: formattedGames.length,
    });

  } catch (error) {
    console.error("Error in historyListByUserId:", error);
    return next({ data: [], status: 0, message: trans.lang("message.something_went_wrong") });
  }
};


