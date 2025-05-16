const mongoose = require("mongoose");
const BankAccount = require("./schemas/BankAccount.js");
const BankAccountValidator = require("./validators/BankAccountValidator.js");
const CommonHelper = require("../helpers/CommonHelper");
const UploadHelper = require("../helpers/UploadHelper");
const UtilJs = require("../helpers/Util.js");
const ConstantJs = require("../helpers/Constant.js");
const userHelper = require("../helpers/UserHelper");
const env = process.env;
const moment = require("moment");
const BankAccount2 = require("./schemas/BankAccount2.js");

module.exports.getAllById = async function (user_id) {
  return new Promise(function (resolve, reject) {
    BankAccount.findOne()
      .where({ user_id: mongoose.Types.ObjectId(user_id) })
      .then(async function (data, err) {
        if (!data) {
          resolve(data);
          return;
        }
        resolve(data);
      });
  });
};

module.exports.store = async function (req, res, next) {
  // const isValid = BankAccountValidator.store(req.body);
  // if (!isValid.fails()) {
  //   return next(
  //     UtilJs.generateNormalOutput({
  //       status: ConstantJs.failStatus,
  //       message: CommonHelper.errorsValidate(isValid.errors.errors),
  //     })
  //   );
  // }
  const bankAccountData = new BankAccount({
    user_id: req.body.user_id,
    bank_name: req.body.bank_name,
    account_no: req.body.account_no,
    ifsc_code: req.body.ifsc_code,
    status: ConstantJs.activeStatus,
    created_at: moment.utc().valueOf(),
    updated_at: moment.utc().valueOf(),
  });
  bankAccountData.save(function (error, data) {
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
          message: "Bank Account Created Successfully",
        })
      );
    }
  });
};

module.exports.getById = function (req, res, next) {
  var s_data = { user_id: mongoose.Types.ObjectId(req.body.user_id) };
  var project = {
    _id: "$_id",
    user_id: "$user_id",
    bank_name: "$bank_name",
    account_no: "$account_no",
    ifsc_code: "$ifsc_code",
    status: "$status",
    created_at: "$created_at",
    updated_at: "$updated_at",
  };
  BankAccount2.aggregate(
    [{ $match: s_data }, { $project: project }],
    async function (err, data) {
      if (data && data.length > 0) {
        await data
          .reduce(function (promiesRes, row, index) {
            return promiesRes.then(function (data_d) {
              return new Promise(async function (resolve, reject) {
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
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: "Something Went Wrong",
          })
        );
      }
    }
  );
};

module.exports.update = async function (req, res, next) {
  const isValid = BankAccountValidator.update(req.body);
  if (isValid.fails()) {
    return next({
      status: 2,
      message: CommonHelper.errorsValidate(isValid.errors.errors),
    });
  }
  const bankAccountData = {
    user_id: req.body.user_id,
    bank_name: req.body.bank_name,
    account_no: req.body.account_no,
    ifsc_code: req.body.ifsc_code,
    status: ConstantJs.successStatus,
    updated_at: moment.utc().valueOf(),
  };
  BankAccount.findOneAndUpdate(
    { _id: mongoose.Types.ObjectId(req.body._id) },
    bankAccountData,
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
            message: "Bank Account Updated Successfully",
          })
        );
      }
    }
  );
};
