const mongoose = require("mongoose");
const User = require("../schemas/User");
// const Otp = require('../schemas/Otp');
const UserValidator = require("./validators/UserValidator");
const CommonHelper = require("../../helpers/CommonHelper");
const UploadHelper = require("../../helpers/UploadHelper");
const UserHelper = require("../../helpers/UserHelper");
const SmsHelper = require("../../helpers/SmsHelper");
const ConstantJs = require("../../helpers/Constant");
const UtilJs = require("../../helpers/Util");
const jwt = require("jsonwebtoken");
const { log } = require("node-env-file");
const { pipeline } = require("nodemailer/lib/xoauth2");
const moment = require("moment");
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner')
const { s3Bucket } = require("../../helpers/S3Bucket.js");
const { GetObjectCommand, PutObjectCommand } = require("@aws-sdk/client-s3");
const s3 = s3Bucket();
const bucketName = process.env.BUCKET_NAME

module.exports.isMobileExists = function (mobile, _id = false) {
  return new Promise(function (resolve, reject) {
    var where = { mobile: mobile };
    if (_id) {
      where._id = { $ne: _id };
    }
    User.findOne()
      .where(where)
      .then(function (data, err) {
        if (data) resolve(true);
        resolve(false);
      });
  });
};

module.exports.sendOtp = async function (req, res, next) {
  const self = this;
  const isValid = UserValidator.sendOtp(req.body);
  if (isValid.fails()) {
    return next({
      status: ConstantJs.errorStatus,
      message: CommonHelper.errorsAPIValidate(isValid.errors.errors),
      data: [],
    });
  }
  const mobile = req.body.mobile;

  const isExistsUser = await self.isMobileExists(mobile);
  if (isExistsUser) {
    var otp = await CommonHelper.generateOTP();
    const userObjData = {
      otp: otp,
    };
    const data = await User.findOneAndUpdate(
      { mobile: mobile },
      userObjData,
      function (err, data) {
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
      }
    );
    if (data && data !== 0 && data !== "") {
      const msg = `${otp} is your OTP to change password, Don't share to anyone, Thank You. <#> SharkPocket : L7ho4qxpKr6`;
      await SmsHelper.sendSms(req.body.mobile, msg, otp);
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.successStatus,
          message: "Data Updated Successfully",
          data: data.otp,
        })
      );
    }
  } else {
    return next(
      UtilJs.returnJson({
        status: ConstantJs.failStatus,
        message: "User Mobile Number Not Found",
        data: [],
      })
    );
  }
};

module.exports.verifyPasswordOtp = async function (req, res, next) {
  const self = this;
  const isValid = UserValidator.verifyPasswordOtp(req.body);
  if (isValid.fails()) {
    return next({
      status: ConstantJs.errorStatus,
      message: CommonHelper.errorsAPIValidate(isValid.errors.errors),
      data: [],
    });
  }
  let userData = await self.getByMobile(req.body.mobile);
  var salt_pass = CommonHelper.hashPassword(req.body.password);

  if (userData.otp == req.body.otp) {
    const passwordData = {
      password: salt_pass.hash,
      salt: salt_pass.salt,
    };
    User.updateOne(
      { _id: mongoose.Types.ObjectId(userData._id) },
      passwordData,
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
      }
    );
  } else {
    return next(
      UtilJs.returnJson({
        status: ConstantJs.failStatus,
        message: "Something Went Wrong",
        data: [],
      })
    );
  }
};

// module.exports.getById = function (id) {
//   return new Promise(function (resolve, reject) {
//     User.findOne()
//       .where({ _id: mongoose.Types.ObjectId(id) })
//       .then(async function (data, err) {
//         console.log("data", data);
//         if (data?.user_image) {
//           const imageName = data?.user_image;
//           const getObjectParams = {
//             Bucket: bucketName,
//             Key: `aadhar_card/${imageName}`,
//           };
//           const command = new GetObjectCommand(getObjectParams);
//           row.userImage = await getSignedUrl(s3, command, { expiresIn: 3600 });
//           resolve(row);
//         }
//         resolve(data);
//         return;
//       });
//   });
// };

module.exports.getById = async function (id) {
  try {
    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new Error('Invalid user ID');
    }

    // Find user by ID
    const user = await User.findOne({ _id: new mongoose.Types.ObjectId(id) });
    
    // Handle case where user is not found
    if (!user) {
      throw new Error('User not found');
    }

    // Initialize user data to return
    const userData = user.toObject();

    // If user has an image, generate a signed URL
    if (userData.user_image) {
      const getObjectParams = {
        Bucket: bucketName, // Ensure bucketName is defined
        Key: `aadhar_card/${userData.user_image}`,
      };
      const command = new GetObjectCommand(getObjectParams);
      userData.userImage = await getSignedUrl(s3, command, { expiresIn: 3600 });
    }

    return userData;
  } catch (error) {
    console.error('Error in getById:', error);
    throw error
  }
};

module.exports.getByMobile = function (mobile_number) {
  return new Promise(function (resolve, reject) {
    User.findOne()
      .where({ mobile: mobile_number })
      .then(async function (data, err) {
        resolve(data);
        return;
      });
  });
};

module.exports.checkOtpMobile = function (mobile_number, otp) {
  return new Promise(function (resolve, reject) {
    User.findOne()
      .where({ mobile_number, otp })
      .then(async function (data, err) {
        resolve(data);
        return;
      });
  });
};

module.exports.verifyOtp = async function (req, res, next) {
  const self = this;
  const isValid = UserValidator.verifyOtp(req.body);
  if (isValid.fails()) {
    return next({
      status: ConstantJs.errorStatus,
      message: CommonHelper.errorsAPIValidate(isValid.errors.errors),
      data: [],
    });
  }
  let userData = await self.getById(req.body.user_id);
  var token = jwt.sign(
    {
      user_id: req.body.user_id,
    },
    "secret",
    { expiresIn: "30d" }
  );
  if (userData.otp == req.body.otp) {
    User.updateOne(
      { _id: req.body.user_id },
      {
        is_mobile_verified: 1,
        token: token,
      },
      async function (err) {
        let userData = await self.getById(req.body.user_id);
        return next(
          UtilJs.returnJson({
            status: ConstantJs.successStatus,
            message: "Otp Verified Successfully",
            data: userData,
            token: token,
          })
        );
      }
    );
  } else {
    return next(
      UtilJs.returnJson({
        status: ConstantJs.failStatus,
        message: "Something Went Wrong",
        data: [],
      })
    );
  }
};

module.exports.verifyLogin = async function (req, res, next) {
  const { userId, token } = req.body;
  const userData = await this.getById(userId);
  if (!userData || userData.token !== token) {
    return res
      .status(401)
      .json({ status: "fail", message: "Invalid credentials" });
  }
  //  const key=UtilJs.generateKey(userData.mobile,userData.name,String(userData.aadhaar),String(userData._id))
  const key = process.env.API_SECRET_KEY;
  const encryptData = UtilJs.encryptData(key, userData);

  return next(
    UtilJs.returnJson({
      status: ConstantJs.successStatus,
      message: "User login verify Successfully",
      data: encryptData,
      token: token,
    })
  );
};

module.exports.signUp = async function (req, res, next) {
  const self = this;
  const isValid = UserValidator.signUp(req.body);
  if (isValid.fails()) {
    return next({
      status: ConstantJs.errorStatus,
      message: CommonHelper.errorsAPIValidate(isValid.errors.errors),
      data: [],
    });
  }
  const mobile = String(req.body.mobile);
  const isExistsUser = await self.isMobileExists(mobile);
  // var salt_pass = CommonHelper.hashPassword(req.body.password);
  var otp = await CommonHelper.generateOTP();
  if (!isExistsUser) {
    const userObjData = new User({
      name: req.body.name,
      state: req.body.state,
      gender: req.body.gender,
      mobile: String(req.body.mobile),
      // password: salt_pass.hash,
      // salt: salt_pass.salt,
      otp: otp,
      avatar: "",
      created_at: moment.utc().valueOf(),
      updated_at: moment.utc().valueOf(),
      status: ConstantJs.successStatus,
      pin: ConstantJs.failStatus,
      is_mobile_verified: ConstantJs.failStatus,
      is_verified: ConstantJs.failStatus,
      total_balance: ConstantJs.failStatus,
      total_earning: ConstantJs.failStatus,
      wallet: ConstantJs.failStatus,
    });
    userObjData.save(async function (error, respData) {
      if (error) {
        return next(
          UtilJs.returnJson({
            status: ConstantJs.failStatus,
            message: "Something Went Wrong",
            data: [],
          })
        );
      } else {
        const msg = `${otp} is your OTP to signup with Shark Pocket, Thank You.`;
        await SmsHelper.sendSms(req.body.mobile, msg, otp);
        return next(
          UtilJs.returnJson({
            status: ConstantJs.successStatus,
            message: "Data Loaded Successfully",
            data: [
              {
                user_id: respData._id,
                mobile: respData.mobile,
                otp: respData.otp,
              },
            ],
          })
        );
      }
    });
  } else {
    return next(
      UtilJs.returnJson({
        status: ConstantJs.failStatus,
        message: "User Mobile Number Already Exists",
        data: [],
      })
    );
  }
};

// module.exports.loginByPhoneNumber = async function (req, res, next) {
//   const isValid = UserValidator.login(req.body);
//   if (isValid.fails()) {
//     return next({
//       status: ConstantJs.errorStatus,
//       message: CommonHelper.errorsAPIValidate(isValid.errors.errors),
//       data: [],
//     });
//   }

//   const isExistsUser = await this.getByMobile(req.body.phoneNumber);
//   const hash = req.body.mobilHash;
//   if (!isExistsUser) {
//     var otp = await CommonHelper.generateOTP();
//     const mobile = String(req.body.phoneNumber);
//     const userObjData = new User({
//       mobile: mobile,
//       otp: otp,
//       created_at: moment.utc().valueOf(),
//       updated_at: moment.utc().valueOf(),
//       status: ConstantJs.successStatus,
//       pin: ConstantJs.failStatus,
//       is_mobile_verified: ConstantJs.failStatus,
//       is_verified: ConstantJs.failStatus,
//       total_balance: ConstantJs.failStatus,
//       total_earning: ConstantJs.failStatus,
//       wallet: ConstantJs.failStatus,
//     });
//     await userObjData.save(async function (error, respData) {
//       if (error) {
//         return next(
//           UtilJs.returnJson({
//             status: ConstantJs.failStatus,
//             message: "Something Went Wrong",
//             data: [],
//           })
//         );
//       } else {
//         await SmsHelper.sendSms(req.body.phoneNumber, otp, hash);
//         return next(
//           UtilJs.returnJson({
//             status: ConstantJs.successStatus,
//             message: "Data Loaded Successfully",
//             data: {
//               user_id: respData._id,
//               mobile: respData.mobile,
//               otp: respData.otp,
//             },
//           })
//         );
//       }
//     });
//   } else {
//     // var otp = await CommonHelper.generateOTP();
//     var otp = 1234
//     console.log("otp", otp);
//     // await SmsHelper.sendSms(req.body.phoneNumber, otp, hash);
//     await User.updateOne({ _id: isExistsUser._id }, { $set: { otp: otp } });
//     return next(
//       UtilJs.returnJson({
//         status: ConstantJs.successStatus,
//         message: "Data Loaded Successfully",
//         data: {
//           user_id: isExistsUser._id,
//           mobile: isExistsUser.mobile,
//           otp: otp,
//         },
//       })
//     );
//   }
// };


module.exports.loginByPhoneNumber = async function (req, res, next) {
  const isValid = UserValidator.login(req.body);
  if (isValid.fails()) {
    return next({
      status: ConstantJs.errorStatus,
      message: CommonHelper.errorsAPIValidate(isValid.errors.errors),
      data: [],
    });
  }

  const isExistsUser = await this.getByMobile(req.body.phoneNumber);
  const hash = req.body.mobilHash;
  
  // Define OTP based on phone number
  const specificNumber = '90048758585';
  const otp = req.body.phoneNumber === specificNumber ? 1234 : await CommonHelper.generateOTP();

  if (!isExistsUser) {
    const mobile = String(req.body.phoneNumber);
    const userObjData = new User({
      mobile: mobile,
      otp: otp,
      created_at: moment.utc().valueOf(),
      updated_at: moment.utc().valueOf(),
      status: ConstantJs.successStatus,
      pin: ConstantJs.failStatus,
      is_mobile_verified: ConstantJs.failStatus,
      is_verified: ConstantJs.failStatus,
      total_balance: ConstantJs.failStatus,
      total_earning: ConstantJs.failStatus,
      wallet: ConstantJs.failStatus,
    });
    await userObjData.save(async function (error, respData) {
      if (error) {
        return next(
          UtilJs.returnJson({
            status: ConstantJs.failStatus,
            message: "Something Went Wrong",
            data: [],
          })
        );
      } else {
        await SmsHelper.sendSms(req.body.phoneNumber, otp, hash);
        return next(
          UtilJs.returnJson({
            status: ConstantJs.successStatus,
            message: "Data Loaded Successfully",
            data: {
              user_id: respData._id,
              mobile: respData.mobile,
              otp: otp,
            },
          })
        );
      }
    });
  } else {
    console.log("otp", otp);
    await User.updateOne({ _id: isExistsUser._id }, { $set: { otp: otp } });
    await SmsHelper.sendSms(req.body.phoneNumber, otp, hash);
    return next(
      UtilJs.returnJson({
        status: ConstantJs.successStatus,
        message: "Data Loaded Successfully",
        data: {
          user_id: isExistsUser._id,
          mobile: isExistsUser.mobile,
          otp: otp,
        },
      })
    );
  }
};



module.exports.loginByPhoneNumberWithoutOtp = async function (req, res, next) {
  const isValid = UserValidator.login(req.body);
  console.log("isValid", isValid.fails())
  if (isValid.fails()) {
    return next({
      status: ConstantJs.errorStatus,
      message: CommonHelper.errorsAPIValidate(isValid.errors.errors),
      data: [],
    });
  }
  const isExistsUser = await this.getByMobile(req.body.phoneNumber);
  console.log("isExistsUser", isExistsUser)
  // const hash = req.body.mobilHash;
  if (!isExistsUser) {
    var otp = await CommonHelper.generateOTP();
    const mobile = String(req.body.phoneNumber);
    const userObjData = new User({
      mobile: mobile,
      otp: otp,
      created_at: moment.utc().valueOf(),
      updated_at: moment.utc().valueOf(),
      status: ConstantJs.successStatus,
      pin: ConstantJs.failStatus,
      is_mobile_verified: ConstantJs.failStatus,
      is_verified: ConstantJs.failStatus,
      total_balance: ConstantJs.failStatus,
      total_earning: ConstantJs.failStatus,
      wallet: ConstantJs.failStatus,
    });
    await userObjData.save(async function (error, respData) {
      console.log("respData", respData)
      if (error) {
        return next(
          UtilJs.returnJson({
            status: ConstantJs.failStatus,
            message: "Something Went Wrong",
            data: [],
          })
        );
      } else {
        // await SmsHelper.sendSms(req.body.phoneNumber, otp, hash);
        return next(
          UtilJs.returnJson({
            status: ConstantJs.successStatus,
            message: "Data Loaded Successfully",
            data: {
              user_id: respData._id,
              mobile: respData.mobile,
            },
          })
        );
      }
    });
  } else {
    // var otp = await CommonHelper.generateOTP();
    // await SmsHelper.sendSms(req.body.phoneNumber, otp, hash);
    return next(
      UtilJs.returnJson({
        status: ConstantJs.successStatus,
        message: "Data Loaded Successfully",
        data: {
          user_id: isExistsUser._id,
          mobile: isExistsUser.mobile,
          // otp: otp,
        },
      })
    );
  }
};

module.exports.profileUpdate = async function (req, res, next) {
  const { userData } = req.body;
  try {
    const user_data = {
      user_id: userData.user_id,
      mobile: userData.mobile || "",
      email: userData.email || "",
      updated_at: moment.utc().valueOf(),
    };

    await User.updateOne({ _id: userData.user_id }, user_data);

    const userUpdateData = await this.getById(userData.user_id);
    return next({
      status: 1,
      message: "Profile Updated Successfully",
      data: userUpdateData,
    });
  } catch (error) {
    console.error("Error in profileUpdate:", error);
    return next({ status: 0, message: error.message });
  }
};

module.exports.changePasswordUpdate = async function (req, res, next) {
  var self = this;
  let isValid = UserValidator.userResetPin(req.body);
  if (isValid.fails()) {
    return next({
      status: 2,
      message: CommonHelper.errorsValidate(isValid.errors.errors),
    });
  }
  const user_id = req.tokendata.user_id;
  let userData = await self.getById(user_id);
  if (!userData) {
    return next({
      status: 0,
      message: "User Not Found",
      user_id,
    });
  }
  var is_correct = CommonHelper.isPasswordCorrect(
    userData.pin,
    userData.salt,
    req.body.old_pin + ""
  );
  if (is_correct) {
    var password_arr = CommonHelper.hashPassword(req.body.new_pin.trim());
    await User.updateOne(
      { _id: user_id },
      { pin: password_arr.hash, salt: password_arr.salt }
    );

    return next({
      status: 1,
      message: "Password Changed Successfully",
    });
  } else {
    return next({
      status: 0,
      message: "Something Went Wrong",
    });
  }
};

module.exports.generatePin = async function (req, res, next) {
  const isValid = UserValidator.generatePin(req.body);
  if (isValid.fails()) {
    return next({
      status: 2,
      message: CommonHelper.errorsValidate(isValid.errors.errors),
    });
  }
  const subscriptionData = {
    pin: req.body.pin,
  };

  User.findOneAndUpdate(
    { _id: mongoose.Types.ObjectId(req.body._id) },
    subscriptionData,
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
      const dd = await User.findById(req.body._id);
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.successStatus,
          message: "Data Loaded Successfully",
        })
      );
    }
  );
};

module.exports.getDetails = function (req, res, next) {
  var s_data = { _id: mongoose.Types.ObjectId(req.body.user_id) };
  var project = {
    _id: "$_id",
    name: "$name",
    age: "$age",
    state: "$state",
    gender: "$gender",
    mobile: "$mobile",
    is_mobile_verified: "$is_mobile_verified",
    is_aadhar_verified: "$is_aadhar_verified",
    is_pan_verified: "$is_pan_verified",
    is_account_verified: "$is_account_verified",
    is_valid_state: "$is_valid_state",
    is_verified: "$is_verified",
    total_balance: "$total_balance",
    total_earning: "$total_earning",
    bonus_wallet: "$bonus_wallet",
    userName: "$userName",
    wallet: "$wallet",
    status: "$status",
    avatar: "$avatar",
    aadhaar: "$aadhaar",
    user_image: "$user_image",
    razorpay_contact_id: "$razorpay_contact_id",
    created_at: "$created_at",
    created_by: "$created_by",
    updated_at: "$updated_at",
  };
  User.aggregate(
    [{ $match: s_data }, { $project: project }],
    async function (err, data) {
      if (data && data.length > 0) {
        await data
          .reduce(function (promiesRes, row, index) {
            return promiesRes.then(function (data_d) {
              return new Promise(async function (resolve, reject) {
                if (row.user_image) {
                  const imageName = row.user_image;
                  const getObjectParams = {
                    Bucket: bucketName,
                    Key: `aadhar_card/${imageName}`,
                  };
                  const command = new GetObjectCommand(getObjectParams);
                  row.userImage = await getSignedUrl(s3, command, { expiresIn: 3600 });
                } else {
                  row.userImage = "";
                }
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
        return next({
          status: 0,
          message: "Something Went Wrong",
        });
      }
    }
  );
};

module.exports.imageUpdate = async function (req, res, next) {
  try {
    req.body.file_data = [
      {
        file_name: "avatar",
        file_path: locals.user_avatar.base_path,
        max_file: 1,
      },
    ];
    const respUpload = await UploadHelper.uploadMultiFile(req, res);
    if (respUpload.error) {
      return next({ status: 0, message: "Something went wrong" });
    }

    const _body = respUpload.body;

    console.log("respUpload", respUpload.files);

    const params = {
      Bucket: bucketName,
      Key: `aadhar_card/${respUpload.files.avatar[0].originalname}`,
      Body: respUpload.files.avatar[0].buffer,
      ContentType: respUpload.files.avatar[0].mimetype,

    }
    const command = new PutObjectCommand(params)
    await s3.send(command)


      const userUpdateData =  await User.updateOne(
         { _id: mongoose.Types.ObjectId(_body.user_id) },
         { $set: { user_image: respUpload.files.avatar[0].originalname } },
         { upsert: true },
       );

    const userData = await this.getById(_body.user_id);
    console.log("userData", userData)

    return next({
      status: 1,
      message: "Profile Updated Successfully",
      data: userData,
    });
  } catch (error) {
    console.error("Error in imageUpdate:", error);
    return next({ status: 0, message: error.message });
  }
};
