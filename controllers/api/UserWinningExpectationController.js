const UserWinningExpectationModel = require("../../models/api/UserWinningExpectation");
module.exports.add = async function (req, res, next) {
    const result = await UserWinningExpectationModel.add(req.body);
    res.status(result.status === "success" ? 201 : 500).json(result);
  };

  module.exports.edit = async function (req, res, next) {
    const { user_id, game_id } = req.params;
    const result = await UserWinningExpectationModel.edit(user_id, game_id, req.body);
    res.status(result.status === "success" ? 200 : 500).json(result);
  };


  module.exports.get = async function (req, res, next) {
    const { user_id, game_id } = req.params;
    const result = await UserWinningExpectationModel.get(user_id, game_id);
    res.status(result.status === "success" ? 200 : 500).json(result);
  };