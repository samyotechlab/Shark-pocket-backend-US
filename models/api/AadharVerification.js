const env = process.env;
const mongoose = require("mongoose");
const { default: axios } = require("axios");
const CommonHelper = require("../../helpers/CommonHelper.js");
const UploadHelper = require("../../helpers/UploadHelper");
const userHelper = require("../../helpers/UserHelper");
const AadharDetails = require("../schemas/AadharDetails.js");
const UtilJs = require("../../helpers/Util.js");
const User = require("../schemas/User.js");
const ConstantJs = require("../../helpers/Constant.js");

// module.exports.AadharVerificationSendOtp = async function (req, res, next) {
//   console.log("hello", req.body);
//   const aadhaar_number = req.body.aadhaar_number;
//   const options = {
//     method: "POST",
//     url: ConstantJs.send_otp_url,
//     headers: {
//       x_client_id: ConstantJs.x_client_id,
//       x_client_secret: ConstantJs.x_client_secret,
//       "Content-Type": "application/json",
//     },
//     data: { aadhaar_number },
//   };
//   const response = await axios(options);
//   if (response) {


//     // const userUpdateResult = await User.findOneAndUpdate(
//     //   { _id: mongoose.Types.ObjectId(user_id) },
//     //   { adhar: req.body.aadhaar_number }
//     // );

//     return next(
//       UtilJs.generateNormalOutput({
//         status: ConstantJs.successStatus,
//         message: "otp send successfully",
//         data: response.data,
//       })
//     );
//   } else {
//     return next(
//       UtilJs.generateNormalOutput({
//         status: ConstantJs.failStatus,
//         message: "otp not send ",
//       })
//     );
//   }
// };

module.exports.AadharVerificationSendOtp = async function (req, res, next) {
  try {
    // Log incoming request
    console.log("Received Request:", req.body);

    // Input validation
    const { aadhaar_number } = req.body;
    if (!aadhaar_number || aadhaar_number.length !== 12 || isNaN(aadhaar_number)) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: "Invalid Aadhaar number",
        })
      );
    }

    // Axios request options
    const options = {
      method: "POST",
      url: ConstantJs.send_otp_url,
      headers: {
        x_client_id: ConstantJs.x_client_id,
        x_client_secret: ConstantJs.x_client_secret,
        "Content-Type": "application/json",
      },
      data: {aadhaar_number},
    };
      console.log("options",options)
    // Make API request
    const response = await axios(options);

    // Handle successful response
    if (response && response.data) {
      // Update user Aadhaar number in database (if needed)
      // Uncomment and customize the following line if required:
      // await User.findOneAndUpdate({ _id: mongoose.Types.ObjectId(user_id) }, { adhar: aadhaar_number });

      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.successStatus,
          message: "OTP sent successfully",
          data: response.data,
        })
      );
    }

    // Handle unexpected response structure
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: "OTP not sent",
      })
    );
  } catch (error) {
    if (error.response) {
        console.error("Error Response Data:", error.response.data);
        console.error("Error Response Status:", error.response.status);
        console.error("Error Response Headers:", error.response.headers);
    } else if (error.request) {
        console.error("No response received:", error.request);
    } else {
        console.error("Error in setup:", error.message);
    }
}
};

module.exports.AadharVerificationVerifyOtp = async function (req, res, next) {
  // console.log("req.body", req.body);
  let verification = req.body.verificationData;
  const { otp, ref_id, status, user_id } = verification;

  console.log("verification", otp, ref_id, status, user_id);
  if (status !== "SUCCESS") {
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: trans.lang("message.invalid_status"),
      })
    );
  }

  try {
    const options = {
      method: "POST",
      url: ConstantJs.verify_otp_url,
      headers: {
        x_client_id: ConstantJs.x_client_id,
        x_client_secret: ConstantJs.x_client_secret,
        "Content-Type": "application/json",
      },
      data: { otp, ref_id },
    };

    const response = await axios(options);
    const userData = response.data;

    if (userData?.status === "VALID") {
      const aadharData = new AadharDetails({
        user_id,
        row_data: userData,
        created_at: moment.utc().valueOf(),
        updated_at: moment.utc().valueOf(),
      });

      await aadharData.save();

      const updatedUser = {
        name: userData.name,
        dob: userData.dob,
        yob: userData.year_of_birth,
        is_aadhar_verified: 1,
        updated_at: moment.utc().valueOf(),
      };

      const userUpdateResult = await User.findOneAndUpdate(
        { _id: mongoose.Types.ObjectId(user_id) },
        updatedUser
      );

      if (userUpdateResult) {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.successStatus,
            message: "Adhar verified sucessfully",
          })
        );
      } else {
        throw new Error("User update failed");
      }
    } else {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: "Adhar verification failed",
        })
      );
    }
  } catch (error) {
    console.error("Error in Aadhar Verification:", error.message);
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: "message.something_went_wrong",
      })
    );
  }
};
