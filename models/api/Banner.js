const mongoose = require("mongoose");
const Banner = require("../schemas/Banner.js");
const CommonHelper = require("../../helpers/CommonHelper.js");
const userHelper = require("../../helpers/UserHelper.js");
const ConstantJs = require("../../helpers/Constant.js");
const UtilJs = require("../../helpers/Util.js");
const moment = require("moment");

module.exports.list = async function (req, res, next) {
  try {
    var s_data = {
      status: { $ne: 2 },
    };
    Banner.aggregate(
      [{ $match: s_data }, { $sort: { created_at: -1 } }],
      async function (err, data) {
        let total = await Banner.aggregate([{ $match: s_data }]);
        total = total ? total.length : 0;
        if (data && data.length > 0) {
          await data
            .reduce(function (promiesRes, row, index) {
              return promiesRes.then(function (data_d) {
                return new Promise(async function (resolve, reject) {
                  if (row.banner && row.banner.length > 0) {
                    row.banner = await userHelper.bannerImage(row.banner[0]);
                  }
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
          return next({ data: [], message: "No Data Found" });
        }
      }
    );
  } catch (error) {
    console.error("Error in listing banners:", error);
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: "Something Went Wrong",
      })
    );
    
  }
};
