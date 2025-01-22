const msg91 = require("msg91/index.js");
const { data } = require("node-env-file");
const UserValidator = require("../models/validators/UserValidator");
const CommonHelper = require("../helpers/CommonHelper");
const ConstantJs = require("../helpers/Constant.js");
const CryptoJS = require("crypto-js");
module.exports.generateNormalOutput = (body) => {
  return body;
};

module.exports.returnJson = (data) => {
  return data;
};

module.exports.changeStatus = (err) => {
  if (err) {
    return this.generateNormalOutput({
      status: ConstantJs.failStatus,
      message: trans.lang("message.something_went_wrong"),
    });
  } else {
    return this.generateNormalOutput({
      status: ConstantJs.successStatus,
      message: trans.lang("message.status_success"),
    });
  }
};

module.exports.delete = (err) => {
  if (err) {
    return this.generateNormalOutput({
      status: ConstantJs.failStatus,
      message: trans.lang("message.something_went_wrong"),
    });
  } else {
    return this.generateNormalOutput({
      status: ConstantJs.successStatus,
      message: trans.lang("message.delete_success"),
    });
  }
};

module.exports.generateOutput = (data, err, total) => {
  if (err) {
    return this.generateNormalOutput({
      status: ConstantJs.failStatus,
      message: trans.lang("message.something_went_wrong"),
    });
  } else {
    return this.returnJson({
      status: ConstantJs.successStatus,
      message: trans.lang("message.loaded_success"),
      data: data,
      totalRecords: total,
    });
  }
};

module.exports.generateKey = (mobileNumber, username, aadharNumber, userId) => {
  
  const mobileStart = mobileNumber.slice(0, 4);
  const mobileEnd = mobileNumber.slice(-4);
  const usernamePart = username.slice(0, 3);
  const aadharPart = aadharNumber.slice(0, 6);
  const userIdPart = userId.slice(0, 10);
  const fixedPart = "sharkpock";
  const key = `${mobileStart}${mobileEnd}${usernamePart}${aadharPart}${userIdPart}${fixedPart}`;

  if (key.length !== 36) {
    throw new Error("Generated key is not 36 characters long.");
  }

  return key;
};

module.exports.encryptData =  (key, data) => {
  const dataString = JSON.stringify(data);
  const encrypted =  CryptoJS.AES.encrypt(dataString, key).toString();
  return encrypted;
};

// module.exports.logIn =(data,err)=>{
//     if (err) {
//         return this.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.something_went_wrong')});
//     }
//     if (!data) {
//         return this.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.auth_fail')});

//     }
//     var is_correct = CommonHelper.isPasswordCorrect(data.password, data.salt, password);
//     var token = CommonHelper.generateSalt();
//     if (is_correct) {
//         var id = (data._id);
//         var role = Role.findOne({ _id: data.role });
//         data.role_name = role.name;
//         data.image = UserHelper.userAvatar(data.image);
//         req.session.user = data;
//         CommonHelper.sessionrefresh(req);
//         this.returnJson({status:ConstantJs.successStatus, message:"Login success",  token: token});

//     } else {
//         return this.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.auth_fail')});

//     }
// }
