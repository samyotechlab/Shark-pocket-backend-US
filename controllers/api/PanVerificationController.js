const PanVerification = require("../../models/api/PanVerification");

exports.PanVerification = function (req, res, next) {
  PanVerification.PanVerifications(req, res, function (data) {
    res.send(data);
  });
};
