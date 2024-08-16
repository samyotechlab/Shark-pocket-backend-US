const GameRule = require("../../models/GameRule");

module.exports.list = async function (req, res, next) {
  GameRule.list(req, res, function (data) {
    res.send(data);
  });
};

// module.exports.storenumberseletion = async function (req, res, next) {
//   GameRule.storenumberseletion(req, res, function (data) {
//     res.send(data);
//   });
// };

// module.exports.storenegativepoint = async function (req, res, next) {
//   GameRule.storenegativepoint(req, res, function (data) {
//     res.send(data);
//   });
// };

// module.exports.supernumberstore = async function (req, res, next) {
//   GameRule.supernumberstore(req, res, function (data) {
//     res.send(data);
//   });
// };
// module.exports.storebonuspoint = async function (req, res, next) {
//   GameRule.storebonuspoint(req, res, function (data) {
//     res.send(data);
//   });
// };
