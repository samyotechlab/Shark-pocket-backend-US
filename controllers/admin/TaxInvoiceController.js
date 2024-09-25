const TaxInvoice = require("../../models/TaxInvoice.js");
module.exports.list = async function (req, res, next) {
  TaxInvoice.list(req, res, function (data) {
    res.send(data);
  });
};
module.exports.taxInvoiceById = async function (req, res, next) {
  TaxInvoice.taxInvoiceById(req, res, function (data) {
    res.send(data);
  });
};
module.exports.generatePdf = async function (req, res, next) {
  TaxInvoice.generatePdf(req, res, function (data) {
    res.send(data);
  });
};
