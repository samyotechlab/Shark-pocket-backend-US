const mongoose = require("mongoose");
const Ticket = require("./schemas/Ticket.js");
const TicketValidator = require("./validators/TicketValidator.js");
const CommonHelper = require("../helpers/CommonHelper");
const UploadHelper = require("../helpers/UploadHelper");
const UtilJs = require("../helpers/Util.js");
const ConstantJs = require("../helpers/Constant.js");
const userHelper = require("../helpers/UserHelper");
const env = process.env;
const moment = require("moment");

module.exports.getDataByGameId = (game_id) => {
  return new Promise(function (resolve, reject) {
    Ticket.findOne()
      .where({ game_id: game_id })
      .then(async function (data, err) {
        return resolve(data);
      });
  });
};
module.exports.getDataById = (ticket_id) => {
  return new Promise(function (resolve, reject) {
    Ticket.findOne()
      .where({ _id: ticket_id })
      .then(async function (data, err) {
        return resolve(data);
      });
  });
};

module.exports.store = async function (req, res, next) {
  const isValid = TicketValidator.store(req.body);
  if (isValid.fails()) {
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: CommonHelper.errorsValidate(isValid.errors.errors),
      })
    );
  }
  const ticketData = new Ticket({
    title: req.body.title,
    price: req.body.price,
    entries: req.body.entries,
    game_id: req.body.game_id,
    status: ConstantJs.successStatus,
    minimum_ticket_count:String(req.body.minimum_ticket_count),
    created_at: moment.utc().valueOf(),
    updated_at: moment.utc().valueOf(),
  });
  ticketData.save(function (error, data) {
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
          message: "Ticket Added Successfully",
        })
      );
    }
  });
};

module.exports.list = async function (req, res, next) {
  let page =
    req.body.page !== undefined && req.body.page !== "" ? req.body.page : 1;
  let perPage = req.body.perPage !== undefined && req.body.perPage !== "" ? req.body.perPage : 10;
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
    minimum_ticket_count: "$minimum_ticket_count",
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
};

module.exports.delete = function (req, res, next) {
  Ticket.updateOne(
    { _id: req.body._id },
    { status: ConstantJs.deleteStatus },
    function (err) {
      return next(UtilJs.delete(err));
    }
  );
};

module.exports.getById = function (_id, next) {
  var s_data = { _id: mongoose.Types.ObjectId(_id) };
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
    [{ $match: s_data }, { $project: project }],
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
            return next(UtilJs.generateOutput(data[0], err));
          });
      } else {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: "Something Went Wrong",
          })
        );
      }
    }
  );
};

module.exports.update = async function (req, res, next) {
  const isValid = TicketValidator.update(req.body);
  if (isValid.fails()) {
    return next({
      status: 2,
      message: CommonHelper.errorsValidate(isValid.errors.errors),
    });
  }
  const ticketData = {
    title: req.body.title,
    price: req.body.price,
    entries: req.body.entries,
    game_id: req.body.game_id,
    status: ConstantJs.successStatus,
    minimum_ticket_count: String(req.body.minimum_ticket_count),
    created_at: moment.utc().valueOf(),
    updated_at: moment.utc().valueOf(),
  };
  Ticket.findOneAndUpdate(
    { _id: mongoose.Types.ObjectId(req.body._id) },
    ticketData,
    async function (err, data) {
      if (err) {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: "Something Went Wrong",
          })
        );
      }
      if (!data) {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: "Something Went Wrong",
          })
        );
      }
      if (data) {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.successStatus,
            message: "Data Updated Successfully",
          })
        );
      }
      // const dd = await Game.findById(req.body._id);
      // return next(UtilJs.generateOutput(dd,err))
    }
  );
};
