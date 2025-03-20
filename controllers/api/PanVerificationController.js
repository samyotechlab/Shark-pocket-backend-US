const PanVerification = require("../../models/api/PanVerification");

exports.PanVerification = function (req, res, next) {
  PanVerification.PanVerifications(req, res, function (data) {
    res.send(data);
  });
};

exports.ManualPanVerification = function (req, res, next) {
  PanVerification.ManualPanVerifications(req, res, function (data) {
    res.send(data);
  });
};


exports.getPandetailsByUserId = function (req, res, next) {
  PanVerification.GetPanDocumentByUserId(req, res, function (data) {
    res.send(data);
  });
}