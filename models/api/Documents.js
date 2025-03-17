const mongoose = require("mongoose");
const Documents = require("../schemas/Documents.js");
const BankAccount = require('../schemas/BankAccount2.js')
const DocumentValidator = require("./validators/DocumentValidator.js");
const CommonHelper = require("../../helpers/CommonHelper.js");
const UploadHelper = require("../../helpers/UploadHelper");
const userHelper = require("../../helpers/UserHelper");
const Aadhar = require('../schemas/AadharDocument.js')
const PanCard = require('../schemas/PanDocument.js')
const ConstantJs = require("../../helpers/Constant.js");
const UtilJs = require("../../helpers/Util.js");
const { PutObjectCommand, GetObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner')
const { s3Bucket } = require("../../helpers/S3Bucket.js");
const BankAccountDocument = require("../schemas/BankAccountDocument.js");

const s3 = s3Bucket();
const bucketName = process.env.BUCKET_NAME

module.exports.getAllById = function (id) {
  return new Promise(function (resolve, reject) {
    Documents.findOne()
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
module.exports.store = async function (req, res, next) {
  console.log('request body', req.body.file_data)
  try {
    req.body.file_data = [
      {
        file_name: "aadhar_front",
        file_path: locals.documents_image.base_path,
        max_file: 1,
      },
      {
        file_name: "aadhar_back",
        file_path: locals.documents_image.base_path,
        max_file: 1,
      },
      {
        file_name: "pancard",
        file_path: locals.documents_image.base_path,
        max_file: 1,
      },
    ];
    console.log("body", req.body.file_data);
    const respUpload = await UploadHelper.uploadMultiFile(req, res);
    if (respUpload.error != undefined) {
      return res.json({ status: 0, message: "Something went wrong" });
    }

    const _body = respUpload.body;
    console.log("------>", _body);
    const isValid = DocumentValidator.store(_body);

    if (isValid.fails()) {
      return res.json(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: CommonHelper.errorsValidate(isValid.errors.errors),
        })
      );
    }

    const documentsData = new Documents({
      user_id: _body.user_id,
      status: ConstantJs.successStatus,
      created_at: moment.utc().valueOf(),
      created_by: req.session.user_id,
      updated_at: moment.utc().valueOf(),
      updated_by: req.session.user_id,
    });

    // Assign file names if they exist
    documentsData.aadhar_front =
      respUpload.files?.aadhar_front?.[0]?.filename || "";
    documentsData.aadhar_back =
      respUpload.files?.aadhar_back?.[0]?.filename || "";
    documentsData.pancard = respUpload.files?.pancard?.[0]?.filename || "";
    await documentsData.save();
    await Documents.updateOne(
      { _id: req.body._id },
      { status: req.body.status }
    );

    return res.json(
      UtilJs.generateNormalOutput({
        status: ConstantJs.successStatus,
        message: trans.lang("message.documents.add_success"),
      })
    );
  } catch (error) {
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: trans.lang("message.something_went_wrong"),
      })
    );
  }
};

module.exports.update = async function (req, res, next) {
  console.log("req.body", req.body);
  req.body.file_data = [
    {
      file_name: "aadhar_front",
      file_path: locals.documents_image.base_path,
      max_file: 1,
    },
    {
      file_name: "aadhar_back",
      file_path: locals.documents_image.base_path,
      max_file: 1,
    },
    {
      file_name: "pancard",
      file_path: locals.documents_image.base_path,
      max_file: 1,
    },
  ];
  const respUpload = await UploadHelper.uploadMultiFile(req, res);
  if (respUpload.error != undefined) {
    return res.json({ status: 0, message: "Something went wrong" });
  }
  const _body = respUpload.body;
  const isValid = DocumentValidator.update(_body);
  console.log(isValid.fails());
  if (isValid.fails()) {
    return next({
      status: 2,
      message: CommonHelper.errorsValidate(isValid.errors.errors),
    });
  }
  const documentsData = {
    user_id: _body.user_id,
    status: ConstantJs.successStatus,
    updated_at: moment.utc().valueOf(),
    updated_by: req.session.user_id,
  };
  documentsData.aadhar_front =
    respUpload.files?.aadhar_front?.[0]?.filename || "";
  documentsData.aadhar_back =
    respUpload.files?.aadhar_back?.[0]?.filename || "";
  documentsData.pancard = respUpload.files?.pancard?.[0]?.filename || "";

  Documents.findOneAndUpdate(
    { _id: mongoose.Types.ObjectId(req.body._id) },
    documentsData,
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
            message: trans.lang("message.documents.update_success"),
          })
        );
      }
    }
  );
};

module.exports.getById = function (req, res, next) {
  var s_data = { user_id: mongoose.Types.ObjectId(req.body.user_id) };
  var project = {
    _id: "$_id",
    aadhar_front: "$aadhar_front",
    aadhar_back: "$aadhar_back",
    pancard: "$pancard",
    status: "$status",
    created_at: "$created_at",
    created_by: "$created_by",
    updated_at: "$updated_at",
    updated_by: "$updated_by",
  };
  Documents.aggregate(
    [{ $match: s_data }, { $project: project }],
    async function (err, data) {
      if (data && data.length > 0) {
        await data
          .reduce(function (promiesRes, row, index) {
            return promiesRes.then(function (data_d) {
              return new Promise(async function (resolve, reject) {
                if (row.aadhar_front && row.aadhar_front.length > 0) {
                  row.aadhar_front = await userHelper.documentImage(
                    row.aadhar_front[0]
                  );
                }
                if (row.aadhar_back && row.aadhar_back.length > 0) {
                  row.aadhar_back = await userHelper.documentImage(
                    row.aadhar_back[0]
                  );
                }
                if (row.pancard && row.pancard.length > 0) {
                  row.pancard = await userHelper.documentImage(row.pancard[0]);
                }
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
            message: trans.lang("message.documents.not_found"),
          })
        );
      }
    }
  );
};


module.exports.aadhar = async function (req, res, next) {
  req.body.file_data = [
    {
      file_name: "aadhar_front",
      file_path: locals.documents_image.base_path,
      max_file: 1,
    },
    {
      file_name: "aadhar_back",
      file_path: locals.documents_image.base_path,
      max_file: 1,
    },
  ];

  const respUpload = await UploadHelper.uploadMultiFile(req, res);
  if (respUpload.error) {
    return res.json({ status: 0, message: "Something went wrong" });
  }

  const { user_id, mobile } = req.body;

  const aadharFrontFile = respUpload.files.aadhar_front?.[0];
  const aadharBackFile = respUpload.files.aadhar_back?.[0];

  if (!aadharFrontFile || !aadharBackFile) {
    return res.json({ status: 0, message: "Both Aadhaar images are required" });
  }

  const paramsFront = {
    Bucket: bucketName,
    Key: `aadhar_card/${aadharFrontFile.originalname}`,
    Body: aadharFrontFile.buffer,
    ContentType: aadharFrontFile.mimetype,
  };

  const paramsBack = {
    Bucket: bucketName,
    Key: `aadhar_card/${aadharBackFile.originalname}`,
    Body: aadharBackFile.buffer,
    ContentType: aadharBackFile.mimetype,
  };

  try {
    const [uploadFront, uploadBack] = await Promise.all([
      s3.send(new PutObjectCommand(paramsFront)),
      s3.send(new PutObjectCommand(paramsBack)),
    ]);

    const aadharData = new Aadhar({
      user_id,
      mobile,
      status: 0,
      aadhar_front: aadharFrontFile.originalname,
      aadhar_back: aadharBackFile.originalname,
      created_at: moment().valueOf(),
      updated_at: moment().valueOf(),
    });

    await aadharData.save();

    return next({
      status: 1,
      message: "Aadhaar card uploaded successfully",
    });
  } catch (error) {
    console.error("S3 Upload Error:", error);
    return res.json({ status: 0, message: "S3 upload failed" });
  }
};

module.exports.panCard = async function (req, res, next) {
  req.body.file_data = [
    {
      file_name: "pancard",
      file_path: locals.documents_image.base_path,
      max_file: 1,
    },
  ];
  const respUpload = await UploadHelper.uploadMultiFile(req, res);
  if (respUpload.error != undefined) {
    return res.json({ status: 0, message: "Something went wrong" });
  }
  const { user_id, mobile } = req.body;
  const params = {
    Bucket: bucketName,
    Key: `pan_card/${respUpload.files.pancard[0].originalname}`,
    Body: respUpload.files.pancard[0].buffer,
    ContentType: respUpload.files.pancard[0].mimetype,

  }
  const command = new PutObjectCommand(params)
  await s3.send(command)

  const panData = new PanCard({
    user_id: user_id,
    mobile: mobile,
    status: 0,
    pan_card: respUpload.files.pancard[0].originalname,
    created_at: moment().valueOf(),
    updated_at: moment().valueOf(),
  });
  panData.save(function (error, data) {
    if (error) {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: trans.lang("message.something_went_wrong"),
        })
      );
    } else {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.successStatus,
          message: trans.lang("message.panCard.success"),
        })
      );
    }
  });
};

// module.exports.bankAccount = async function (req, res, next) {
//   req.body.file_data = [
//     {
//       file_name: "bank",
//       file_path: locals.documents_image.base_path,
//       max_file: 1,
//     },
//   ];
//   const respUpload = await UploadHelper.uploadMultiFile(req, res);
//   if (respUpload.error != undefined) {
//     return res.json({ status: 0, message: "Something went wrong" });
//   }
//   const { user_id, bank_id, mobile, remark, reason } = req.body;
//   const params = {
//     Bucket: bucketName,
//     Key: `bank_account/${respUpload.files.bank[0].originalname}`,
//     Body: respUpload.files.bank[0].buffer,
//     ContentType: respUpload.files.bank[0].mimetype,

//   }
//   const command = new PutObjectCommand(params)
//   await s3.send(command)

//   const bankData = new BankAccountDocument({
//     user_id: user_id,
//     mobile: mobile,
//     bank_id: bank_id,
//     status: 0,
//     bank_image: respUpload.files.bank[0].originalname,
//     remark: remark,
//     reasons: reason,
//     created_at: moment().valueOf(),
//     updated_at: moment().valueOf(),
//   });

//   BankAccount.findOneAndUpdate({ _id: mongoose.Types.ObjectId(bank_id) }, { status: "pending" }, async function (err, data) {

//     if (err) {
//       return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: trans.lang('message.something_went_wrong') }))
//     }
//     if (!data) {
//       return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: trans.lang('message.something_went_wrong') }))
//     }
//     if (data) {
//       return next(UtilJs.generateNormalOutput({ status: ConstantJs.successStatus, message: trans.lang('message.update_success') }))
//     }
//     // const dd = await Game.findById(req.body._id);
//     // return next(UtilJs.generateOutput(dd,err))
//   });

//   bankData.save(function (error, data) {
//     if (error) {
//       return next(
//         UtilJs.generateNormalOutput({
//           status: ConstantJs.failStatus,
//           message: trans.lang("message.something_went_wrong"),
//         })
//       );
//     } else {
//       return next(
//         UtilJs.generateNormalOutput({
//           status: ConstantJs.successStatus,
//           message: trans.lang("message.panCard.success"),
//         })
//       );
//     }
//   });
// };


module.exports.bankAccount = async function (req, res, next) {
  try {
    req.body.file_data = [
      {
        file_name: "bank",
        file_path: locals.documents_image.base_path,
        max_file: 1,
      },
    ];

    const respUpload = await UploadHelper.uploadMultiFile(req, res);
    if (respUpload.error) {
      return next(UtilJs.generateNormalOutput({ status: 0, message: "Something went wrong" }));
    }

    const { user_id, bank_id, mobile, remark, reason } = req.body;

    const params = {
      Bucket: bucketName,
      Key: `bank_account/${respUpload.files.bank[0].originalname}`,
      Body: respUpload.files.bank[0].buffer,
      ContentType: respUpload.files.bank[0].mimetype,
    };

    const command = new PutObjectCommand(params);
    await s3.send(command);

    const bankData = new BankAccountDocument({
      user_id: user_id,
      mobile: mobile,
      bank_id: bank_id,
      status: 0,
      bank_image: respUpload.files.bank[0].originalname,
      remark: remark,
      reasons: reason,
      created_at: moment().valueOf(),
      updated_at: moment().valueOf(),
    });

    const updatedBank = await BankAccount.findOneAndUpdate(
      { _id: mongoose.Types.ObjectId(bank_id) },
      { status: "pending" },
      { new: true }
    );

    console.log("updatedBank",updatedBank)

    if (!updatedBank) {
      return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: trans.lang('message.something_went_wrong') }));
    }

    await bankData.save();
    
    return next(UtilJs.generateNormalOutput({
      status: ConstantJs.successStatus,
      message: trans.lang("message.panCard.success"),
    }));

  } catch (error) {
    return next(UtilJs.generateNormalOutput({
      status: ConstantJs.failStatus,
      message: trans.lang("message.something_went_wrong"),
    }));
  }
};


