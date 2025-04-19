const mongoose = require("mongoose");
const User = require("./schemas/User");
const Role = require("./schemas/Role");
const UserValidator = require("./validators/UserValidator");
const CommonHelper = require("../helpers/CommonHelper");
const UploadHelper = require("../helpers/UploadHelper");
const UserHelper = require("../helpers/UserHelper");
const ConstantJs = require("../helpers/Constant");
const UtilJs = require("../helpers/Util.js");
const jwt = require("jsonwebtoken");
const { default: axios } = require("axios");

module.exports.list = async function (req, res, next) {
  let page =
    req.body.page !== undefined && req.body.page !== "" ? req.body.page : 1;
  let perPage = locals.pages;
  let start = parseInt(page * perPage) - perPage;
  const searchTerm = req.body.search;
  const nameSearchRegex = new RegExp(searchTerm, "i");
  if (req.body.search) {
    s_data = {
      status: { $ne: 2 },
      $or: [{ mobile: nameSearchRegex }, { name: nameSearchRegex }],
    };
  } else {
    var s_data = {
      status: { $ne: 2 },
    };
  }
  var project = {
    _id: "$_id",
    name: "$name",
    age: "$age",
    state: "$state",
    gender: "$gender",
    mobile: "$mobile",
    avatar: "$avatar",
    is_mobile_verified: "$is_mobile_verified",
    is_verified: "$is_verified",
    is_aadhar_verified: "$is_aadhar_verified",
    total_balance: "$total_balance",
    total_earning: "$total_earning",
    bonus_wallet: "$bonus_wallet",
    status: "$status",
    razorpay_contact_id: "$razorpay_contact_id",
    razorpay_contact_data: "$razorpay_contact_data",
    created_at: "$created_at",
    updated_at: "$updated_at",
  };
  User.aggregate(
    [
      { $match: s_data },
      { $sort: { _id: -1 } },
      { $project: project },
      { $skip: Number(start) },
      //   { $limit: Number(perPage) },
    ],
    async function (err, data) {
      let total = await User.aggregate([
        { $match: s_data },
        { $project: project },
      ]);
      total = total ? total?.length : 0;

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

module.exports.delete = function (req, res, next) {
  User.updateOne(
    { _id: req.body._id },
    { status: ConstantJs.deleteStatus },
    function (err) {
      return next(UtilJs.delete(err));
    }
  );
};

module.exports.getById = function (_id, next) {
  var s_data = { _id: mongoose.Types.ObjectId(_id) };
  var project = {
    _id: "$_id",
    name: "$name",
    age: "$age",
    state: "$state",
    gender: "$gender",
    mobile: "$mobile",
    avatar: "$avatar",
    is_mobile_verified: "$is_mobile_verified",
    is_verified: "$is_verified",
    status: "$status",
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
                // if (row.image && row.image.length > 0) {
                //     row.image = row.image && row.image.length > 0 ? row.image.map((img)=> env.BASE_URL + `public/uploads/game/${img}`):[]
                // }
                resolve(row);
              });
            });
          }, Promise.resolve(null))
          .then(function (arrayOfResults) {
            return next(UtilJs.generateOutput(data[0], err));
          });
      }
    }
  );
};

module.exports.isVerified = async function (req, next) {
  const data = await User.findById({ _id: req.body._id });
  User.updateOne(
    { _id: req.body._id },
    { is_verified: data.is_verified == 1 ? 0 : 1 },
    function (err) {
      return next(UtilJs.changeStatus(err));
    }
  );
};

module.exports.generateRazorpayContactId = async function (req, next) {
  const { name, mobileNumber, user_id } = req.body;
  try {
    const razorpayHeaders = {
      "Content-Type": "application/json",
      Authorization: `Basic ${Buffer.from(
        `${process.env.RAZORPAY_KEY}:${process.env.RAZORPAY_SECRET_KEY}`
      ).toString("base64")}`,
    };

    const razorpayPayload = {
      name,
      // email: `${user_id}@example.com`, // Assuming email is required
      contact: mobileNumber,
      type: "customer",
      reference_id: `User_${user_id}`,
      notes: {
        notes_key_1: "Gamer ID",
        notes_key_2: "Gamer contact id creation ",
      },
    };

    const razorpayResponse = await axios.post(
      ConstantJs.razorpay_create_contact_url,
      razorpayPayload,
      { headers: razorpayHeaders }
    );
    console.log("razorpayResponse--->", razorpayResponse.data);
    await User.findOneAndUpdate(
      { _id: mongoose.Types.ObjectId(user_id) },
      {
        razorpay_contact_data: razorpayResponse.data,
        razorpay_contact_id: razorpayResponse.data.id,
      }
    );
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.successStatus,
        message: "Razor Pay Contact ID generated successfully",
      })
    );
  } catch (razorpayError) {
    console.error(
      "Razorpay API failed, but continuing:",
      razorpayError.message
    );
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: razorpayError.message,
      }))
 
  }
};

// module.exports.getById = function (id) {
//     return new Promise(function (resolve, reject) {
//         User.findOne().where({ _id: mongoose.Types.ObjectId(id) }).then(async function (data, err) {
//             if (!data) {
//                 resolve(data); return;
//             }
//             resolve(data);
//         });
//     });
// };
// module.exports.adminLogin = function (req, res, next) {
//     const password = req.body.password;
//     let emailId = (req.body.email).trim().toLowerCase();
//     const where = {
//         email: emailId, status: 1
//     };
//     User.findOne().where(where).then(async function (data, err) {
//         if (err) {
//             return next({ status: 0, message: trans.lang('message.something_went_wrong') })
//         }
//         if (!data) {
//             return next({ status: 0, message: trans.lang('message.auth_fail') })
//         }
//         var is_correct = CommonHelper.isPasswordCorrect(data.password, data.salt, password);
//         var token = CommonHelper.generateSalt();
//         if (is_correct) {
//             var id = (data._id);
//             var role = await Role.findOne({ _id: data.role });
//             data.role_name = role.name;
//             data.image = await UserHelper.userAvatar(data.image);
//             req.session.user = data;
//             CommonHelper.sessionrefresh(req);
//             next({ status: 1, message: "Login success", token: token });
//         } else {
//             return next({ status: 0, message: trans.lang('message.auth_fail') })
//         }
//     });
// };

// module.exports.adminUpdateProfile = async function (req, res, next) {
//     const self = this;
//     req.body.file_data = [
//         { file_name: 'image', file_path: locals.user_avatar.base_path },
//     ];
//     var respUpload = await UploadHelper.uploadMultiFile(req, res);
//     if (respUpload.error != undefined) {
//         return next({ status: 0, message: respUpload.message })
//     }
//     const _body = respUpload.body;
//     const isValid = UserValidator.adminUpdateProfile(_body);
//     if (isValid.fails()) {
//         await UploadHelper.removeMultiPathImages(respUpload.files, ['image']);
//         return next({ status: 2, message: CommonHelper.errorsValidate(isValid.errors.errors) });
//     }

//     const user_id = req.session.user._id;
//     let userData = await self.getById(user_id);
//     if (!userData) {
//         return next({ status: 0, message: trans.lang('message.user.not_found') });
//     }
//     const isEmailExists = await self.isEmailExists(req.body.email, user_id,);
//     if (isEmailExists) {
//         return next({ status: 0, message: trans.lang('message.email_already_exists') });
//     }
//     let user_data = {
//         name: _body.name,
//         email: _body.email,
//         // role: _body.role,
//     }
//     if (respUpload.files.image != undefined && respUpload.files.image[0] != undefined && respUpload.files.image[0].filename != undefined) {
//         user_data.image = respUpload.files.image[0].filename;
//     }
//     await User.updateOne({ _id: user_id }, user_data);

//     userData = await self.getById(user_id);
//     var role = await Role.findOne({ _id: userData.role });
//     userData.role_name = role.name;
//     userData.image = await UserHelper.userAvatar(userData.image);
//     req.session.user = userData;
//     CommonHelper.sessionrefresh(req);
//     return next({ status: 1, message: trans.lang('message.user.success_update_profile') });
// };

// module.exports.changePasswordUpdate = async function (req, res, next) {
//     var self = this;
//     let isValid = UserValidator.adminResetPassword(req.body);
//     if (isValid.fails()) {
//         return next({ status: 2, message: CommonHelper.errorsValidate(isValid.errors.errors) });
//     }
//     let user_id = req.session.user._id;
//     var userData = await self.getById(user_id);
//     if (!userData) {
//         return next({ status: 0, message: trans.lang('message.user.not_found'), user_id });
//     }
//     var is_correct = CommonHelper.isPasswordCorrect(userData.password, userData.salt, req.body.old_password + "");
//     if (is_correct) {
//         var password_arr = CommonHelper.hashPassword(req.body.new_password.trim());
//         await User.updateOne({ _id: user_id }, { password: password_arr.hash, salt: password_arr.salt });
//         return next({ status: 1, message: trans.lang('message.user.success_change_password') });
//     } else {
//         return next({ status: 0, message: trans.lang('message.user.invalid_password') });
//     }
// };
