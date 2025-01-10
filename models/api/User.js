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
              message: trans.lang("message.something_went_wrong"),
            })
          );
        }
        if (!data) {
          return next(
            UtilJs.generateNormalOutput({
              status: ConstantJs.failStatus,
              message: trans.lang("message.something_went_wrong"),
            })
          );
        }
      }
    );
    if (data && data !== 0 && data !== "") {
      const msg = `${otp} is your OTP to change password, Don't share to anyone, Thank You. <#> SharkPocket : L7ho4qxpKr6`
      ;
      await SmsHelper.sendSms(req.body.mobile, msg, otp);
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.successStatus,
          message: trans.lang("message.update_success"),
          data: data.otp,
        })
      );
    }
  } else {
    return next(
      UtilJs.returnJson({
        status: ConstantJs.failStatus,
        message: trans.lang("message.user.mobile_not_exists"),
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
              message: trans.lang("message.something_went_wrong"),
            })
          );
        }
        if (!data) {
          return next(
            UtilJs.generateNormalOutput({
              status: ConstantJs.failStatus,
              message: trans.lang("message.something_went_wrong"),
            })
          );
        }
        if (data) {
          return next(
            UtilJs.generateNormalOutput({
              status: ConstantJs.successStatus,
              message: trans.lang("message.user.success_change_password"),
            })
          );
        }
      }
    );
  } else {
    return next(
      UtilJs.returnJson({
        status: ConstantJs.failStatus,
        message: trans.lang("message.something_went_wrong"),
        data: [],
      })
    );
  }
};

module.exports.getById = function (id) {
  return new Promise(function (resolve, reject) {
    User.findOne()
      .where({ _id: mongoose.Types.ObjectId(id) })
      .then(async function (data, err) {
        if (!data) {
          resolve(data);
          return;
        }
        resolve(data);
      });
  });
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
  console.log(req.body)
  const isValid = UserValidator.verifyOtp(req.body);
  if (isValid.fails()) {
    return next({
      status: ConstantJs.errorStatus,
      message: CommonHelper.errorsAPIValidate(isValid.errors.errors),
      data: [],
    });
  }
  let userData = await self.getById(req.body.user_id);
  console.log("userData",userData)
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
      { is_mobile_verified: 1,
        token: token,
       },
      async function (err) {
        let userData = await self.getById(req.body.user_id);
        return next(
          UtilJs.returnJson({
            status: ConstantJs.successStatus,
            message: trans.lang("message.user.otp_verify_success"),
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
        message: trans.lang("message.something_went_wrong"),
        data: [],
      })
    );
  }
};


module.exports.verifyLogin=async function(req,res,next){
  const { userId, token } = req.body;
  const userData = await this.getById(userId);
  if (!userData || userData.token !== token) {
    return res.status(401).json({ status: 'fail', message: 'Invalid credentials' });
  }
  return next(
    UtilJs.returnJson({
      status: ConstantJs.successStatus,
      message: trans.lang("message.user.login_verify_success"),
      data: userData,
      token: token,
    })
  );
}

module.exports.signUp = async function (req, res, next) {
  console.log("req.body", req.body);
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
  console.log("otp", otp);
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
            message: trans.lang("message.something_went_wrong"),
            data: [],
          })
        );
      } else {
        const msg = `${otp} is your OTP to signup with Shark Pocket, Thank You.`;
        await SmsHelper.sendSms(req.body.mobile, msg, otp);
        return next(
          UtilJs.returnJson({
            status: ConstantJs.successStatus,
            message: trans.lang("message.loaded_success"),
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
        message: trans.lang("message.user.mobile_already_exists"),
        data: [],
      })
    );
  }
};

// module.exports.userLogin = async function (req, res, next) {
//   console.log("userlogin", req.body.mobile);
//   const where = {
//     mobile: req.body.mobile,
//   };
//   User.findOne()
//     .where(where)
//     .then(async function (data, err) {
//       console.log("data", data);
//       if (err) {
//         return next(
//           UtilJs.generateNormalOutput({
//             status: ConstantJs.failStatus,
//             message: trans.lang("message.something_went_wrong"),
//           })
//         );
//       }
//       if (!data) {
//         return next(
//           UtilJs.generateNormalOutput({
//             status: ConstantJs.failStatus,
//             message: trans.lang("message.auth_fail"),
//           })
//         );
//       }
//       if (data.is_mobile_verified == 0) {
//         console.log("data.is_mobile_verified ", data.is_mobile_verified);
//         const msg = `${data.otp} is your OTP to verified with Shark Pocket, Thank You.`;
//         const dataOTP = await SmsHelper.sendSms(req.body.mobile, msg, data.otp);
//         console.log(dataOTP, "dataOTP---");
//         return next(
//           UtilJs.returnJson({
//             status: ConstantJs.notVerified,
//             message: trans.lang("message.not_verified"),
//             otp: data.otp,
//             user_id: data._id,
//             mobile: data.mobile,
//             // data: [
//             //   {
//             //     user_id: data._id,
//             //     mobile: data.mobile,
//             //     otp: otp,
//             //   },
//             // ],
//           })
//         );
//       }
//       if (data.is_mobile_verified == 1) {
//         console.log("login", data.is_mobile_verified);
//         var otp = await CommonHelper.generateOTP();
//         const msg = `${otp} is your OTP to login with Shark Pocket, Thank You.`;
//         console.log("msg", msg);
//         await SmsHelper.sendSms(data.mobile, msg, otp);
//         await User.updateOne({ _id: data._id }, { $set: { otp: otp } });
//         return next(
//           UtilJs.returnJson({
//             status: ConstantJs.notVerified,
//             message: "OTP sent successfully",
//             otp: data.otp,
//             user_id: data._id,
//             mobile: data.mobile,
//           })
//         );
//       }
//     });
// };

 module.exports.loginByPhoneNumber = async function (req, res, next) {
  console.log("req.body",req.body)
    const isExistsUser = await this.getByMobile(req.body.phoneNumber);
    console.log("isExistsUser", isExistsUser);

    if (!isExistsUser) {
        var otp = await CommonHelper.generateOTP()
        const mobile = (String(req.body.phoneNumber))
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
        userObjData.save(async function (error, respData) {
            if (error) {
                return next(UtilJs.returnJson({ status: ConstantJs.failStatus, message: trans.lang('message.something_went_wrong'), data: [] }))

            } else {    
                const msg = `${otp} is your OTP to login with Shark Pocket, Thank You. <#> SharkPocket : L7ho4qxpKr6`;
                await SmsHelper.sendSms(req.body.phoneNumber, msg, otp);
                return next(UtilJs.returnJson({ status: ConstantJs.successStatus, message: trans.lang('message.loaded_success'), data: { user_id: respData._id, mobile: respData.mobile, otp: respData.otp } }))
            }
        });
    } else {
      var otp = await CommonHelper.generateOTP();
      const msg = `${otp} is your OTP to login with Shark Pocket, Thank You.<#> SharkPocket : L7ho4qxpKr6`;
      await SmsHelper.sendSms(req.body.phoneNumber, msg, otp);
      await User.updateOne({ _id: isExistsUser._id }, { $set: { otp: otp } });
      return next(UtilJs.returnJson({ status: ConstantJs.successStatus, message: trans.lang('message.loaded_success'), data: { user_id: isExistsUser._id, mobile: isExistsUser.mobile, otp: otp } }));
    }
};

module.exports.profileUpdate = async function (req, res, next) {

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
    console.log("req.body",_body)
    // Validate the input data
    const isValid = UserValidator.userUpdateProfile(_body);
    if (isValid.fails()) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: CommonHelper.errorsValidate(isValid.errors.errors),
        })
      );
    }

    // Prepare user data for update
    const user_data = {
      user_id: _body.user_id,
      updated_at: moment.utc().valueOf(),
      name: _body.name || "",
      contact_number: _body.contact_number || "",
      state: _body.state || "",
      email : _body.email
    };

    // Handle avatar upload
    if (
      respUpload.files &&
      respUpload.files.avatar &&
      respUpload.files.avatar[0]?.filename
    ) {
      user_data.avatar = respUpload.files.avatar[0].filename;
    }

    // Update user data in the database
    await User.updateOne({ _id: _body.user_id }, user_data);

    // Retrieve updated user data
    const userData = await this.getById(_body.user_id);
    const avatar = await UserHelper.userAvatar(userData.avatar);

    CommonHelper.sessionrefresh(req);
    return next({
      status: 1,
      message: trans.lang("message.user.success_update_profile"),
      data: {
        ...userData.toObject(),
        avatar,
      },
    });
  } catch (error) {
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
      message: trans.lang("message.user.not_found"),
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
      message: trans.lang("message.user.success_change_password"),
    });
  } else {
    return next({
      status: 0,
      message: trans.lang("message.something_went_wrong"),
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
            message: trans.lang("message.something_went_wrong"),
          })
        );
      }
      if (!data) {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: trans.lang("message.something_went_wrong"),
          })
        );
      }
      const dd = await User.findById(req.body._id);
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.successStatus,
          message: trans.lang("message.loaded_success"),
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
    is_verified: "$is_verified",
    total_balance: "$total_balance",
    total_earning: "$total_earning",
    bonus_wallet:"$bonus_wallet",
    wallet: "$wallet",
    status: "$status",
    avatar: "$avatar",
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
                if (row.avatar && row.avatar.length > 0) {
                  row.avatar = await UserHelper.userAvatar(row.avatar[0]);
                }
                row.created_at = moment(row.created_at).format("DD-MM-YYYY");
                row.updated_at = moment(row.updated_at).format("DD-MM-YYYY");
                row.score = 3980;
                resolve(row);
              });
            });
          }, Promise.resolve(null))
          .then(function (arrayOfResults) {
            return next(UtilJs.generateOutput(data[0], err));
          });
      } else {
        console.log("hellooooooo ===== ")
        return next({
          status: 0,
          message: trans.lang("message.something_went_wrong"),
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
    console.log("req.body",req.body.file_data)
    const respUpload = await UploadHelper.uploadMultiFile(req, res);

    console.log("respUpload",respUpload.body)

    if (respUpload.error) {
      return next({ status: 0, message: "Something went wrong" });
    }

    const _body = respUpload.body;
    console.log("req.body=======>",_body)
    // Validate the input data
    const isValid = UserValidator.userUpdateProfile(_body);
    if (isValid.fails()) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: CommonHelper.errorsValidate(isValid.errors.errors),
        })
      );
    }

    // Prepare user data for update
    const user_data = {
      user_id: _body.user_id,
      updated_at: moment.utc().valueOf(),
    };

    // // Handle avatar upload
    if (
      respUpload.files &&
      respUpload.files.avatar &&
      respUpload.files.avatar[0]?.filename
    ) {
      user_data.avatar = respUpload.files.avatar[0].filename;
    }

    // // Update user data in the database
    await User.updateOne({ _id: _body.user_id }, user_data);

    // // Retrieve updated user data
    const userData = await this.getById(_body.user_id);
    const avatar = await UserHelper.userAvatar(userData.avatar);

    return next({
      status: 1,
      message: trans.lang("message.user.success_update_profile"),
      data: {
        ...userData.toObject(),
        avatar,
      },
    });
  } catch (error) {
    return next({ status: 0, message: error.message });
  }
};

