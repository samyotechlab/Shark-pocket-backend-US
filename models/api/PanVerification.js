const env = process.env;
const mongoose = require("mongoose");
const { default: axios } = require("axios");
const CommonHelper = require("../../helpers/CommonHelper.js");
const UploadHelper = require("../../helpers/UploadHelper");
const userHelper = require("../../helpers/UserHelper");
const AadharDetails = require("../schemas/PanDetails.js");
const UtilJs = require("../../helpers/Util.js");
const User = require("../schemas/User.js");
const ConstantJs = require("../../helpers/Constant.js");
const PanDetails = require("../schemas/PanDetails.js");
const PanDocument = require("../schemas/PanDocument.js");
const Notification = require("../schemas/Notification.js");
const { GetObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const { s3Bucket } = require("../../helpers/S3Bucket.js");
const moment = require("moment");
const s3 = s3Bucket();
const bucketName = process.env.BUCKET_NAME

module.exports.PanVerifications = async function (req, res, next) {
  let verification = req.body.verificationData;
  const { pan, name, user_id } = verification;
  try {
    const existingPan = await PanDetails.findOne({ "row_data.pan": pan });
    if (existingPan) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: "This PAN number is already registered",
        })
      );
    }
    const options = {
      method: "POST",
      url: ConstantJs.pan_url,
      headers: {
        "x-client-id": ConstantJs.x_client_id,
        "x-client-secret": ConstantJs.x_client_secret,
        "Content-Type": "application/json",
      },
      data: { pan, name },
    };
    const response = await axios(options);
    console.log("response", response);
    if (response) {
      if (response.data?.valid === true) {
        if (
          response?.data?.registered_name?.toLowerCase()?.trim() !==
          name?.toLowerCase()?.trim()
        ) {
          return res.json({
            status: ConstantJs.failStatus,
            message: `Pan card name (${response?.data?.registered_name}) and aadhar card name (${name}) does not match,please upload the pan card documents for verification`,
          });
        }
        const panData = new PanDetails({
          user_id,
          row_data: response.data,
          created_at: moment.utc().valueOf(),
          updated_at: moment.utc().valueOf(),
        });

        const panData2 = await panData.save();
        const userUpdateResult = await User.findOneAndUpdate(
          { _id: mongoose.Types.ObjectId(user_id) },
          { is_pan_verified: 1 }
        );
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.successStatus,
            message: "PAN Verified Successfully",
            data: response.data,
          })
        );
      }
    } else {
      console.log("errore", error);
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: "pan data not save successfully",
        })
      );
    }
  } catch (error) {
    console.log("errore", error);
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: "pan not verified successfully",
      })
    );
  }
};

module.exports.ManualPanVerifications = async function (req, res, next) {
  try {
    const { name, pan, user_id } = req.body;

    console.log("pan", pan)

    const userData = {
      pan: pan,
      name_provided: name,
    };

    const updatedUser = {
      is_pan_verified: 1,
      updated_at: moment.utc().valueOf(),
    };

    const userUpdateResult = await User.findOneAndUpdate(
      { _id: mongoose.Types.ObjectId(user_id) },
      updatedUser,
      { new: true }
    );

    const panData = new PanDetails({
      user_id,
      row_data:
      {
        pan: pan,
        name_provided: name,
      },
      created_at: moment.utc().valueOf(),
      updated_at: moment.utc().valueOf(),
    });

    await panData.save();
    if (userUpdateResult) {
      await PanDocument.findOneAndUpdate(
        { user_id: mongoose.Types.ObjectId(user_id) },
        { status: 1 },
        { new: true }
      );
      const notification = new Notification({
        user_id: mongoose.Types.ObjectId(user_id),
        title: "Pan Verification",
        description: "Your pan has been verified successfully.",
      });
      await notification.save();

      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.successStatus,
          message: "Pan Verified Successfully",
          data: userUpdateResult,
        })
      );
    } else {
      throw new Error("User update failed");
    }
  } catch (error) {
    console.error("Error in pan Verification:", error.message);
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: "message.something_went_wrong",
      })
    );
  }
};
module.exports.GetPanDocumentByUserId = async function (req, res, next) {
  try {
    const { user_id } = req.params;

    const panDocument = await PanDocument.findOne({
      user_id: mongoose.Types.ObjectId(user_id),
      status: 0
    });

    if (!panDocument) {
      return res.status(200).json({
        status: ConstantJs.failStatus,
        message: "Pan document not found",
      });
    }

    let imageUrl = null;

    if (panDocument.pan_card) {
      const imageName = panDocument.pan_card;
      const getObjectParams = {
        Bucket: bucketName,
        Key: `pan_card/${imageName}`,
      };
      const command = new GetObjectCommand(getObjectParams);
      imageUrl = await getSignedUrl(s3, command, { expiresIn: 3600 });
    }

    return res.status(200).json({
      status: ConstantJs.successStatus,
      message: "Pan document fetched successfully",
      data: {
        ...panDocument.toObject(),
        imageUrl,
      },
    });
  } catch (error) {
    console.error("Error fetching Pan Document:", error.message);
    return res.status(500).json({
      status: ConstantJs.failStatus,
      message: "Something went wrong",
    });
  }
};
