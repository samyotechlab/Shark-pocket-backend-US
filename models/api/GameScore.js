const mongoose = require("mongoose");
const GameScore = require("../schemas/GameScore.js");
const GameScoreValidator = require("./validators/GameScoreValidator");
const CommonHelper = require("../../helpers/CommonHelper.js");
const UserHelper = require("../../helpers/UserHelper.js");
const ConstantJs = require("../../helpers/Constant.js");
const UtilJs = require("../../helpers/Util.js");
const FinalScore = require("../schemas/FinalScore.js");
const {
  check,
} = require("express-validator/check/validation-chain-builders.js");

module.exports.getById = (user_id, ticket_id) => {
  return new Promise(function (resolve, reject) {
    GameScore.findOne(
      {
        user_id: mongoose.Types.ObjectId(user_id),
        ticket_id: mongoose.Types.ObjectId(ticket_id),
      },
      async function (err, data) {
        if (data) {
          return resolve({
            data: data,
            flag: true,
          });
        }
        return resolve({
          data: data,
          flag: false,
        });
      }
    ).sort({ created_at: -1 });
  });
};

module.exports.getCountByUserIdAndTicketId = (user_id, ticket_id) => {
  return new Promise(function (resolve, reject) {
    FinalScore.count(
      {
        user_id: mongoose.Types.ObjectId(user_id),
        ticket_id: mongoose.Types.ObjectId(ticket_id),
        is_played: 0,
      },
      async function (err, data) {
        console.log("DATA", data);
        return resolve(data ? data : 0);
      }
    );
  });
};

module.exports.getPlayedCountByUserIdAndTicketId = (user_id, ticket_id) => {
  return new Promise(function (resolve, reject) {
    FinalScore.count(
      {
        user_id: mongoose.Types.ObjectId(user_id),
        ticket_id: mongoose.Types.ObjectId(ticket_id),
        is_played: 1,
      },
      async function (err, data) {
        return resolve(data ? data : 0);
      }
    );
  });
};

module.exports.updateScoreByUserIdAndTicketId = (user_id, ticket_id) => {
  return new Promise(function (resolve, reject) {
    FinalScore.updateMany(
      {
        user_id: mongoose.Types.ObjectId(user_id),
        ticket_id: mongoose.Types.ObjectId(ticket_id),
        is_played: 0,
      },
      { is_played: 1 },
      async function (err, data) {
        return resolve(data);
      }
    );
  });
};

module.exports.store = async function (req, res, next) {
  const isValid = GameScoreValidator.store(req.body);
  if (isValid.fails()) {
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: CommonHelper.errorsValidate(isValid.errors.errors),
      })
    );
  }
  const GameScoreData = new GameScore({
    user_id: req.body.user_id,
    ticket_id: req.body.ticket_id,
    game_id: req.body.game_id,
    score: req.body.score,
    right_selection: req.body.right_selection,
    wrong_selection: {
      selected: req.body.wrong_selection.selected,
      assignedScore: req.body.wrong_selection.assignedScore,
      score: req.body.wrong_selection.score,
    },
    prime_number: {
      selected: req.body.prime_number.selected,
      assignedScore: req.body.prime_number.assignedScore,
      score: req.body.prime_number.score,
    },
    pair_first_number: {
      selected: req.body.pair_first_number.selected,
      assignedScore: req.body.pair_first_number.assignedScore,
      score: req.body.pair_first_number.score,
    },
    pair_second_number: {
      selected: req.body.pair_second_number.selected,
      assignedScore: req.body.pair_second_number.assignedScore,
      score: req.body.pair_second_number.score,
    },
    single_digit: {
      selected: req.body.single_digit.selected,
      assignedScore: req.body.single_digit.assignedScore,
      score: req.body.single_digit.score,
    },
    double_digit: {
      selected: req.body.double_digit.selected,
      assignedScore: req.body.double_digit.assignedScore,
      score: req.body.double_digit.score,
    },
    triple_digit: {
      selected: req.body.triple_digit.selected,
      assignedScore: req.body.triple_digit.assignedScore,
      score: req.body.triple_digit.score,
    },
    status: ConstantJs.activeStatus,
    created_at: moment.utc().valueOf(),
    updated_at: moment.utc().valueOf(),
  });
  GameScoreData.save(function (error, data) {
    if (error) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: trans.lang("message.something_went_wrong"),
        })
      );
    } else {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.successStatus,
          message: trans.lang("message.gameScore.add_success"),
        })
      );
    }
  });
};

module.exports.getScoreByUserIdAndGameId = function (req, res, next) {
  var s_data = {
    user_id: mongoose.Types.ObjectId(req.body.user_id),
    game_id: mongoose.Types.ObjectId(req.body.game_id),
  };
  var project = {
    _id: "$_id",
    user_id: "$user_id",
    game_id: "$game_id",
    ticket_id: "$ticket_id",
    ticket_price: "$ticket_price",
    entries: "$entries",
    status: "$status",
    created_at: "$created_at",
    updated_at: "$updated_at",
    game_played_at: "$game_played_at",
    wrong_selection_score: "$wrong_selection_score",
    score: "$score",
    selected_number:"$selected_number",
    bonus_point_score: "$bonus_point_score",
    super_number_selected:"$super_number_selected",
    prime_number: {
      selected: "$prime_number.selected",
      assignedScore: "$prime_number.assignedScore",
      score: "$prime_number.score",
    },
    super_number: {
      selected: "$super_number.selected",
      assignedScore: "$super_number.assignedScore",
      score: "$super_number.score",
    },
    double_digit: {
      selected: "$double_digit.selected",
      assignedScore: "$double_digit.assignedScore",
      score: "$double_digit.score",
    },
    triple_digit: {
      selected: "$triple_digit.selected",
      assignedScore: "$triple_digit.assignedScore",
      score: "$triple_digit.score",
    },
    quadruple_digit: {
      selected: "$quadruple_digit.selected",
      assignedScore: "$quadruple_digit.assignedScore",
      score: "$quadruple_digit.score",
    },
  };
  FinalScore.aggregate(
    [{ $match: s_data }, { $project: project }],
    async function (err, data) {
      if (data && data.length > 0) {
        await data
          .reduce(function (promiesRes, row, index) {
            return promiesRes.then(function (data_d) {
              return new Promise(async function (resolve, reject) {
                row.created_at = moment(row.created_at).format("DD-MM-YYYY");
                row.updated_at = moment(row.updated_at).format("DD-MM-YYYY");
                row.game_played_at = moment(row.game_played_at).format(
                  "DD-MM-YYYY HH:mm:ss"
                );
                row.ranking = 1;
                resolve(row);
              });
            });
          }, Promise.resolve(null))
          .then(function (arrayOfResults) {
            return next(
              UtilJs.generateNormalOutput({
                status: ConstantJs.successStatus,
                message: trans.lang("message.loaded_success"),
                data: data,
              })
            );
          });
      } else {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: trans.lang("message.not_found"),
          })
        );
      }
    }
  );
};


module.exports.getScoreByParticularUserId = function (req, res, next) {
  var s_data = {
    user_id: mongoose.Types.ObjectId(req.body.user_id),
    game_id: mongoose.Types.ObjectId(req.body.game_id),
    _id : mongoose.Types.ObjectId(req.body._id)
  };
  var project = {
    _id: "$_id",
    user_id: "$user_id",
    game_id: "$game_id",
    ticket_id: "$ticket_id",
    ticket_price: "$ticket_price",
    entries: "$entries",
    status: "$status",
    created_at: "$created_at",
    updated_at: "$updated_at",
    game_played_at: "$game_played_at",
    wrong_selection_score: "$wrong_selection_score",
    score: "$score",
    selected_number:"$selected_number",
    bonus_point_score: "$bonus_point_score",
    prime_number: {
      selected: "$prime_number.selected",
      assignedScore: "$prime_number.assignedScore",
      score: "$prime_number.score",
    },
    super_number: {
      selected: "$super_number.selected",
      assignedScore: "$super_number.assignedScore",
      score: "$super_number.score",
    },
    double_digit: {
      selected: "$double_digit.selected",
      assignedScore: "$double_digit.assignedScore",
      score: "$double_digit.score",
    },
    triple_digit: {
      selected: "$triple_digit.selected",
      assignedScore: "$triple_digit.assignedScore",
      score: "$triple_digit.score",
    },
    quadruple_digit: {
      selected: "$quadruple_digit.selected",
      assignedScore: "$quadruple_digit.assignedScore",
      score: "$quadruple_digit.score",
    },
  };
  FinalScore.aggregate(
    [{ $match: s_data }, { $project: project }],
    async function (err, data) {
      console.log("dataaaa=====>",data)
      if (data && data.length > 0) {
        await data
          .reduce(function (promiesRes, row, index) {
            return promiesRes.then(function (data_d) {
              return new Promise(async function (resolve, reject) {
                row.created_at = moment(row.created_at).format("DD-MM-YYYY");
                row.updated_at = moment(row.updated_at).format("DD-MM-YYYY");
                row.game_played_at = moment(row.game_played_at).format(
                  "DD-MM-YYYY HH:mm:ss"
                );
                row.ranking = 1;
                resolve(row);
              });
            });
          }, Promise.resolve(null))
          .then(function (arrayOfResults) {
            console.log("arrayOfResults",arrayOfResults)
            return next(
              UtilJs.generateNormalOutput({
                status: ConstantJs.successStatus,
                message: trans.lang("message.loaded_success"),
                data: arrayOfResults,
              })
            );
          });
      } else {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: trans.lang("message.not_found"),
          })
        );
      }
    }
  );
};

// module.exports.getByDate = function (req, res, next) {
//   let s_data = {};
//   if (
//     req.body.start_date &&
//     req.body.start_date != "" &&
//     req.body.end_date &&
//     req.body.end_date != ""
//   ) {
//     var start_date = moment(req.body.start_date, "DD-MM-YYYY")
//       .startOf("day")
//       .format("x");
//     var end_date = moment(req.body.end_date, "DD-MM-YYYY")
//       .endOf("day")
//       .format("x");
//     let obj = {
//       $and: [
//         { created_at: { $gte: parseInt(start_date) } },
//         { created_at: { $lte: parseInt(end_date) } },
//       ],
//     };
//     s_data = Object.assign(s_data, obj);
//   }
//   var project = {
//     _id: "$_id",
//     user_id: "$user_id",
//     ticket_id: "$ticket_id",
//     ticketTitle: "$_ticket.title",
//     ticketPrice: "$_ticket.price",
//     ticketPurchase: "$_ticket.created_at",
//     gameTitle: "$_game.title",
//     game_id: "$game_id",
//     userName: "$_user.name",
//     userAvatar: "$_user.avatar",
//     score: "$score",
//     time_lapse: "$time_lapse",
//     status: "$status",
//     created_at: "$created_at",
//     updated_at: "$updated_at",
//     ranking: "$ranking",
//   };
//   FinalScore.aggregate(
//     [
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
//           as: "_game",
//         },
//       },
//       { $unwind: { path: "$_game", preserveNullAndEmptyArrays: false } },
//       {
//         $lookup: {
//           from: "users",
//           localField: "user_id",
//           foreignField: "_id",
//           as: "_user",
//         },
//       },
//       { $unwind: { path: "$_user", preserveNullAndEmptyArrays: false } },
//       { $match: s_data },
//       { $sort: { user_id: 1, score: -1 } },
//       { $group: { _id: "$user_id", data: { $first: "$$ROOT" } } },
//       { $replaceRoot: { newRoot: "$data" } },
//       { $project: project },
//       { $sort: { score: -1 } },
//     ],

//     async function (err, data) {
//       console.log("data", data);
//       if (data.length > 0) {
//         let total = await FinalScore.aggregate([
//           { $sort: { _id: -1 } },
//           { $project: project },
//           { $match: s_data },
//         ]);
//         console.log("total", total);
//         total = total ? total.length : 0;
//         let ranking = 1;
//         await data
//           .reduce(function (promiesRes, row, index) {
//             console.log("row", row);
//             return promiesRes.then(function (data_d) {
//               return new Promise(async function (resolve, reject) {
//                 if (row.userAvatar && row.userAvatar.length > 0) {
//                   row.userAvatar = await UserHelper.userAvatar(
//                     row.userAvatar[0]
//                   );
//                 }
//                 if (row.userAvatar && row.userAvatar == "") {
//                   row.userAvatar = "";
//                 }
//                 row.created_at = moment(row.created_at).format("DD-MM-YYYY");
//                 row.updated_at = moment(row.updated_at).format("DD-MM-YYYY");
//                 row.ranking = ranking++;
//                 resolve(row);
//               });
//             });
//           }, Promise.resolve(null))
//           .then(function (arrayOfResults) {
//             return next(UtilJs.generateOutput(data, err, total));
//           });
//         // return next({ status: 1, message: trans.lang('message.loaded_success'), data: data,totalRecords:total});
//       } else {
//         return next(
//           UtilJs.generateNormalOutput({
//             status: ConstantJs.failStatus,
//             message: trans.lang("message.gameScore.not_found"),
//           })
//         );
//       }
//     }
//   );
// };

module.exports.getByDate = function (req, res, next) {
  // var s_data = { game_id: mongoose.Types.ObjectId(req.body.game_id) };
  var project = {
    _id: "$_id",
    user_id: "$user_id",
    user_name: "$_user.name",
    userAvatar: "$_user.avatar",
    game_id: "$game_id",
    ticket_id: "$ticket_id",
    ticket_price: "$ticket_price",
    entries: "$entries",
    status: "$status",
    score: "$score",
    created_at: "$created_at",
    updated_at: "$updated_at",
    ranking: "$ranking",
  };
  FinalScore.aggregate(
    [
      {
        $lookup: {
          from: "users",
          localField: "user_id",
          foreignField: "_id",
          as: "_user",
        },
      },
      { $unwind: { path: "$_user", preserveNullAndEmptyArrays: true } },
      // { $match: s_data },
      { $sort: { user_id: 1, score: -1 } },
      { $group: { _id: "$user_id", data: { $first: "$$ROOT" } } },
      { $replaceRoot: { newRoot: "$data" } },
      { $sort: { score: -1 } },
      { $project: project },
    ],
    async function (err, data) {
      if (data && data.length > 0) {
        let ranking = 1;
        await data
          .reduce(function (promiesRes, row, index) {
            return promiesRes.then(function (data_d) {
              return new Promise(async function (resolve, reject) {
                if (row.userAvatar && row.userAvatar.length > 0) {
                  row.userAvatar = await UserHelper.userAvatar(
                    row.userAvatar[0]
                  );
                }
                if (row.userAvatar && row.userAvatar == "") {
                  row.userAvatar = "";
                }
                row.created_at = moment(row.created_at).format("DD-MM-YYYY");
                row.updated_at = moment(row.updated_at).format("DD-MM-YYYY");
                row.ranking = ranking++;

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
            message: trans.lang("message.gameScore.not_found"),
          })
        );
      }
    }
  );
};
module.exports.getByGameId = function (req, res, next) {
  console.log("req.body", req.body);
  var s_data = { game_id: mongoose.Types.ObjectId(req.body.game_id) };
  var project = {
    _id: "$_id",
    user_id: "$user_id",
    user_name: "$_user.name",
    userAvatar: "$_user.avatar",
    game_id: "$game_id",
    ticket_id: "$ticket_id",
    ticket_price: "$ticket_price",
    entries: "$entries",
    status: "$status",
    score: "$score",
    userName:"$_user.userName",
    prime_number: {
      selected: "$prime_number.selected",
    },
    super_number: {
      selected: "$super_number.selected",
      score: "$super_number.score",
    },
    even_number:{
      selected: "$even_number.selected",
    },
    created_at: "$created_at",
    updated_at: "$updated_at",
    rank: "$rank",
  };
  FinalScore.aggregate(
    [
      {
        $lookup: {
          from: "users",
          localField: "user_id",
          foreignField: "_id",
          as: "_user",
        },
      },
      { $unwind: { path: "$_user", preserveNullAndEmptyArrays: true } },
      { $match: s_data },
      { $sort: { user_id: 1, rank: 1 } },
      { $group: { _id: "$user_id", data: { $first: "$$ROOT" } } },
      { $replaceRoot: { newRoot: "$data" } },
      { $sort: { rank: 1 } },
      { $project: project },
    ],
    async function (err, data) {
      console.log("---------->",data)
      if (data && data.length > 0) {
        await data
          .reduce(function (promiesRes, row, index) {
            return promiesRes.then(function (data_d) {
              return new Promise(async function (resolve, reject) {
                if (row.userAvatar && row.userAvatar.length > 0) {
                  row.userAvatar = await UserHelper.userAvatar(
                    row.userAvatar[0]
                  );
                }
                if (row.userAvatar && row.userAvatar == "") {
                  row.userAvatar = "";
                }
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
            message: trans.lang("message.gameScore.not_found"),
          })
        );
      }
    }
  );
};

module.exports.getPlayedGamesByUserId = function (req, res, next) {
  var s_data = {
    user_id: mongoose.Types.ObjectId(req.body.user_id),
  };

  var project = {
    _id: "$_id",
    user_id: "$user_id",
    game_id: "$game_id",
    game_title: "$game.title",
    game_winning_cost: "$game.winning_cost",
    game_description: "$game.description",
    game_start_date: "$game.start_date",
    game_end_date: "$game.end_date",
    game_image: "$game.image",
    status: "$status",
    score: "$score",
    gameColor:"$game.gameColor",
    created_at: "$created_at",
    updated_at: "$updated_at",
  };
  FinalScore.aggregate(
    [
      {
        $lookup: {
          from: "users",
          localField: "user_id",
          foreignField: "_id",
          as: "_user",
        },
      },
      { $unwind: { path: "$_user", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "games",
          localField: "game_id",
          foreignField: "_id",
          as: "game",
        },
      },
      { $unwind: { path: "$game", preserveNullAndEmptyArrays: true } },
      { $match: s_data },
      { $sort: { score: -1 } },
      {
        $group: {
          _id: "$game_id",
          game: { $first: "$game" },
          user_id: { $first: "$user_id" },
          score: { $first: "$score" },
        },
      },
      { $project: project },
    ],
    async function (err, data) {
      console.log("data----->",data)
      if (data && data.length > 0) {
        await data
          .reduce(function (promiesRes, row, index) {
            return promiesRes.then(function (data_d) {
              return new Promise(async function (resolve, reject) {
                if (row.game_image && row.game_image.length > 0) {
                  row.game_image = await UserHelper.gameImage(row.game_image); // Assuming you pass the correct argument to game_image function
                }
                row.game_start_date = moment(row.game_start_date).format(
                  "DD-MM-YYYY"
                );
                row.game_end_date = moment(row.game_end_date).format(
                  "DD-MM-YYYY"
                );
                row.start_date = moment(row.start_date).format("DD-MM-YYYY");
                row.end_date = moment(row.end_date).format("DD-MM-YYYY");
                row.created_at = moment(row.created_at).format("DD-MM-YYYY");
                row.updated_at = moment(row.updated_at).format("DD-MM-YYYY");
                row.ranking = 1;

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
            message: trans.lang("message.gameScore.not_found"),
          })
        );
      }
    }
  );
};

// module.exports.getPlayedGamesByUserId = function (req, res, next) {
//     var s_data = {
//         user_id: mongoose.Types.ObjectId(req.body.user_id),
//     };

//     var project = {
//         "_id": "$_id",
//         "user_id": "$user_id",
//         "game_id": "$game_id",
//         "game_title": "$_game.title",
//         "game_image": "$_game.image",
//         "status": "$status",
//         "created_at": "$created_at",
//         "updated_at": "$updated_at",
//     };
//     GameScore.aggregate([
//         { $lookup: { from: "users", localField: "user_id", foreignField: "_id", as: "_user" } },
//         { $unwind: { "path": "$_user", "preserveNullAndEmptyArrays": true } },
//         { $lookup: { from: "games", localField: "game_id", foreignField: "_id", as: "_game" } },
//         { $unwind: { "path": "$_game", "preserveNullAndEmptyArrays": true } },
//         { $match: s_data },
//         {
//             $group: {
//                 _id: "$game_id",
//                 game_title: { $first: "$_game.title" },
//                 game_image: { $first: { $ifNull: ["$_game.image", ""] } },
//                 user_id: { $first: "$user_id" },
//                 status: { $first: "$status" },
//                 created_at: { $first: "$created_at" },
//                 updated_at: { $first: "$updated_at" },
//             },
//         },
//         { $project: project },
//         { $sort: { score: -1 } }
//     ], async function (err, data) {
//         if (data && data.length > 0) {
//             await data.reduce(function (promiesRes, row, index) {
//                 return promiesRes.then(function (data_d) {
//                     return new Promise(async function (resolve, reject) {
//                         if (row.game_image && row.game_image.length > 0) {
//                             row.game_image = await UserHelper.game_image(row.game_image[0]);
//                         }
//                         if (row.game_image && row.game_image == '') {
//                             row.game_image = ""
//                         }
//                         row.created_at = moment(row.created_at).format('DD-MM-YYYY');
//                         row.updated_at = moment(row.updated_at).format('DD-MM-YYYY');
//                         row.ranking = 1

//                         resolve(row);
//                     });
//                 });
//             }, Promise.resolve(null)).then(function (arrayOfResults) {
//                 return next(UtilJs.generateOutput(data, err));
//             });
//         }
//         else {
//             return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: trans.lang('message.gameScore.not_found') }))
//         }
//     });
// };
