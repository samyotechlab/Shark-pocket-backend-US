const mongoose = require("mongoose");

const TaxInvoice = require("./schemas/TaxInvoice.js");
const UtilJs = require("../helpers/Util.js");
const ConstantJs = require("../helpers/Constant.js");
const fs = require("fs");
const pdf = require("pdf-creator-node");
const path = require("path");
module.exports.list = function (req, res, next) {
  var s_data = {};
  var project = {
    _id: "$_id",
    wallet_id: "$wallet_id",
    users_id: "$user_id",
    status: "$status",
    name: "$_users.name",
    transaction_id: "$_wallets.transaction_id",
    transaction_amount: "$_wallets.transaction_amount",
    created_at: "$created_at",
    updated_at: "$updated_at",
  };
  TaxInvoice.aggregate(
    [
      {
        $lookup: {
          from: "wallets",
          localField: "wallet_id",
          foreignField: "_id",
          as: "_wallets",
        },
      },
      { $unwind: { path: "$_wallets", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "users",
          localField: "user_id",
          foreignField: "_id",
          as: "_users",
        },
      },
      { $unwind: { path: "$_users", preserveNullAndEmptyArrays: true } },
      { $project: project },
    ],
    async function (err, data) {
      let total = await TaxInvoice.aggregate([{ $project: project }]);
      total = total ? total.length : 0;
      if (data && data.length > 0) {
        await data
          .reduce(function (promiesRes, row, index) {
            return promiesRes.then(function (data_d) {
              return new Promise(async function (resolve, reject) {
                row.created_at = moment(row.created_at).format("DD-MM-YYYY");
                row.updated_at = moment(row.updated_at).format("DD-MM-YYYY");
                row.actual_amt = (row.transaction_amount * 100) / 128;
                row.gst_amt = row.transaction_amount - row.actual_amt;
                resolve(row);
              });
            });
          }, Promise.resolve(null))
          .then(function (arrayOfResults) {
            return next({
              status: ConstantJs.successStatus,
              message: trans.lang("message.loaded_success"),
              data: data,
              totalRecords: total,
            });
          });
      }
    }
  );
};

module.exports.taxInvoiceById = async (req, res, next) => {
  console.log("helooo");
  const id = req.params.id;
  const s_data = { _id: mongoose.Types.ObjectId(id) };
  console.log("s_data", s_data);
  try {
    const project = {
      _id: "$_id",
      wallet_id: "$wallet_id",
      users_id: "$user_id",
      status: "$status",
      file: "$file_path",
      created_at: "$created_at",
      updated_at: "$updated_at",
    };
    TaxInvoice.aggregate(
      [{ $project: project }, { $match: s_data }],
      async function (err, data) {
        console.log("data", data);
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
              return next({
                status: 1,
                message: trans.lang("message.loaded_success"),
                data: data[0],
              });
            });
        }
      }
    );
  } catch (error) {
    console.error(error);
    return UtilJs.generateNormalOutput({
      status: ConstantJs.failStatus,
      message: "An error occurred while generating the PDF",
    });
  }
};

module.exports.generatePdf = async (req, res, next) => {
  const id = req.params.id;
  const s_data = { wallet_id: mongoose.Types.ObjectId(id) };
  const options = { format: "A4", orientation: "portrait", border: "10mm" };
  const html = fs.readFileSync(
    path.join(__dirname, "../views/invoice/invoice.ejs"),
    "utf-8"
  );

  const filename = `${Math.random()}_doc.pdf`;
  const pdfPath = path.join(__dirname, "../docs/", filename);

  console.log("path", pdfPath);
  try {
    const project = {
      _id: "$_id",
      wallet_id: "$wallet_id",
      users_id: "$user_id",
      status: "$status",
      name: "$_users.name",
      transaction_id: "$_wallets.transaction_id",
      transaction_amount: "$_wallets.transaction_amount",
      created_at: "$created_at",
      updated_at: "$updated_at",
    };

    TaxInvoice.aggregate(
      [
        {
          $lookup: {
            from: "wallets",
            localField: "wallet_id",
            foreignField: "_id",
            as: "_wallets",
          },
        },
        { $unwind: { path: "$_wallets", preserveNullAndEmptyArrays: false } },
        {
          $lookup: {
            from: "users",
            localField: "user_id",
            foreignField: "_id",
            as: "_users",
          },
        },
        { $unwind: { path: "$_users", preserveNullAndEmptyArrays: false } },
        { $project: project },
        { $match: s_data },
      ],
      async (err, data) => {
        const processedData = data.map((row) => {
          row.created_at = moment(row.created_at).format("DD-MM-YYYY");
          row.updated_at = moment(row.updated_at).format("DD-MM-YYYY");
          row.actual_amt = (row.transaction_amount * 100) / 128;
          row.gst_amt = row.transaction_amount - row.actual_amt;
          return row;
        });
        let array = [];
        processedData.forEach((d) => {
          const prod = {
            name: d.name,
            transaction_id: d.transaction_id,
            transaction_amount: d.transaction_amount,
            actual_amt: d.actual_amt,
            gst_amt: d.gst_amt,
            created_at: d.created_at,
          };
          array.push(prod);
        });

        const obj = {
          prodlist: array,
        };

        const document = {
          html,
          data: {
            products: obj,
          },
          // path: pdfPath,
          path: pdfPath,
        };
        console.log("documnets", document);
        await pdf.create(document, options);

        const invoiceRecord = {
          // file_path: pdfPath,
          file_path: filename,
          status: 1,
          updated_at: moment.utc().valueOf(),
        };
        const invoiceData = await TaxInvoice.findOneAndUpdate(
          { _id: data[0]._id },
          invoiceRecord
        );
        console.log("data", invoiceData);
        if (invoiceData) {
          return next({
            status: 1,
            message: "pdf Generated Successfully",
            // file_path: pdfPath,
            file_path: pdfPath,
          });
        }
      }
    );
  } catch (error) {
    console.error(error);
    return UtilJs.generateNormalOutput({
      status: ConstantJs.failStatus,
      message: "An error occurred while generating the PDF",
    });
  }
};
