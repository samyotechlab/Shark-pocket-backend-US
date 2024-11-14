const mongoose = require("mongoose");
const BankAccount = require("../schemas/BankAccount.js");
const BankAccountValidator = require("../validators/BankAccountValidator.js");
const UtilJs = require("../../helpers/Util.js");
const ConstantJs = require("../../helpers/Constant.js");
const env = process.env;

const CommonHelper = require("../../helpers/CommonHelper.js");
const UploadHelper = require("../../helpers/UploadHelper");
const userHelper = require("../../helpers/UserHelper");
const { default: axios } = require("axios");
const User = require("../schemas/User.js");
const BankAccount2 = require("../schemas/BankAccount2.js");

const x_client_id = "CF769595CSPGUSE2FDJC73D11MR0";
const x_client_secret =
  "cfsk_ma_prod_67d03cd1b7e4a63723b2540b32ed82ae_6da8d36e";
const verify_Account_url =
  "https://api.cashfree.com/verification/bank-account/sync";

module.exports.store = async function (req, res, next) {
  console.log("req.body", req.body);
  let verification = req.body.verificationData;

  const { bank_account, ifsc, name, phone, user_id } = verification;

  console.log("verification", bank_account, ifsc, name, phone, user_id);

  try {
    const options = {
      method: "POST",
      url: verify_Account_url,
      headers: {
        x_client_id,
        x_client_secret,
        "Content-Type": "application/json",
      },
      data: { bank_account, ifsc, name, phone },
    };

    const response = await axios(options);
    const userBankData = response.data;
    console.log("userBankData", userBankData);

    if (userBankData?.account_status === "VALID") {
      const bankData = new BankAccount2({
        user_id,
        row_data: userBankData,
        created_at: moment.utc().valueOf(),
        updated_at: moment.utc().valueOf(),
      });

      await bankData.save();

      const updatedUser = {
        is_account_verified: 1,
      };

      const userUpdateResult = await User.findOneAndUpdate(
        { _id: mongoose.Types.ObjectId(user_id) },
        updatedUser
      );

      if (userUpdateResult) {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.successStatus,
            message: "bank verified sucessfully",
          })
        );
      } else {
        throw new Error("bank update failed");
      }
    } else {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: "Bank verification failed",
        })
      );
    }
  } catch (error) {
    console.error("Error in Bank Verification:", error.message);
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: "message.something_went_wrong",
      })
    );
  }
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
  BankAccount.aggregate(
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
            message: trans.lang("message.something_went_wrong"),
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
    // "user_id": req.body.user_id,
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
            message: trans.lang("message.update_success"),
          })
        );
      }
      // const dd = await Game.findById(req.body._id);
      // return next(UtilJs.generateOutput(dd,err))
    }
  );
};
