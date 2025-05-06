const mongoose = require("mongoose");
const Notification = require("./schemas/Notification.js");
const NotificationValidator = require("./validators/NotificationValidator.js");
const CommonHelper = require("../helpers/CommonHelper");
const ConstantJs = require("../helpers/Constant.js");
const UtilJs = require("../helpers/Util.js");
const moment = require("moment");

module.exports.store = async function (notificationReq, res, next) {
  const isValid = NotificationValidator.store(notificationReq.body);
  if (isValid.fails()) {
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: CommonHelper.errorsValidate(isValid.errors.errors),
      })
    );
  }
  const notificationData = new Notification({
    user_id: notificationReq?.body?.user_id,
    title: notificationReq.body.title,
    description: notificationReq.body.description,
    type: ConstantJs.oneToOne,
    status: ConstantJs.activeStatus,
    created_at: moment.utc().valueOf(),
    updated_at: moment.utc().valueOf(),
  });

  try {
    await notificationData.save();
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.successStatus,
        message: "Notification Sent Successfully",
      })
    );
  } catch (error) {
    console.error("Error saving notification:", error);
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: "Something Went Wrong",
      })
    );
  }
};

module.exports.broadcast = async function (req, res, next) {
  const isValid = NotificationValidator.broadcast(req.body);

  if (isValid.fails()) {
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: CommonHelper.errorsValidate(isValid.errors.errors),
      })
    );
  }

  const notificationData = new Notification({
    title: req.body.title,
    description: req.body.description,
    type: ConstantJs.broadcast,
    status: ConstantJs.activeStatus,
    created_at: moment.utc().valueOf(),
    updated_at: moment.utc().valueOf(),
  });

  try {
    await notificationData.save();

    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.successStatus,
        message: "Notification Sent Successfully",
      })
    );
  } catch (error) {
    console.error("Error saving broadcast notification:", error);
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: "Something Went Wrong",
      })
    );
  }
};

module.exports.list = async function (req, next) {
  let page =
    req.body.page !== undefined && req.body.page !== "" ? req.body.page : 1;
  let perPage = req.body.perPage !== undefined && req.body.perPage !== "" ? req.body.perPage : 10;
  let start = parseInt(page * perPage) - perPage;
  var s_data = {};
  var project = {
    _id: "$_id",
    title: "$title",
    description: "$description",
    user_id: "$user_id",
    user_name: "$_user.name",
    type: "$type",
    status: "$status",
    created_at: "$created_at",
    updated_at: "$updated_at",
  };
  Notification.aggregate(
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
      { $sort: { _id: -1 } },
      { $skip: Number(start) },
      //   { $limit: Number(perPage) },
      { $project: project },
    ],
    async function (err, data) {
      if (data.length > 0) {
        let total = await Notification.aggregate([
          { $match: s_data },
          { $sort: { _id: -1 } },
          { $project: project },
        ]);
        total = total.length ? total.length : 0;
        await data
          .reduce(function (promiesRes, row, index) {
            return promiesRes.then(function (data_d) {
              return new Promise(async function (resolve, reject) {
                // row.created_at = row.created_at ? moment(row.created_at).format('DD MMM YYYY') : '';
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
        return next({
          status: 0,
          message: "Data Not Found",
        });
      }
      // return next(UtilJs.generateOutput(data,err));
    }
  );
};

module.exports.getNotificationById = function (req, next) {
  let page =
    req.body.page !== undefined && req.body.page !== "" ? req.body.page : 1;
  let perPage = req.body.perPage !== undefined && req.body.perPage !== "" ? req.body.perPage : 10;
  let start = parseInt(page * perPage) - perPage;
  var s_data = {
    $or: [
      { user_id: mongoose.Types.ObjectId(req.body.user_id) },
      { type: ConstantJs.broadcast },
      { type: ConstantJs.oneToOne },
    ],
  };
  var project = {
    _id: "$_id",
    title: "$title",
    description: "$description",
    user_id: "$user_id",
    type: "$type",
    status: "$status",
    created_at: "$created_at",
    updated_at: "$updated_at",
  };
  Notification.aggregate(
    [
      { $match: s_data },
      { $sort: { _id: -1 } },
      { $skip: Number(start) },
      { $limit: Number(perPage) },
      { $project: project },
    ],
    async function (err, data) {
      if (data.length > 0) {
        let total = await Notification.aggregate([
          { $match: s_data },
          { $sort: { _id: -1 } },
          { $project: project },
        ]);
        total = total.length ? total.length : 0;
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
            // return next(UtilJs.generateOutput(data,err,total));
            return next({
              status: 1,
              message: "Data Loaded Successfully",
              data: data,
              totalRecords: total,
            });
          });
      } else {
        return next({
          status: 0,
          message: "Data Not Found",
        });
      }
    }
  );
};
