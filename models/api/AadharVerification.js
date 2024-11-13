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

const x_client_id = "CF769595CSPGUSE2FDJC73D11MR0";
const x_client_secret =
  "cfsk_ma_prod_67d03cd1b7e4a63723b2540b32ed82ae_6da8d36e";
const send_otp_url =
  "https://api.cashfree.com/verification/offline-aadhaar/otp";
const verify_otp_url =
  "https://api.cashfree.com/verification/offline-aadhaar/verify";

module.exports.AadharVerificationSendOtp = async function (req, res, next) {
  console.log("hello", req.body);
  //   const aadhaar_number = req.body.aadhaar_number;
  //   const options = {
  //     method: "POST",
  //     url: send_otp_url,
  //     headers: {
  //       x_client_id: x_client_id,
  //       x_client_secret: x_client_secret,
  //       "Content-Type": "application/json",
  //     },
  //     data: { aadhaar_number },
  //   };
  //   const response = await axios(options);
  //   if (response) {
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
};

// module.exports.AadharVerificationVerifyOtp = async function (req, res, next) {
//   const otp = req.body.otp;
//   const ref_id = req.body.ref_id;
//   const status = req.body.status;
//   const user_id = req.body.user_id;
//   if (status === "SUCCESS") {
//     const options = {
//       method: "POST",
//       url: verify_otp_url,
//       headers: {
//         x_client_id: x_client_id,
//         x_client_secret: x_client_secret,
//         "Content-Type": "application/json",
//       },
//       data: { otp, ref_id },
//     };
//     const response = await axios(options);
//     console.log("response", response.data);
//     const userData = response.data;

//     if (userData && userData.status === "VALID") {
//       const userAdharData = await new AadharDetails({
//         user_id: req.body.user_id,
//         row_data: userData,
//         created_at: moment.utc().valueOf(),
//         updated_at: moment.utc().valueOf(),
//       });
//       userAdharData.save(function (error, data) {
//         if (error) {
//           console.log("error in save adhar data", err);
//         } else {
//           console.log("adhar data saved successfully");
//         }
//       });

//       const user = {
//         name: userData.name,
//         dob: userData.dob,
//         yob: userData.year_of_birth,
//         is_aadhar_verified: 1,
//         updated_at: moment.utc().valueOf(),
//       };
//       const updateUser = await User.findOneAndUpdate(
//         { _id: mongoose.Types.ObjectId(user_id) },
//         user,
//         async function (err, data) {
//           if (err) {
//             return next(
//               UtilJs.generateNormalOutput({
//                 status: ConstantJs.failStatus,
//                 message: trans.lang("message.something_went_wrong"),
//               })
//             );
//           }
//           if (!data) {
//             return next(
//               UtilJs.generateNormalOutput({
//                 status: ConstantJs.failStatus,
//                 message: trans.lang("message.something_went_wrong"),
//               })
//             );
//           }
//           if (data) {
//             return next(
//               UtilJs.generateNormalOutput({
//                 status: ConstantJs.successStatus,
//                 message: trans.lang("message.update_success"),
//               })
//             );
//           }
//         }
//       );
//     } else {
//       console.log("otp not send");
//     }
//   } else {
//   }
// };

module.exports.AadharVerificationVerifyOtp = async function (req, res, next) {
  const { otp, ref_id, status, user_id } = req.body;
  console.log("otp, ref_id, status, user_id", otp, ref_id, status, user_id);
  //   if (status !== "SUCCESS") {
  //     return next(
  //       UtilJs.generateNormalOutput({
  //         status: ConstantJs.failStatus,
  //         message: trans.lang("message.invalid_status"),
  //       })
  //     );
  //   }

  //   try {
  //     const options = {
  //       method: "POST",
  //       url: verify_otp_url,
  //       headers: {
  //         x_client_id,
  //         x_client_secret,
  //         "Content-Type": "application/json",
  //       },
  //       data: { otp, ref_id },
  //     };

  //     const response = await axios(options);
  //     const userData = response.data;

  //     if (userData?.status === "VALID") {
  //       const aadharData = new AadharDetails({
  //         user_id,
  //         row_data: userData,
  //         created_at: moment.utc().valueOf(),
  //         updated_at: moment.utc().valueOf(),
  //       });

  //       await aadharData.save();

  //       const updatedUser = {
  //         name: userData.name,
  //         dob: userData.dob,
  //         yob: userData.year_of_birth,
  //         is_aadhar_verified: 1,
  //         updated_at: moment.utc().valueOf(),
  //       };

  //       const userUpdateResult = await User.findOneAndUpdate(
  //         { _id: mongoose.Types.ObjectId(user_id) },
  //         updatedUser
  //       );

  //       if (userUpdateResult) {
  //         return next(
  //           UtilJs.generateNormalOutput({
  //             status: ConstantJs.successStatus,
  //             message: "Adhar verified sucessfully",
  //           })
  //         );
  //       } else {
  //         throw new Error("User update failed");
  //       }
  //     } else {
  //       return next(
  //         UtilJs.generateNormalOutput({
  //           status: ConstantJs.failStatus,
  //           message: "Adhar verification failed",
  //         })
  //       );
  //     }
  //   } catch (error) {
  //     console.error("Error in Aadhar Verification:", error.message);
  //     return next(
  //       UtilJs.generateNormalOutput({
  //         status: ConstantJs.failStatus,
  //         message: "message.something_went_wrong",
  //       })
  //     );
  //   }
};
