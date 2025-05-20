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
const moment = require("moment");
module.exports.list = async function (req, res, next) {
  try {
    const page =
      req.body.page !== undefined && req.body.page !== ""
        ? parseInt(req.body.page)
        : 1;
    const perPage =
      req.body.pageSize !== undefined && req.body.pageSize !== ""
        ? parseInt(req.body.pageSize)
        : 10;
    const searchTerm = req.body.search;
    const nameSearchRegex = new RegExp(searchTerm, "i");
    let match = {};
    if (searchTerm) {
      match.$or = [
        { mobile: nameSearchRegex },
        { name: nameSearchRegex },
      ];
    }
    const project = {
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

    const { data, total } = await CommonHelper.searchAndPaginate(
      User,
      match,
      project,
      page,
      perPage
    );

    for (let i = 0; i < data?.length; i++) {
      if (data[i]?.avatar && data[i]?.avatar?.length > 0) {
        data[i].avatar = await UserHelper.userAvatar(data[i]?.avatar[0]);
      }
      data[i].created_at = moment(data[i].created_at).format("DD-MM-YYYY");
      data[i].updated_at = moment(data[i].updated_at).format("DD-MM-YYYY");
    }
    return next({
      status: 1,
      message: "Data Loaded Successfully",
      data: data,
      totalRecords: total,
    });
  } catch (error) {
    console.error("Error in user list:", error);
    return next({
      status: 0,
      message: "Something went wrong while fetching users.",
      error: error.message,
    });
  }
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
    is_aadhar_verified: '$is_aadhar_verified',
    total_balance: "$total_balance",
    total_earning: "$total_earning",
    bonus_wallet: "$bonus_wallet",
    aadhaar: '$aadhaar',
    userName: '$userName',
    is_verified: "$is_verified",
    dob: '$dob',
    status: "$status",
    is_pan_verified: '$is_pan_verified',
    is_account_verified: '$is_account_verified',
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
      razorpayError
    );
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: razorpayError.message,
      })
    );
  }
};



