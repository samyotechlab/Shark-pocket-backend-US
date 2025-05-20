const AadharVerification = require("../../models/api/AadharVerification");

exports.AadharVerificationSendOtp = function (req, res, next) {
  AadharVerification.AadharVerificationSendOtp(req, res, function (data) {
    res.send(data);
  });
};

exports.AadharVerificationVerifyOtp = function (req, res, next) {
  AadharVerification.AadharVerificationVerifyOtp(req, res, function (data) {
    res.send(data);
  });
};

exports.ManualAadharVerification = function (req, res, next) {
  AadharVerification.ManualAadharVerification(req, res, function (data) {
    res.send(data);
  });
};

exports.AadharVerifcationConfirmation = function (req, res, next) {
  AadharVerification.AadharVerificationConfirmation(req, res, function (data) {
    res.send(data);
  });
}

exports.AadharVerificationRejection = function (req, res, next) {
  AadharVerification.AadharVerificationRejection(req, res, function (data) {
    res.send(data);
  });
}
exports.getAadharDetailsByUserId = function (req, res, next) {
  AadharVerification.getAadharDetailsByUserId(req, res, function (data) {
    res.send(data);
  });
}
