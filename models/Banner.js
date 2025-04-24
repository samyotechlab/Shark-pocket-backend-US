const mongoose = require("mongoose");
const Banner = require("./schemas/Banner.js");
// const BannerValidator = require('./validators/BannerValidator.js');
const CommonHelper = require("../helpers/CommonHelper");
const UploadHelper = require("../helpers/UploadHelper");
const UtilJs = require("../helpers/Util.js");
const ConstantJs = require("../helpers/Constant.js");
const userHelper = require("../helpers/UserHelper");
const { PutObjectCommand, GetObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner')
const { s3Bucket } = require("../helpers/S3Bucket.js");
const moment = require("moment");

const s3 = s3Bucket(); 
const bucketName = process.env.BUCKET_NAME

module.exports.store = async function (req, res, next) {
   try {
    req.body.file_data = [
      {
        file_name: "banner",
        file_path: locals.banner.base_path,
        max_file: 1,
      },
    ];
    const respUpload = await UploadHelper.uploadMultiFile(req, res);
    if (respUpload.error != undefined) {
      return res.json({ status: 0, message: "Something went wrong" });
    }
    const _body = respUpload.body;
    const { isClickable, sourceUrl } = req.body;
    const params = {
      Bucket: bucketName,
      Key: `banner/${respUpload.files.banner[0].originalname}`,
      Body: respUpload.files.banner[0].buffer,
      ContentType: respUpload.files.banner[0].mimetype,
  
    }
      const command = new PutObjectCommand(params)
    await s3.send(command)
  
    const bannerData = new Banner({
      status: ConstantJs.successStatus,
      isClickable: isClickable || false,
      sourceUrl: sourceUrl || "",
      banner_name: respUpload.files.banner[0].originalname,
      created_at: moment().valueOf(),
      updated_at: moment().valueOf(),
    });
    bannerData.save(function (error, data) {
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
            message:"Banner Created Successfully",
          })
        );
      }
    });
   } catch (error) {
    console.error("Error in store:", error);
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
    var s_data = {
      status: { $ne: 2 },
    };
  
    Banner.aggregate(
      [{ $match: s_data }, { $sort: { created_at: -1 } }],
      async function (err, data) {
        if (err) {
          return next({ status: 0, message: "Error fetching data" });
        }
        let total = await Banner.countDocuments(s_data);
  
        if (data && data.length > 0) {
          for (let row of data) {
            if (row.banner_name) {
              const imageName = row.banner_name;
              const getObjectParams = {
                Bucket: bucketName,
                Key: `banner/${imageName}`,
              };
              const command = new GetObjectCommand(getObjectParams);
              row.bannerUrl = await getSignedUrl(s3, command, { expiresIn: 3600 });
              row.created_at = moment(row.created_at).format("DD-MM-YYYY");
              row.updated_at = moment(row.updated_at).format("DD-MM-YYYY");
            }
          }
          return next({
            status: 1,
            message: "Data Loaded Successfully",
            data: data,
            totalRecords: total,
          });
        } else {
          return next({ data: [], message: "No Data Found" });
        }
      }
    );
  } catch (error) {
    console.error("Error in list:", error);
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: "Banner List not found",
      })
    );
    
  }
};


module.exports.delete = function (req, res, next) {
   try {
    Banner.updateOne(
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
