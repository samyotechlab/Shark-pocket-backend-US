const mongoose = require("mongoose");
const Banner = require("./schemas/Banner.js");
// const BannerValidator = require('./validators/BannerValidator.js');
const CommonHelper = require("../helpers/CommonHelper");
const UploadHelper = require("../helpers/UploadHelper");
const UtilJs = require("../helpers/Util.js");
const ConstantJs = require("../helpers/Constant.js");
const userHelper = require("../helpers/UserHelper");
const env = process.env;

module.exports.store = async function (req, res, next) {
  req.body.file_data = [
    {
      file_name: "banner",
      file_path: locals.banner.base_path,
      max_file: 1,
    },
  ];

  const respUpload = await UploadHelper.uploadMultiFile(req, res);
  console.log("respUpload", respUpload);
  if (respUpload.error != undefined) {
    return res.json({ status: 0, message: "Something went wrong" });
  }
  const _body = respUpload.body;
  const { isClickable, sourceUrl } = req.body;

  console.log("------>", _body);
  const bannerData = new Banner({
    status: ConstantJs.successStatus,
    isClickable: isClickable || false,
    sourceUrl: sourceUrl || "",
    created_at: moment().valueOf(),
    updated_at: moment().valueOf(),
  });
  console.log("respUpload.files", respUpload.files.banner);
  bannerData.banner = respUpload.files?.banner?.[0]?.filename || "";
  bannerData.save(function (error, data) {
    console.log("error===>", error);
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
          message: trans.lang("message.banner.success"),
        })
      );
    }
  });
};

module.exports.list = async function (req, res, next) {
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

module.exports.delete = function (req, res, next) {
  Banner.updateOne(
    { _id: req.body._id },
    { status: ConstantJs.deleteStatus },
    function (err) {
      return next(UtilJs.delete(err));
    }
  );
};
