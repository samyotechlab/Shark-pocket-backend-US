const winningRangeModel = require("../../models/api/WinningRange");

module.exports.add = async function (req, res, next) {
   await winningRangeModel.addWinningRange(req.body,res);
  };

  module.exports.edit = async function (req, res, next) {
    const {game_id } = req.params;
    await winningRangeModel.updateWinningRange(game_id, req.body,res);
  };


  module.exports.get = async function (req, res, next) {
    const {  game_id } = req.params;
     await winningRangeModel.getWinningRange( game_id,res);
  };