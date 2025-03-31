const mongoose = require("mongoose");
const State = require("../schemas/State.js");
const CommonHelper = require("../../helpers/CommonHelper.js");
const ConstantJs = require("../../helpers/Constant.js");
const UtilJs = require("../../helpers/Util.js");
const User = require("../schemas/User.js");

module.exports.list = async function (req, res, next) {
  // var s_data = {
  //   status: { $ne: 0 },
  // };
  var project = {
    _id: "$_id",
    longitude: "$longitude",
    latitude: "$latitude",
    status: "$status",
    name: "$name",
  };
  State.aggregate(
    [
      // { $match: s_data },
      { $sort: { _id: -1 } },
      { $project: project },
    ],
    async function (err, data) {
      let total = await State.aggregate([
        // { $match: s_data },
        { $project: project },
      ]);
      total = total ? total.length : 0;
      if (data && data.length > 0) {
        await data
          .reduce(function (promiesRes, row, index) {
            return promiesRes.then(function (data_d) {
              return new Promise(async function (resolve, reject) {
                // if (row.images && row.images.length > 0) {
                //     row.images = await userHelper.productImage(row.images[0]);
                // }
                // row.created_at = moment(row.created_at).format('DD-MM-YYYY');
                // row.updated_at = moment(row.updated_at).format('DD-MM-YYYY');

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
      }
    }
  );
};

module.exports.status = async function (req, next) {
  try {
    const { _id, status, state } = req.body;

    const stateUpdateResult = await State.updateOne(
      { _id: mongoose.Types.ObjectId(_id) },
      { status }
    );

    if (stateUpdateResult.nModified > 0 && status === 1) {
      const userUpdateResult = await User.updateMany(
        { state: state },
        { $set: { is_valid_state: 1 } }
      );

      console.log(
        `Updated is_valid_state for ${userUpdateResult.nModified} users with state: ${state}`
      );
    }

    return next(UtilJs.changeStatus(null));
  } catch (err) {
    console.error("Error in updating state status:", err.message);
    return next(UtilJs.changeStatus(err));
  }
};
