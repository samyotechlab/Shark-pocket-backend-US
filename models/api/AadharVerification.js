const env = process.env;
const mongoose = require("mongoose");
const { default: axios } = require("axios");
const UtilJs = require("../../helpers/Util.js");
const User = require("../schemas/User.js");
const ConstantJs = require("../../helpers/Constant.js");
const jwt = require("jsonwebtoken");
const State = require("../schemas/State.js");
const AadharDetails = require("../schemas/AadharDetails.js");
const Notification = require("../schemas/Notification.js");
const AadhaarDocument = require("../schemas/AadharDocument.js");
const moment = require("moment");


module.exports.AadharVerificationSendOtp = async function (req, res, next) {
  const aadhaar_number = req.body.aadhaar_number;
  console.log("aadhaar_number", aadhaar_number)
  try {
    const existingUser = await User.findOne({ aadhaar: aadhaar_number });
    if (existingUser) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: "Aadhar number is already registered",
        })
      );
    }
    console.log("existingUser", existingUser)
    const options = {
      method: "POST",
      url: ConstantJs.send_otp_url,
      headers: {
        "x-client-id": ConstantJs.x_client_id,
        "x-client-secret": ConstantJs.x_client_secret,
        "Content-Type": "application/json",
      },
      data: { aadhaar_number },
    };
    const response = await axios(options);
    console.log("response", response)
    console.log("response.data", response.data)
    if (response) {
      if (response.data.status === "INVALID") {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: "Aadhar Number Is Invalid",
            data: response.data,
          })
        );
      }
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.successStatus,
          message: "otp send successfully",
          data: response.data,
        })
      );
    } else {
      console.log("Error in send Otp ", error)
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: "otp not send ",
        })
      );
    }
  } catch (error) {
    console.log("Error in send Otp ", error)
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: "Failed to otp Send",
      })
    );
  }
};

module.exports.AadharVerificationVerifyOtp = async function (req, res, next) {
  let verification = req.body.verificationData;
  const { otp, ref_id, status, user_id, aadhaar_number, mobileNumber } =
    verification;
  if (status !== "SUCCESS") {
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: "Status is Invalid",
      })
    );
  }
  try {
    const options = {
      method: "POST",
      url: ConstantJs.verify_otp_url,
      headers: {
        "x-client-id": ConstantJs.x_client_id,
        "x-client-secret": ConstantJs.x_client_secret,
        "Content-Type": "application/json",
      },
      data: { otp, ref_id },
    };
    const response = await axios(options);
    const userData = response.data;
    if (userData?.status === "VALID") {
      let imageUrl = null;
      if (userData.row_data.photoLink) {
        // Case 1: If photoLink is a base64 string
        if (userData.photoLink.startsWith("data:image")) {
          imageUrl = userData.photoLink; // Already a data URL
          console.log("imageUrl", imageUrl)
        } else if (/^[A-Za-z0-9+/=]+$/.test(userData.photoLink)) {
          // Assume it's a raw base64 string, convert to data URL
          imageUrl = `data:image/jpeg;base64,${userData.photoLink}`;
          console.log("imageUrl", imageUrl)
        }
      }
      const aadharData = new AadharDetails({
        user_id,
        row_data: userData,
        created_at: moment.utc().valueOf(),
        updated_at: moment.utc().valueOf(),
      });

      await aadharData.save();

      function calculateAge(birthYear) {
        const currentYear = new Date().getFullYear();
        return currentYear - birthYear;
      }
      const birthYear = userData.year_of_birth;
      const age = calculateAge(birthYear);
      var token = jwt.sign(
        {
          user_id: user_id,
        },
        "secret",
        { expiresIn: "30d" }
      );
      const updatedUser = {
        name: userData.name,
        dob: userData.dob,
        yob: userData.year_of_birth,
        is_aadhar_verified: 0,
        is_valid_state: 0,
        state: userData.split_address.state,
        gender: userData.gender,
        age: age,
        aadhaar: aadhaar_number,
        userName: null,
        updated_at: moment.utc().valueOf(),
        token: token,
      };
      const userUpdateResult = await User.findOneAndUpdate(
        { _id: mongoose.Types.ObjectId(user_id) },
        updatedUser,
        { new: true }
      );
      if (userUpdateResult) {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.successStatus,
            message: `Welcome To SharkPocket.Could you Please Confirm if you are ${userData.name}`,
            data: userUpdateResult,
            token: token,
          })
        );
      } else {
        throw new Error("User update failed");
      }
    } else {
      console.log("userData", error)
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: "Adhar verification failed",
        })
      );
    }
  } catch (error) {
    console.error("Error in Aadhar Verification:", error);
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: "message.something_went_wrong",
      })
    );
  }
};

module.exports.ManualAadharVerification = async function (req, res, next) {
  console.log("req.body", req.body)
  try {
    const { name, age, state, gender, dob, mobile, aadhaar, user_id } =
      req.body;
    const firstName = name?.split(" ")[0];
    const mobileNumber = mobile;
    const userId = user_id?.toString();
    const creationDate = moment().format("DD");
    const userName = `${firstName}${mobileNumber?.slice(0, 2)}${userId?.slice(
      -2
    )}${creationDate}`;
    const userData = {
      name: name,
      dob: dob,
      state: state,
      gender: gender,
      age: age,
      aadhaar: aadhaar,
    };

    const updatedUser = {
      name: name,
      dob: dob,
      is_aadhar_verified: 1,
      is_valid_state: 1,
      state: state,
      gender: gender,
      age: age,
      aadhaar: aadhaar,
      userName: userName,
      updated_at: moment.utc().valueOf(),
    };

    const aadharData = new AadharDetails({
      user_id,
      row_data: userData,
      created_at: moment.utc().valueOf(),
      updated_at: moment.utc().valueOf(),
    });

    console.log("aadharData", aadharData)

    await aadharData.save();

    const userUpdateResult = await User.findOneAndUpdate(
      { _id: mongoose.Types.ObjectId(user_id) },
      updatedUser,
      { new: true }
    );
    console.log("userUpdateResult", userUpdateResult)
    if (userUpdateResult) {
      await AadhaarDocument.findOneAndUpdate(
        { user_id: mongoose.Types.ObjectId(user_id) },
        { status: 1 },
        { new: true }
      );
      const notification = new Notification({
        user_id: mongoose.Types.ObjectId(user_id),
        title: "Aadhar Verification",
        description: "Your Aadhar has been verified successfully.",
      });
      await notification.save();

      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.successStatus,
          message: "Adhar verified sucessfully",
          data: userUpdateResult,
        })
      );
    } else {
      throw new Error("User update failed");
    }
  } catch (error) {
    console.error("Error in Aadhar Verification:", error);
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: "message.something_went_wrong",
      })
    );
  }
};

module.exports.AadharVerificationConfirmation = async function (
  req,
  res,
  next
) {
  try {
    const { user_id } = req.body;

    const user = await User.findById({ _id: mongoose.Types.ObjectId(user_id) });
    if (!user) {
      return res.status(404).json({
        status: ConstantJs.failStatus,
        message: "User not found",
      });
    }

    const firstName = user.name.split(" ")[0];
    const mobileNumber = user.mobile;
    const userId = user._id.toString();
    const creationDate = moment(user.created_at).format("DD");
    const userName = `${firstName}${mobileNumber.slice(0, 2)}${userId.slice(
      -2
    )}${creationDate}`;
    const stateName = user.state;
    const state = await State.findOne({ name: stateName });
    let is_valid_state = 0;
    if (state && state.status !== 0) {
      is_valid_state = 1;
    }

    const updatedUser = {
      userName,
      is_aadhar_verified: 1,
      is_valid_state,
    };

    const userUpdateResult = await User.findByIdAndUpdate(
      { _id: mongoose.Types.ObjectId(user_id) },
      updatedUser,
      { new: true }
    );

    ("userUpdateResult", userUpdateResult)

    if (!userUpdateResult) {
      return res.status(500).json({
        status: ConstantJs.failStatus,
        message: "Failed to update user",
      });
    }

    return res.status(200).json({
      status: ConstantJs.successStatus,
      message: "Aadhar verification confirmed successfully",
      data: userUpdateResult,
    });
  } catch (error) {
    console.error("Error in Aadhar Verification:", error);
    return res.status(500).json({
      status: ConstantJs.failStatus,
      message: "Something went wrong",
    });
  }
};

module.exports.AadharVerificationRejection = async function (req, res, next) {
  try {
    const { user_id } = req.body;
    console.log("user_id", user_id)

    const user = await User.findById({ _id: mongoose.Types.ObjectId(user_id) });
    if (!user) {
      return res.status(404).json({
        status: ConstantJs.failStatus,
        message: "User not found",
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      { _id: mongoose.Types.ObjectId(user_id) },
      {
        $unset: {
          name: "",
          age: 0,
          gender: "",
          dob: "",
          yob: 0,
          aadhaar: 0,
          is_aadhar_verified: 0,
          is_valid_state: 0,
          state: "",
          userName: "",
        },
        updated_at: moment.utc().valueOf(),
      },
      { new: true }
    );

    console.log("updatedUser", updatedUser)

    if (!updatedUser) {
      return res.status(500).json({
        status: ConstantJs.failStatus,
        message: "Failed to update user",
      });
    }
    return res.status(200).json({
      status: ConstantJs.successStatus,
      message: "Aadhar data removed successfully",
      data: updatedUser,
    });
  } catch (error) {
    console.error("Error in Aadhar Verification Rejection:", error);
    return res.status(500).json({
      status: ConstantJs.failStatus,
      message: "Something went wrong",
    });
  }
};

module.exports.getAadharDetailsByUserId = async function (req, res, next) {
  try {
    const { user_id } = req.params;
    console.log("user_id", user_id)

    const aadharDocument = await AadhaarDocument.findOne({
      user_id: mongoose.Types.ObjectId(user_id),
      status: 0
    });

    if (!aadharDocument) {
      return res.status(200).json({
        status: ConstantJs.failStatus,
        message: "aadhar document not found",
      });
    }

    let imageUrl = null;

    if (aadharDocument.aadhar_front) {
      const imageName = aadharDocument.aadhar_front;
      const getObjectParams = {
        Bucket: bucketName,
        Key: `aadhar_card/${imageName}`,
      };
      const command = new GetObjectCommand(getObjectParams);
      imageUrl = await getSignedUrl(s3, command, { expiresIn: 3600 });
    }

    return res.status(200).json({
      status: ConstantJs.successStatus,
      message: "Aadhar document fetched successfully",
      data: {
        ...aadharDocument.toObject(),
        imageUrl,
      },
    });
  } catch (error) {
    console.error("Error fetching Aadhar Document:", error.message);
    return res.status(500).json({
      status: ConstantJs.failStatus,
      message: "Something went wrong",
    });
  }
};