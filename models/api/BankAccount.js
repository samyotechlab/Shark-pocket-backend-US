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

// function normalizeName(name) {
//   console.log("name", name)
//   return name?.replace(/^(mr|mrs|ms|dr|prof)\.? /i, "")?.trim();
// }
// module.exports.store = async function (req, res, next) {
//   let verification = req?.body?.verificationData;
//   const { bank_account, ifsc, name, user_id, mobileNumber } = verification;
//   try {
//     const existingBankAccount = await BankAccount2.findOne({
//       account_no: bank_account,
//     });
//     if (existingBankAccount) {
//       return next(
//         UtilJs.generateNormalOutput({
//           status: ConstantJs.errorStatus,
//           message: "Bank account already exists",
//         })
//       );
//     }
//     // Fetch PAN details
//     const panDetails = await PanDetails.findOne({
//       user_id: mongoose.Types.ObjectId(user_id),
//     });
//     console.log("panDetails", panDetails);
//     if (!panDetails) {
//       return next(
//         UtilJs.generateNormalOutput({
//           status: ConstantJs.errorStatus,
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
//     const response = await axios(options);
//     console.log("response====>", response.data);

//     const userBankData = response.data;
//     const nameAtBank = normalizeName(userBankData?.name_at_bank);
//     const nameOnPan = panDetails?.row_data?.registered_name && panDetails?.row_data?.registered_name !== null
//       ? normalizeName(panDetails?.row_data?.registered_name)
//       : normalizeName(panDetails?.row_data?.name_provided);

//     let bankDataStatus = "approved";
//     let isAccountVerified = 1;
//     const userBankAccounts = await BankAccount2.find({
//       user_id: mongoose.Types.ObjectId(user_id),
//     });
//     const isFirstBankAccount = userBankAccounts.length === 0;
//     if (nameAtBank.toLowerCase() !== nameOnPan.toLowerCase()) {
//       bankDataStatus = "provide reason";
//       if (isFirstBankAccount) {
//         isAccountVerified = 0;
//       }
//       const bankData = new BankAccount2({
//         user_id: user_id,
//         row_data: userBankData,
//         account_no: bank_account,
//         ifsc_code: ifsc,
//         bank_name: userBankData.bank_name,
//         status: bankDataStatus,
//         created_at: moment.utc().valueOf(),
//         updated_at: moment.utc().valueOf(),
//       });
//       await bankData.save();
//       const updatedUser = {
//         is_account_verified: isAccountVerified,
//       };
//       await User.findOneAndUpdate(
//         { _id: mongoose.Types.ObjectId(user_id) },
//         updatedUser
//       );
//       return next(
//         console.log("bank account name mismatch"),
//         UtilJs.generateNormalOutput({
//           status: ConstantJs.failStatus,
//           message: `Bank account name (${nameAtBank}) and PAN details name (${nameOnPan}) do not match`,
//           data: bankData,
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
//     const updatedUser = {
//       is_account_verified: isAccountVerified,
//     };
//     const userUpdateResult = await User.findOneAndUpdate(
//       { _id: mongoose.Types.ObjectId(user_id) },
//       updatedUser
//     );
//     console.log("userUpdateResult", userUpdateResult);
//     return next(
//       UtilJs.generateNormalOutput({
//         status: ConstantJs.successStatus,
//         message: "Bank verified successfully",
//       })
//     );
//     // if (userUpdateResult) {
//     //   try {
//     //     const razorpayHeaders = {
//     //       "Content-Type": "application/json",
//     //       Authorization: `Basic ${Buffer.from(
//     //         `${process.env.RAZORPAY_KEY}:${process.env.RAZORPAY_SECRET_KEY}`
//     //       ).toString("base64")}`,
//     //     };

//     //     const razorpayPayload = {
//     //       name,
//     //       // email: `${user_id}@example.com`, // Assuming email is required
//     //       contact: mobileNumber,
//     //       type: "customer",
//     //       reference_id: `User_${user_id}`,
//     //       notes: {
//     //         notes_key_1: "Gamer ID",
//     //         notes_key_2: "Gamer contact id creation ",
//     //       },
//     //     };

//     //     const razorpayResponse = await axios.post(
//     //       ConstantJs.razorpay_create_contact_url,
//     //       razorpayPayload,
//     //       { headers: razorpayHeaders }
//     //     );

//     //     await User.findOneAndUpdate(
//     //       { _id: mongoose.Types.ObjectId(user_id) },
//     //       {
//     //         razorpay_contact_data: razorpayResponse.data,
//     //         razorpay_contact_id: razorpayResponse.data.id,
//     //       }
//     //     );
//     //   } catch (razorpayError) {
//     //     console.error(
//     //       "Razorpay API failed, but continuing:",
//     //       razorpayError.message
//     //     );
//     //   }

//     //   return next(
//     //     UtilJs.generateNormalOutput({
//     //       status: ConstantJs.successStatus,
//     //       message: "Bank verified successfully",
//     //     })
//     //   );
//     // } else {
//     //   console.log("bank update failed");
//     //   throw new Error("Bank update failed");
//     // }
//   } catch (error) {
//     console.log("error", error);
//     return next(
//       UtilJs.generateNormalOutput({
//         status: ConstantJs.errorStatus,
//         message: "message.something_went_wrong",
//       })
//     );
//   }
// };

const normalizeName = (name) => {
  console.log("Raw name:", name);
  return name?.replace(/^(mr|mrs|ms|dr|prof)\.? /i, "")?.trim();
};

module.exports.store = async function (req, res, next) {
  try {
    const verification = req?.body?.verificationData;
    if (!verification) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.errorStatus,
          message: "Verification data is missing",
        })
      );
    }

    const { bank_account, ifsc, name, user_id, mobileNumber } = verification;

    if (!bank_account || !ifsc || !name || !user_id) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.errorStatus,
          message: "Required fields are missing",
        })
      );
    }

    // Check if bank account already exists
    const existingBankAccount = await BankAccount2.findOne({ account_no: bank_account });
    if (existingBankAccount) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.errorStatus,
          message: "Bank account already exists",
        })
      );
    }

    // Fetch PAN details
    const panDetails = await PanDetails.findOne({ user_id: mongoose.Types.ObjectId(user_id) });
    if (!panDetails) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.errorStatus,
          message: "PAN details not found",
        })
      );
    }

    // Call 3rd party API to verify bank
    const verifyBankOptions = {
      method: "POST",
      url: ConstantJs.verify_Account_url,
      headers: {
        "x-client-id": ConstantJs.x_client_id,
        "x-client-secret": ConstantJs.x_client_secret,
        "Content-Type": "application/json",
      },
      data: { bank_account, ifsc, name },
    };

    const verifyBankResponse = await axios(verifyBankOptions);
    const userBankData = verifyBankResponse?.data;

    if (!userBankData?.name_at_bank) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.errorStatus,
          message: "Bank verification failed",
        })
      );
    }

    // Normalize and compare names
    const nameAtBank = normalizeName(userBankData?.name_at_bank);
    const nameOnPan = panDetails?.row_data?.registered_name
      ? normalizeName(panDetails?.row_data?.registered_name)
      : normalizeName(panDetails?.row_data?.name_provided);

    let bankDataStatus = "approved";
    let isAccountVerified = 1;

    const userBankAccounts = await BankAccount2.find({ user_id: mongoose.Types.ObjectId(user_id) });
    const isFirstBankAccount = userBankAccounts.length === 0;

    if (nameAtBank.toLowerCase() !== nameOnPan.toLowerCase()) {
      bankDataStatus = "provide reason";
      if (isFirstBankAccount) isAccountVerified = 0;
    }

    // Save Bank Account
    const bankData = new BankAccount2({
      user_id,
      row_data: userBankData,
      account_no: bank_account,
      ifsc_code: ifsc,
      bank_name: userBankData?.bank_name || "",
      status: bankDataStatus,
      created_at: moment.utc().valueOf(),
      updated_at: moment.utc().valueOf(),
    });

    // await bankData.save();

    bankData.save(async function (error, data) {
      if (error) {
        console.log("erro======>", error);
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: trans.lang("message.something_went_wrong"),
          })
        );
      } else if (bankDataStatus === "provide reason"){
        console.log('bank account name mismatch');
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: `Bank account name (${nameAtBank}) and PAN name (${nameOnPan}) do not match`,
            data: bankData,
          })
        );
      }else {
        console.log("Bank account saved successfully",data);
        await User.findOneAndUpdate(
          { _id: mongoose.Types.ObjectId(user_id) },
          { is_account_verified: isAccountVerified }
        );
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.successStatus,
            message: "Bank verified successfully",
            data: bankData,
          })
        );
      }
    });

    // Update User verification status
    // await User.findOneAndUpdate(
    //   { _id: mongoose.Types.ObjectId(user_id) },
    //   { is_account_verified: isAccountVerified }
    // );

    // Handle Name mismatch case
    // if (bankDataStatus === "provide reason") {
    //   return next(
    //     UtilJs.generateNormalOutput({
    //       status: ConstantJs.failStatus,
    //       message: `Bank account name (${nameAtBank}) and PAN name (${nameOnPan}) do not match`,
    //       data: bankData,
    //     })
    //   );
    // }

    // Success response
    // return next(
    //   UtilJs.generateNormalOutput({
    //     status: ConstantJs.successStatus,
    //     message: "Bank verified successfully",
    //     data: bankData,
    //   })
    // );
  } catch (error) {
    console.error("Bank verification error:", error.message || error);
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.errorStatus,
        message: "Something went wrong while verifying bank details",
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
                row.minAmount = 50;
                (row.confirm_account_no = row.account_no), (row.isVerified = 1);
                resolve(row);
              });
            });
          }, Promise.resolve(null))
          .then(function (arrayOfResults) {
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
      deleted_at: moment.utc().valueOf(),
    });

    await deletedBankAccount.save();

    await BankAccount2.deleteOne({ _id: bankAccount?._id });

    const remainingAccounts = await BankAccount2.find({
      user_id,
      status: "approved",
    });

    const isAccountVerified = remainingAccounts?.length > 0 ? 1 : 0;
    await User.updateOne(
      { _id: mongoose.Types.ObjectId(user_id) },
      { $set: { is_account_verified: isAccountVerified } }
    );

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