const TaxInvoice = require("../../models/api/TaxInvoice.js");
module.exports.taxInvoice = async function (req, res, next) {
  TaxInvoice.taxInvoice(req, res, function (data) {
    res.send(data);
  });
};

module.exports.list = async function (req, res, next) {
  TaxInvoice.list(req, res, function (data) {
    res.send(data);
  });
};

module.exports.generatePdf = async function (req, res, next) {
  TaxInvoice.generatePdf(req, res, function (data) {
    res.send(data);
  });
};
