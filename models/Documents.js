const CommonHelper = require("../helpers/CommonHelper.js");
const UploadHelper = require("../helpers/UploadHelper");
const userHelper = require("../helpers/UserHelper");
const Aadhar = require("./schemas/AadharDocument.js");
const PanCard = require("./schemas/PanDocument.js");
const BankAccount = require("./schemas/BankAccountDocument.js");
const BankAccount2 = require("./schemas/BankAccount2.js");
const ConstantJs = require("../helpers/Constant.js");
const UtilJs = require("../helpers/Util.js");
const { GetObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const { s3Bucket } = require("../helpers/S3Bucket.js");
const mongoose = require("mongoose");
const User = require("./schemas/User.js");
const s3 = s3Bucket();
const moment = require("moment");

const bucketName = process.env.BUCKET_NAME;

module.exports.aadharList = async function (req, res, next) {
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
      match.$or = [{ mobile: nameSearchRegex }];
    }

    const project = {
      _id: "$_id",
      aadhar_number: "$aadhar_number",
      aadhar_front: "$aadhar_front",
      aadhar_back: "$aadhar_back",
      mobile: "$mobile",
      created_at: "$created_at",
      updated_at: "$updated_at",
    };

    const { data, total } = await CommonHelper.searchAndPaginate(
      Aadhar,
      match,
      project,
      page,
      perPage,
      [], // No lookups needed for this case
      { created_at: -1 } // Sort by created_at descending
    );

    if (data && data.length > 0) {
      const promises = data.map(async (row) => {
        if (row.aadhar_front) {
          const imageFront = row.aadhar_front;
          const imageBack = row.aadhar_back;
          const getObjectFront = {
            Bucket: bucketName,
            Key: `aadhar_card/${imageFront}`,
          };
          const getObjectBack = {
            Bucket: bucketName,
            Key: `aadhar_card/${imageBack}`,
          };
          const aadhaar_front = new GetObjectCommand(getObjectFront);
          const aadhar_back = new GetObjectCommand(getObjectBack);
          row.aadhar_front_url = await getSignedUrl(s3, aadhaar_front, {
            expiresIn: 3600,
          });
          row.aadhar_back_url = await getSignedUrl(s3, aadhar_back, {
            expiresIn: 3600,
          });
        }
        row.created_at = moment(row.created_at).format("DD-MM-YYYY");
        row.updated_at = moment(row.updated_at).format("DD-MM-YYYY");
      });

      await Promise.all(promises);

      return next({
        status: 1,
        message: "Data Loaded Successfully",
        data: data,
        totalRecords: total,
      });
    } else {
      return next({
        status: 1,
        message: "No Data Found",
        data: [],
        totalRecords: 0,
      });
    }
  } catch (err) {
    console.error("Error fetching data:", err);
    return next({
      status: ConstantJs.failStatus,
      message: "Aadhar List not found",
      error: err.message,
    });
  }
};

module.exports.panCardList = async function (req, res, next) {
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
      match.$or = [{ mobile: nameSearchRegex }];
    }

    const project = {
      _id: "$_id",
      user_id: "$user_id",
      status: "$status",
      mobile: "$mobile",
      pan_card: "$pan_card",
      created_at: "$created_at",
      updated_at: "$updated_at",
    };

    const { data, total } = await CommonHelper.searchAndPaginate(
      PanCard,
      match,
      project,
      page,
      perPage,
      [],
      { created_at: -1 }
    );

    if (data && data.length > 0) {
      const promises = data.map(async (row) => {
        if (row.pan_card) {
          const imageName = row.pan_card;
          const getObjectParams = {
            Bucket: bucketName,
            Key: `pan_card/${imageName}`,
          };
          const command = new GetObjectCommand(getObjectParams);
          row.pan_card = await getSignedUrl(s3, command, { expiresIn: 3600 });
          row.created_at = moment(row.created_at).format("DD-MM-YYYY");
          row.updated_at = moment(row.updated_at).format("DD-MM-YYYY");
        }
      });
      await Promise.all(promises);
      return next({
        status: 1,
        message: "Data Loaded Successfully",
        data: data,
        totalRecords: total,
      });
    } else {
      return next({
        status: 1,
        message: "No Data Found",
        data: [],
        totalRecords: 0,
      });
    }
  } catch (error) {
    console.error("Error in panCardList:", error);
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: "Pan List not found",
      })
    );
  }
};

module.exports.bankAccountList = async function (req, res, next) {
  try {
    const { page = 1, limit = 10, search = "" } = req.query;

    const pageNumber = parseInt(page);
    const pageSize = parseInt(limit);
    const skip = (pageNumber - 1) * pageSize;

    const searchRegex = new RegExp(search, "i");

    const matchStage = {
      $match: {
        status: "pending",
        ...(search && {
          $or: [
            { accountHolderName: { $regex: searchRegex } },
            { bank_name: { $regex: searchRegex } },
            { account_no_str: { $regex: searchRegex } },
            { "row_data.name_at_bank": { $regex: searchRegex } }, // ✅ added
          ],
        }),
      },
    };

    const result = await BankAccount2.aggregate([
      // Convert number to string for regex
      {
        $addFields: {
          account_no_str: { $toString: "$account_no" },
        },
      },
      matchStage,
      { $sort: { created_at: -1 } },
      {
        $facet: {
          metadata: [{ $count: "total" }],
          data: [{ $skip: skip }, { $limit: pageSize }],
        },
      },
    ]);

    const data = result[0]?.data || [];
    const total = result[0]?.metadata[0]?.total || 0;

    const formattedData = await Promise.all(
      data.map(async (row) => {
        row.created_at = moment(row.created_at).format("DD-MM-YYYY");
        row.updated_at = moment(row.updated_at).format("DD-MM-YYYY");
        return row;
      })
    );

    return next({
      status: 1,
      message: "Data Loaded Successfully",
      data: formattedData,
      totalRecords: total,
    });
  } catch (err) {
    console.error("Error fetching data:", err);
    return next({
      status: 0,
      message: "Error fetching data",
      data: [],
    });
  }
};


module.exports.bankAccountById = async function (req, res, next) {
  try {
    const bankId = mongoose.Types.ObjectId(req.body.bank_id);

    const data = await BankAccount.aggregate([
      { $match: { bank_id: bankId } },
      { $sort: { created_at: -1 } },
    ]);
    if (data && data.length > 0) {
      const promises = data.map(async (row) => {
        if (row.bank_image) {
          const imageName = row.bank_image;
          const getObjectParams = {
            Bucket: bucketName,
            Key: `bank_account/${imageName}`,
          };
          const command = new GetObjectCommand(getObjectParams);
          row.bank_image = await getSignedUrl(s3, command, { expiresIn: 3600 });
          row.created_at = moment(row.created_at).format("DD-MM-YYYY");
          row.updated_at = moment(row.updated_at).format("DD-MM-YYYY");
        }
      });

      await Promise.all(promises);

      return next({
        status: 1,
        message: "Data Loaded Successfully",
        data: data,
      });
    } else {
      return next({ data: [], message: "No Data Found" });
    }
  } catch (err) {
    console.error("Error fetching data:", err);
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: "Error fetching data",
      })
    );
  }
};

module.exports.verifyBankAccount = async function (req, res, next) {
  try {
    const { user_id, bank_id } = req.body;
    if (!user_id || !bank_id) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: "Please Provide Valid Inputs",
        })
      );
    }

    const bankObjectId = mongoose.Types.ObjectId(bank_id);
    const userObjectId = mongoose.Types.ObjectId(user_id);

    const updates = [
      BankAccount.findOneAndUpdate({ bank_id: bankObjectId }, { status: 1 }),
      BankAccount2.findOneAndUpdate(
        { _id: bankObjectId },
        { status: "approved" }
      ),
      User.findOneAndUpdate({ _id: userObjectId }, { is_account_verified: 1 }),
    ];

    const [bankUpdate, bank2Update, userUpdate] = await Promise.all(updates);

    if (!bankUpdate || !bank2Update || !userUpdate) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: "Something Went Wrong",
        })
      );
    }

    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.successStatus,
        message: "Data Updated Successfully",
      })
    );
  } catch (error) {
    console.error("Error in verifyBankAccount:", error);
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: "Something Went Wrong",
      })
    );
  }
};

module.exports.verifyPan = async function (req, res, next) {
  try {
    const { user_id, bank_id } = req.body;
    if (!user_id || !bank_id) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: "Please Provide Valid Inputs",
        })
      );
    }

    const bankObjectId = mongoose.Types.ObjectId(bank_id);
    const userObjectId = mongoose.Types.ObjectId(user_id);

    const updates = [
      BankAccount.findOneAndUpdate({ bank_id: bankObjectId }, { status: 1 }),
      BankAccount2.findOneAndUpdate(
        { _id: bankObjectId },
        { status: "approved" }
      ),
      User.findOneAndUpdate({ _id: userObjectId }, { is_account_verified: 1 }),
    ];

    const [bankUpdate, bank2Update, userUpdate] = await Promise.all(updates);

    if (!bankUpdate || !bank2Update || !userUpdate) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: "Something Went Wrong",
        })
      );
    }

    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.successStatus,
        message: "Data Updated Successfully",
      })
    );
  } catch (error) {
    console.error("Error in verifyPan:", error);
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: "Something Went Wrong",
      })
    );
  }
};
