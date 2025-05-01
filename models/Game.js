const mongoose = require("mongoose");
const Game = require("./schemas/Game.js");
const User = require("./schemas/User.js");
const Winnings = require("./schemas/Winnings.js");
const GameValidator = require("./validators/GameValidator.js");
const GameScore = require("../models/GameScore.js");
const GamePoints = require("../models/GamePoints.js");
const Ticket = require("../models/Ticket.js");
const CommonHelper = require("../helpers/CommonHelper");
const UploadHelper = require("../helpers/UploadHelper");
const UtilJs = require("../helpers/Util.js");
const ConstantJs = require("../helpers/Constant.js");
const userHelper = require("../helpers/UserHelper");
const NotificationModel = require("../models/Notification.js");
const env = process.env;
const { PutObjectCommand, GetObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const { s3Bucket } = require("../helpers/S3Bucket.js");
const moment = require("moment");
const { getPurchaseCountByTicketId } = require("./api/PurchaseTicket.js");

const s3 = s3Bucket();
const bucketName = process.env.BUCKET_NAME;

module.exports.getAllById = function (id) {
  return new Promise(function (resolve, reject) {
    Game.findOne()
      .where({ _id: mongoose.Types.ObjectId(id) })
      .then(async function (data, err) {
        if (!data) {
          resolve(data);
          return;
        }
        resolve(data);
      });
  });
};

module.exports.store = async function (req, res, next) {
  const colors = ["yellow", "pink", "green", "blue"];
  try {
    req.body.file_data = [
      {
        file_name: "image",
        file_path: locals.game_image.base_path,
        max_file: 1,
      },
    ];

    const respUpload = await UploadHelper.uploadMultiFile(req, res);
    if (respUpload.error != undefined) {
      return res.json({ status: 0, message: "Something went wrong" });
    }

    const params = {
      Bucket: bucketName,
      Key: `game_image/${respUpload.files.image[0].originalname}`,
      Body: respUpload.files.image[0].buffer,
      ContentType: respUpload.files.image[0].mimetype,
    };
    const command = new PutObjectCommand(params);
    await s3.send(command);

    const _body = respUpload.body;
    const isValid = GameValidator.store(_body);
    if (isValid.fails()) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: CommonHelper.errorsValidate(isValid.errors.errors),
        })
      );
    }
    const today = moment().utc().valueOf();
    const gameCount = await Game.countDocuments();
    const gameColor = colors[gameCount % colors?.length];
    const gameData = new Game({
      title: _body.title,
      description: _body.description,
      start_date: new Date(
        _body.start_date.split("-")[0],
        _body.start_date.split("-")[1] - 1,
        _body.start_date.split("-")[2]
      ).valueOf(),
      end_date: new Date(
        _body.end_date.split("-")[0],
        _body.end_date.split("-")[1] - 1,
        _body.end_date.split("-")[2]
      ).valueOf(),
      winning_cost: _body.winning_cost,
      enroll_cost: _body.enroll_cost,
      status: ConstantJs.successStatus,
      gameColor: gameColor,
      winning_price: _body.winning_price,
      frequency: _body.frequency,
      questions: _body.questions,
      minmum_ticket_count: Number(_body.minmum_ticket_count),
      created_at: moment().valueOf(),
      updated_at: moment().valueOf(),
      image_name: respUpload.files.image[0].originalname,
    });
    gameData.save(function (error, data) {
      if (error) {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: "Something Went Wrong",
          })
        );
      } else {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.successStatus,
            message: "Game Added Successfully",
            data: data,
          })
        );
      }
    });
  } catch (error) {
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: "Something Went Wrong",
      })
    );
  }
};
module.exports.list = async function (req, res, next) {
  try {
    const page =
      req.body.page !== undefined && req.body.page !== ""
        ? parseInt(req.body.page)
        : 1;
    const perPage =
      req.body.pageSize !== undefined && req.body.pageSize !== ""
        ? parseInt(req.body.pageSize)
        : 10;
    const searchTerm = req.body.search;
    const searchRegex = new RegExp(searchTerm, "i");

    // Define match conditions
    const s_data = {};

    // Apply default status filter (exclude deleted or inactive)
    if (
      req.body.status !== undefined &&
      req.body.status !== "" &&
      req.body.status !== null
    ) {
      s_data.status = parseInt(req.body.status); // Specific status filter
    } else {
      s_data.status = { $ne: 2 }; // Default: exclude deleted
    }

    // Apply search filter if provided
    if (searchTerm) {
      s_data.$or = [{ title: searchRegex }, { description: searchRegex }];
    }

    // Define projection
    const project = {
      _id: "$_id",
      title: "$title",
      description: "$description",
      start_date: "$start_date",
      winning_cost: "$winning_cost",
      enroll_cost: "$enroll_cost",
      image: "$image",
      image_name: "$image_name",
      end_date: "$end_date",
      status: "$status",
      created_at: "$created_at",
      updated_at: "$updated_at",
      winning_price: "$winning_price",
      minmum_ticket_count: "$minmum_ticket_count",
      frequency: "$frequency",
      questions: "$questions",
      ticketPurchased: "$ticketPurchased",
    };

    // Use the common function for search and pagination
    const { data, total } = await CommonHelper.searchAndPaginate(
      Game,
      s_data,
      project,
      page,
      perPage
    );

    // Process the data to include S3 image URLs and format dates
    for (let i = 0; i < data.length; i++) {
      if (
        data[i].image &&
        data[i].image.length > 0 &&
        data[i].image_name != null
      ) {
        const imageName = data[i].image_name;
        const getObjectParams = {
          Bucket: bucketName,
          Key: `game_image/${imageName}`,
        };
        const command = new GetObjectCommand(getObjectParams);
        data[i].imageUrl = await getSignedUrl(s3, command, {
          expiresIn: 3600,
        });
      }

      data[i].start_date = moment(data[i].start_date).format("DD-MM-YYYY");
      data[i].end_date = moment(data[i].end_date).format("DD-MM-YYYY");
      data[i].created_at = moment(data[i].created_at).format("DD-MM-YYYY");
      data[i].updated_at = moment(data[i].updated_at).format("DD-MM-YYYY");

      const purchaseCount = await getPurchaseCountByTicketId(data[i]?._id);
      data[i].ticketPurchased = purchaseCount;
    }

    return next({
      status: 1,
      message: "Data Loaded Successfully",
      data: data,
      totalRecords: total,
    });
  } catch (error) {
    console.error("Error in game list:", error);
    return next({
      status: 0,
      message: "Something went wrong while fetching games.",
      error: error.message,
    });
  }
};
module.exports.delete = function (req, res, next) {
  try {
    Game.updateOne(
      { _id: req.body._id },
      { status: ConstantJs.deleteStatus },
      function (err) {
        return next(UtilJs.delete(err));
      }
    );
  } catch (error) {
    console.error("Error in delete:", error);
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: "Something Went Wrong",
      })
    );
  }
};

module.exports.getById = function (_id, next) {
  var s_data = { _id: mongoose.Types.ObjectId(_id) };
  try {
    var project = {
      _id: "$_id",
      title: "$title",
      description: "$description",
      start_date: "$start_date",
      winning_cost: "$winning_cost",
      enroll_cost: "$enroll_cost",
      image: "$image",
      image_name: "$image_name",
      end_date: "$end_date",
      winning_price: "$winning_price",
      game_info: "$game_info",
      frequency: "$frequency",
      questions: "$questions",
      status: "$status",
      created_at: "$created_at",
      updated_at: "$updated_at",
    };

    Game.aggregate(
      [{ $match: s_data }, { $project: project }],
      async function (err, data) {
        if (data && data.length > 0) {
          await Promise.all(
            data.map(async (row) => {
              if (row.image && row.image.length > 0 && row.image_name != null) {
                const imageName = row.image_name;
                const getObjectParams = {
                  Bucket: bucketName,
                  Key: `game_image/${imageName}`,
                };
                const command = new GetObjectCommand(getObjectParams);
                row.imageUrl = await getSignedUrl(s3, command, {
                  expiresIn: 3600,
                });
              }
              row.start_date = moment(row.start_date).format("DD-MM-YYYY");
              row.end_date = moment(row.end_date).format("DD-MM-YYYY");
              row.created_at = moment(row.created_at).format("DD-MM-YYYY");
              row.updated_at = moment(row.updated_at).format("DD-MM-YYYY");
              return row;
            })
          );

          return next(UtilJs.generateOutput(data[0], err));
        } else {
          return next(
            UtilJs.generateNormalOutput({
              status: ConstantJs.failStatus,
              message: "No Data Found",
            })
          );
        }
      }
    );
  } catch (error) {
    console.error("Error in getById:", error);
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: "No Data Found",
      })
    );
  }
};

module.exports.update = async function (req, res, next) {
  try {
    req.body.file_data = [
      {
        file_name: "image",
        file_path: locals.game_image.base_path,
        max_file: 1,
      },
    ];
    const respUpload = await UploadHelper.uploadMultiFile(req, res);

    if (respUpload.error !== undefined) {
      return res.json({ status: 0, message: "Something went wrong" });
    }

    const _body = respUpload.body;
    console.log("_body--->", _body);

    // Validate input
    const isValid = GameValidator.update(_body);
    if (isValid.fails()) {
      return next({
        status: 2,
        message: CommonHelper.errorsValidate(isValid.errors.errors),
      });
    }

    const gameData = {
      title: _body.title,
      description: _body.description,
      start_date: moment(_body.start_date).valueOf(),
      end_date: moment(_body.end_date).valueOf(),
      winning_cost: _body.winning_cost,
      updated_at: moment.utc().valueOf(),
      winning_price: _body.winning_price,
      frequency: _body.frequency,
      questions: _body.questions,
      minmum_ticket_count: Number(_body.minmum_ticket_count),
    };

    // Check if image exists in the upload
    if (respUpload?.files?.image?.length > 0) {
      const imageFile = respUpload.files.image[0];

      const params = {
        Bucket: bucketName,
        Key: `game_image/${imageFile.originalname}`,
        Body: imageFile.buffer,
        ContentType: imageFile.mimetype,
      };

      const command = new PutObjectCommand(params);
      await s3.send(command);

      gameData.image_name = imageFile.originalname;
    }

    Game.findOneAndUpdate(
      { _id: mongoose.Types.ObjectId(_body._id) },
      gameData,
      async function (err, data) {
        if (err || !data) {
          return next(
            UtilJs.generateNormalOutput({
              status: ConstantJs.failStatus,
              message: "Something Went Wrong",
            })
          );
        }

        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.successStatus,
            message: "Data Updated Successfully",
          })
        );
      }
    );
  } catch (error) {
    console.error("Error in update:", error);
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: "Something Went Wrong",
      })
    );
  }
};

module.exports.status = async function (req, next) {
  const ticket = await Ticket.getDataByGameId(req.body._id);
  try {
    if (ticket) {
      Game.updateOne(
        { _id: req.body._id },
        { status: req.body.status },
        function (err) {
          return next(UtilJs.changeStatus(err));
        }
      );
    } else {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: "Game Cannot be Deactivated, Ticket is Not Available",
        })
      );
    }
  } catch (error) {
    console.error("Error in status:", error);
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: "Something Went Wrong",
      })
    );
  }
};

module.exports.endGame = async function (req, next) {
  const id = JSON.parse(req.decryptedData);
  try {
    const topUserGameScore = await GameScore.getTopScoreUser(id);
    const gameData = await this.getAllById(id);
    if (topUserGameScore) {
      Game.updateOne(
        { _id: id },
        { status: ConstantJs.endGame },
        async function (err, data) {
          next(
            UtilJs.generateNormalOutput({
              status: ConstantJs.successStatus,
              message: "Game Ended Succesfully",
            })
          );
          //    const winningsData = new Winnings({
          //     user_id: topUserGameScore.user_id,
          //     game_id: topUserGameScore.game_id,
          //     winning_amount: gameData.winning_cost,
          //     transaction_id: CommonHelper.generateCustomId(),
          //     transaction_note: ConstantJs.credit_winning_transaction_note,
          //     type: 1,
          //     status: ConstantJs.activeStatus,
          //     created_at: moment().valueOf(),
          //   });
          //   winningsData.save(async function (error, data) {
          //     if (error) {
          //       console.error("Error saving winnings data:", error);
          //       return next(
          //         UtilJs.generateNormalOutput({
          //           status: ConstantJs.failStatus,
          //           message: "Something Went Wrong",
          //         })
          //       );
          //     }
          //     await User.updateOne(
          //       { _id: mongoose.Types.ObjectId(topUserGameScore.user_id) },
          //       {
          //         $inc: { total_earning: +Number(gameData.winning_cost) },
          //       }
          //     );
          //     next(
          //       UtilJs.generateNormalOutput({
          //         status: ConstantJs.successStatus,
          //         message: "",
          //       })
          //     );
          //   });
          //   const notificationReq = {
          //     body: {
          //       user_id: topUserGameScore.user_id,
          //       title: "Congratulations!",
          //       description: `You have won ${gameData.winning_cost} in the game.`,
          //     },
          //   };
          //   await NotificationModel.store(notificationReq);
        }
      );
    } else {
      next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: "Something Went Wrong",
        })
      );
    }
  } catch (error) {
    console.error("Error in endGame:", error);
  }
};

module.exports.addGameInfo = async function (req, next) {
  try {
    const { language, description, game_id } = req.body;

    if (!game_id) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: "Please provide game id",
        })
      );
    }

    const game = await Game.findById({ _id: mongoose.Types.ObjectId(game_id) });
    console.log("game-->",game)
    if (!game) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: "Game not found",
        })
      );
    }

    const existing = game.game_info.find((info) => info.language === language);
    if (existing) {
      existing.description = description;
    } else {
      game.game_info.push({ language, description });
    }

    game.save(function (error, data) {
      if (error) {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message:error,
          })
        );
      } else {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.successStatus,
            message: "Game Info Added Successfully",
            data: data,
          })
        );
      }
    });
  } catch (err) {
    console.error("Error in addGameInfo:", err);
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: "Internal Server Error",
      })
    );
  }
};



module.exports.updateGameInfo = async function (req, next) {
  try {
    const { language, description, game_id } = req.body;
    const { info_id } = req.params;

    if (!game_id) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: "Please provide game id",
        })
      );
    }

    const game = await Game.findById({ _id: mongoose.Types.ObjectId(game_id) });
    if (!game) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: "Game not found",
        })
      );
    }

    const info = game.game_info.find(info => info._id?.toString() === info_id?.toString());
    if (!info) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: "Info not found",
        })
      );
    }

    info.description = description;
    info.language = language;

    game.save(function (error, data) {
      if (error) {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: error,
          })
        );
      } else {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.successStatus,
            message: "Game Info Updated Successfully",
            data: data,
          })
        );
      }
    });
  } catch (err) {
    console.error("Error in updateGameInfo:", err);
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: "Internal Server Error",
      })
    );
  }
};


module.exports.getGameInfo = async function (req, next) {
  try {
    const { game_id } = req.params;

    if (!game_id) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: "Please provide game id",
        })
      );
    }

    const game = await Game.findById({ _id: mongoose.Types.ObjectId(game_id) });

    if (!game) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: "Game not found",
        })
      );
    }

    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.successStatus,
        message: "Game Info fetched successfully",
        data: game.game_info,
      })
    );
  } catch (err) {
    console.error("Error in getGameInfo:", err);
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: err.message,
      })
    );
  }
};


module.exports.deleteGameInfo = async function (req, next) {
  try {
    const { game_id, info_id } = req.params;

    if (!game_id || !info_id) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: "Game ID and Info ID are required",
        })
      );
    }

    const game = await Game.findById({ _id: mongoose.Types.ObjectId(game_id) });

    if (!game) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: "Game not found",
        })
      );
    }

    const initialLength = game.game_info.length;
    game.game_info = game.game_info.filter(info => info._id?.toString() !== info_id?.toString());

    if (game.game_info.length === initialLength) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: "Info not found or already deleted",
        })
      );
    }

    await game.save();
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.successStatus,
        message: "Game Info deleted successfully",
      })
    );
  } catch (err) {
    console.error("Error in deleteGameInfo:", err);
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: "Internal Server Error",
      })
    );
  }
};
