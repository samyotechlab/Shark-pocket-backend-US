const FinalScore = require("../../models/api/FinalScore");

module.exports.finalscore = async function (req, res, next) {
  FinalScore.finalscore(req, res, function (data) {
    res.send(data);
  });
};
