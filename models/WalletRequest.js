const mongoose = require("mongoose");
const WalletRequest = require("./schemas/WalletRequest.js");
const WalletModel = require("./Wallet.js");
const Winnings = require("./schemas/Winnings.js");
const WalletRequestValidator = require("./validators/WalletRequestValidator.js");
const CommonHelper = require("../helpers/CommonHelper");
const User = require("./schemas/User.js");
const UploadHelper = require("../helpers/UploadHelper");
const ConstantJs = require("../helpers/Constant.js");
const UtilJs = require("../helpers/Util.js");

module.exports.list = async function (req, res, next) {
  let page =
    req.body.page !== undefined && req.body.page !== "" ? req.body.page : 1;
  let perPage = locals.pages;
  let start = parseInt(page * perPage) - perPage;
  if (req.body.status) {
    var s_data = {
      status: Number(req.body.status),
    };
  } else {
    var s_data = {};
  }
  var project = {
    _id: "$_id",
    user_id: "$user_id",
    user_name: "$_user.name",
    user_mobile: "$_user.mobile",
    amount: "$amount",
    status: "$status",
    created_at: "$created_at",
  };
  WalletRequest.aggregate(
    [
      {
        $lookup: {
          from: "users",
          localField: "user_id",
          foreignField: "_id",
          as: "_user",
        },
      },
      { $unwind: { path: "$_user", preserveNullAndEmptyArrays: false } },
      { $sort: { created_at: -1 } },
      { $sort: { status: 1 } },
      { $skip: Number(start) },
      // { $limit: Number(perPage) },
      { $match: s_data },
      { $project: project },
    ],
    async function (err, data) {
      let total = await WalletRequest.aggregate([
        { $match: s_data },
        { $project: project },
      ]);
      total = total ? total.length : 0;
      if (data && data.length > 0) {
        console.log("data",data)
        await data
          .reduce(function (promiesRes, row, index) {
            return promiesRes.then(function (data_d) {
              return new Promise(async function (resolve, reject) {
                row.created_at = moment(row.created_at).format(
                  "DD-MM-YYYY hh:mm:ss"
                );
                row.updated_at = moment(row.updated_at).format(
                  "DD-MM-YYYY hh:mm:ss"
                );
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
      } else {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: trans.lang("message.loaded_success"),
            totalRecords: 0,
          })
        );
      }
    }
  );
};

module.exports.getById = function (_id, next) {
  var s_data = { _id: mongoose.Types.ObjectId(_id) };
  var project = {
    _id: "$_id",
    user_id: "$user_id",
    user_name: "$_user.name",
    user_total_balance: "$_user.total_balance",
    amount: "$amount",
    created_at: "$created_at",
  };
  WalletRequest.aggregate(
    [
      {
        $lookup: {
          from: "users",
          localField: "user_id",
          foreignField: "_id",
          as: "_user",
        },
      },
      { $unwind: { path: "$_user", preserveNullAndEmptyArrays: false } },
      { $match: s_data },
      { $project: project },
    ],
    async function (err, data) {
      if (data && data.length > 0) {
        await data
          .reduce(function (promiesRes, row, index) {
            return promiesRes.then(function (data_d) {
              return new Promise(async function (resolve, reject) {
                row.created_at = moment(row.created_at).format("DD-MM-YYYY");

                const depositAmt = await WalletModel.getTotalDepositBalance(
                  row.user_id
                );
                row.depositAmt = depositAmt;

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

module.exports.reject = async function (req, res, next) {
  console.log("gdygdyj", req.body);
  const WalletRequestData = {
    _id: req.body._id,
    user_id: req.body.user_id,
    amount: req.body.amount,
    status: ConstantJs.walletRequestedReject,
    updated_at: moment.utc().valueOf(),
  };
  WalletRequest.findOneAndUpdate(
    { _id: mongoose.Types.ObjectId(req.body._id) },
    WalletRequestData,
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
        await User.updateOne(
          { _id: mongoose.Types.ObjectId(WalletRequestData.user_id) },
          { $inc: { total_earning: +Number(WalletRequestData.amount) } }
        );
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.successStatus,
            message: trans.lang("message.walletRequest.reject"),
          })
        );
      }
    }
  );
};

module.exports.approve = async function (req, res, next) {
  console.log("request body", req.body);
  req.body.file_data = [
    {
      file_name: "image",
      file_path: locals.payment_image.base_path,
      max_file: 1,
    },
  ];
  console.log("req.body.file", req.body.file_data);
  var respUpload = await UploadHelper.uploadMultiFile(req, res);
  if (respUpload.error != undefined) {
    return next({ status: 2, message: "Image is too large" });
  }

  const _body = respUpload.body;
  // console.log(respUpload.files, "body data");
  const isValid = WalletRequestValidator.approve(_body);
  // console.log("bdbcfghsdbvzc", isValid.fails());
  if (isValid.fails()) {
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: CommonHelper.errorsValidate(isValid.errors.errors),
      })
    );
  }
  const WalletRequestData = {
    _id: _body._id,
    user_id: _body.user_id,
    amount: _body.amount,
    status: ConstantJs.walletRequestedApprove,
    updated_at: moment.utc().valueOf(),
  };
  if (
    respUpload.files &&
    respUpload.files.image &&
    respUpload.files.image[0].filename !== undefined &&
    respUpload.files.image !== ""
  ) {
    WalletRequestData.image = respUpload.files.image[0].filename;
  }
  console.log("req.body", req.body._id);
  WalletRequest.findOneAndUpdate(
    { _id: mongoose.Types.ObjectId(req.body._id) },
    WalletRequestData,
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
        const depositAmt = await WalletModel.getTotalDepositBalance(
          WalletRequestData.user_id
        );
        // console.log("depositAmt--", depositAmt);
        const tds =
          (WalletRequestData.amount - depositAmt) * ConstantJs.tdsDeduction;
        const user_amount = WalletRequestData.amount - tds;
        const winningsData = new Winnings({
          user_id: WalletRequestData.user_id,
          winning_amount: WalletRequestData.amount,
          user_amount: user_amount,
          transaction_id: CommonHelper.generateCustomId(),
          transaction_note: ConstantJs.debit_winning_transaction_note,
          user_amount: user_amount,
          type: 0,
          tds: tds,
          status: ConstantJs.activeStatus,
          created_at: moment().valueOf(),
        });
        winningsData.save(async function (error, data) {
          if (error) {
            console.error("Error saving winnings data:", error);
            return next(
              UtilJs.generateNormalOutput({
                status: ConstantJs.failStatus,
                message: trans.lang("message.something_went_wrong"),
              })
            );
          }
          await User.updateOne(
            { _id: mongoose.Types.ObjectId(WalletRequestData.user_id) },
            { $inc: { total_earning: +Number(WalletRequestData.amount) } }
          );
          return next(
            UtilJs.generateNormalOutput({
              status: ConstantJs.successStatus,
              message: trans.lang("message.walletRequest.approve"),
            })
          );
        });
      }
    }
  );
};
