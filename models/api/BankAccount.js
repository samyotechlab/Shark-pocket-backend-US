const mongoose = require("mongoose");
const BankAccountValidator = require("../validators/BankAccountValidator.js");
const UtilJs = require("../../helpers/Util.js");
const ConstantJs = require("../../helpers/Constant.js");
const CommonHelper = require("../../helpers/CommonHelper.js");
const { default: axios } = require("axios");
const User = require("../schemas/User.js");
const BankAccount2 = require("../schemas/BankAccount2.js");
const DeletedBankAccount = require("../schemas/DeletedBankAccount.js");
const PanDetails = require("../schemas/PanDetails.js");

function normalizeName(name) {
  return name.replace(/^(mr|mrs|ms|dr|prof)\.? /i, "").trim();
}

// module.exports.store = async function (req, res, next) {
//   let verification = req.body.verificationData;
//   const { bank_account, ifsc, name, user_id } = verification;

//   console.log("verification", bank_account, ifsc, name, user_id);

//   try {
//     const existingBankAccount = await BankAccount2.findOne({
//       account_no: bank_account,
//     });
//     console.log("existingBankAccount", existingBankAccount);
//     if (existingBankAccount) {
//       return next(
//         UtilJs.generateNormalOutput({
//           status: ConstantJs.failStatus,
//           message: "Bank account already exists",
//         })
//       );
//     }

//     const panDetails = await PanDetails.findOne({ user_id: mongoose.Types.ObjectId(user_id) });
//     if (!panDetails) {
//       return next(
//         UtilJs.generateNormalOutput({
//           status: ConstantJs.failStatus,
//           message: "PAN details not found",
//         })
//       );
//     }

//     const options = {
//       method: "POST",
//       url: ConstantJs.verify_Account_url,
//       headers: {
//         "x-client-id": ConstantJs.x_client_id,
//         "x-client-secret": ConstantJs.x_client_secret,
//         "Content-Type": "application/json",
//       },
//       data: { bank_account, ifsc, name },
//     };
//     console.log("options", options);
//     const response = await axios(options);
//     console.log("response", response);
//     const userBankData = response.data;
//     console.log("userBankData", userBankData);

//     const nameAtBank = normalizeName(userBankData?.name_at_bank);
//     const nameOnPan = normalizeName(panDetails?.row_data?.registered_name);

//     let bankDataStatus = "approved";
//     let isAccountVerified = 1;

//     if (nameAtBank.toLowerCase() !== nameOnPan.toLowerCase()) {
//       bankDataStatus = "pending";
//       isAccountVerified = 0;
//       return next(
//         UtilJs.generateNormalOutput({
//           status: ConstantJs.failStatus,
//           message: `Bank account name (${nameAtBank}) and PAN details name (${nameOnPan}) do not match`,
//         })
//       );
//     }

//     const bankData = new BankAccount2({
//       user_id,
//       row_data: userBankData,
//       account_no: bank_account,
//       ifsc_code: ifsc,
//       bank_name: userBankData.bank_name,
//       status: bankDataStatus,
//       created_at: moment.utc().valueOf(),
//       updated_at: moment.utc().valueOf(),
//     });

//     await bankData.save();

//     const userBankAccounts = await BankAccount2.find({ user_id: mongoose.Types.ObjectId(user_id) });
//     const isFirstBankAccount = userBankAccounts?.length === 1;

//     if (isFirstBankAccount) {
//       isAccountVerified = 0;
//     }

//     const updatedUser = {
//       is_account_verified: isAccountVerified,
//     };

//     const userUpdateResult = await User.findOneAndUpdate(
//       { _id: mongoose.Types.ObjectId(user_id) },
//       updatedUser
//     );

//     if (userUpdateResult) {
//       return next(
//         UtilJs.generateNormalOutput({
//           status: ConstantJs.successStatus,
//           message: "Bank verified successfully",
//         })
//       );
//     } else {
//       throw new Error("Bank update failed");
//     }
//   } catch (error) {
//     console.error("Error in Bank Verification:", error.message);
//     return next(
//       UtilJs.generateNormalOutput({
//         status: ConstantJs.failStatus,
//         message: "message.something_went_wrong",
//       })
//     );
//   }
// };

module.exports.store = async function (req, res, next) {
  let verification = req.body.verificationData;
  const { bank_account, ifsc, name, user_id } = verification;
  console.log("verification", bank_account, ifsc, name, user_id);
  try {
    const existingBankAccount = await BankAccount2.findOne({
      account_no: bank_account,
    });
    console.log("existingBankAccount", existingBankAccount);
    if (existingBankAccount) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: "Bank account already exists",
        })
      );
    }
    // Fetch PAN details
    const panDetails = await PanDetails.findOne({ user_id: mongoose.Types.ObjectId(user_id) });
    if (!panDetails) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: "PAN details not found",
        })
      );
    }
    const options = {
      method: "POST",
      url: ConstantJs.verify_Account_url,
      headers: {
        "x-client-id": ConstantJs.x_client_id,
        "x-client-secret": ConstantJs.x_client_secret,
        "Content-Type": "application/json",
      },
      data: { bank_account, ifsc, name },
    };
    console.log("options", options);
    const response = await axios(options);
    console.log("response", response);
    const userBankData = response.data;
    console.log("userBankData", userBankData);
    const nameAtBank = normalizeName(userBankData?.name_at_bank);
    const nameOnPan = normalizeName(panDetails?.row_data?.registered_name);
    let bankDataStatus = "approved";
    let isAccountVerified = 1;
    // Check if this is the user's first bank account
    const userBankAccounts = await BankAccount2.find({ user_id: mongoose.Types.ObjectId(user_id) });
    const isFirstBankAccount = userBankAccounts.length === 0;
    if (nameAtBank.toLowerCase() !== nameOnPan.toLowerCase()) {
      console.log("name not match ")
      bankDataStatus = "pending";
      if (isFirstBankAccount) {
        isAccountVerified = 0;
      }
      // Save the bank account details with status "pending"
      const bankData = new BankAccount2({
        user_id :user_id,
        row_data: userBankData,
        account_no: bank_account,
        ifsc_code: ifsc,
        bank_name: userBankData.bank_name,
        status: bankDataStatus,
        created_at: moment.utc().valueOf(),
        updated_at: moment.utc().valueOf(),
      });
      await bankData.save().then((data)=>{
        console.log("bank details saved Suuccessfully",data)
      });
      const updatedUser = {
        is_account_verified: isAccountVerified,
      };
      await User.findOneAndUpdate(
        { _id: mongoose.Types.ObjectId(user_id) },
        updatedUser
      );
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: `Bank account name (${nameAtBank}) and PAN details name (${nameOnPan}) do not match`,
        })
      );
    }
    const bankData = new BankAccount2({
      user_id,
      row_data: userBankData,
      account_no: bank_account,
      ifsc_code: ifsc,
      bank_name: userBankData.bank_name,
      status: bankDataStatus,
      created_at: moment.utc().valueOf(),
      updated_at: moment.utc().valueOf(),
    });
    await bankData.save();
    const updatedUser = {
      is_account_verified: isAccountVerified,
    };
    const userUpdateResult = await User.findOneAndUpdate(
      { _id: mongoose.Types.ObjectId(user_id) },
      updatedUser
    );
    if (userUpdateResult) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.successStatus,
          message: "Bank verified successfully",
        })
      );
    } else {
      throw new Error("Bank update failed");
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
  console.log("req.body", req.body);
  var s_data = { user_id: mongoose.Types.ObjectId(req.body.user_id) };
  var project = {
    _id: "$_id",
    user_id: "$user_id",
    bank_name: "$bank_name",
    account_no: "$account_no",
    ifsc_code: "$ifsc_code",
    created_at: "$created_at",
    updated_at: "$updated_at",
  };
  BankAccount2.aggregate(
    [{ $match: s_data }, { $project: project }],
    async function (err, data) {
      if (data && data.length > 0) {
        console.log("data", data);
        await data
          .reduce(function (promiesRes, row, index) {
            return promiesRes.then(function (data_d) {
              return new Promise(async function (resolve, reject) {
                row.created_at = moment(row.created_at).format("DD-MM-YYYY");
                row.updated_at = moment(row.updated_at).format("DD-MM-YYYY");
                row.minAmount = 50;
                row.confirm_account_no = row.account_no,
                row.isVerified = 1
                resolve(row);
              });
            });
          }, Promise.resolve(null))
          .then(function (arrayOfResults) {
            console.log("arrayOfResults", arrayOfResults);
            return next(UtilJs.generateOutput(data, err));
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
  BankAccount2.findOneAndUpdate(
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


module.exports.delete = async function (req, res, next) {
  const { user_id, account_no } = req.body;

  try {
    // Find the bank account to be deleted
    const bankAccount = await BankAccount2.findOne({ user_id, account_no });
    if (!bankAccount) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs?.failStatus,
          message: "Bank account not found",
        })
      );
    }
    const deletedBankAccount = new DeletedBankAccount({
      user_id: bankAccount?.user_id,
      account_no: bankAccount?.account_no,
      ifsc_code: bankAccount?.ifsc_code,
      bank_name: bankAccount?.bank_name,
      deleted_at: moment.utc().valueOf()
    });

    await deletedBankAccount.save();

    await BankAccount2.deleteOne({ _id: bankAccount?._id });

    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.successStatus,
        message: "Bank account deleted successfully",
      })
    );
  } catch (error) {
    console.error("Error in deleting bank account:", error.message);
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: "message.something_went_wrong",
      })
    );
  }
};
