const mongoose = require('mongoose');
const GamePoints = require('../schemas/GamePoints.js');
const CommonHelper = require('../../helpers/CommonHelper');
const ConstantJs = require('../../helpers/Constant.js')
const UtilJs = require('../../helpers/Util.js');
const moment = require("moment");

module.exports.getDataByGameId = function (req, res, next) {
    var s_data = { game_id: mongoose.Types.ObjectId(req.body.game_id) };
    GamePoints.aggregate([
        { $match: s_data },
    ], async function (err, data) {
        if (data && data.length > 0) {
            await data.reduce(function (promiesRes, row, index) {
                return promiesRes.then(function (data_d) {
                    return new Promise(async function (resolve, reject) {
                        row.created_at = moment(row.created_at).format('DD-MM-YYYY');
                        row.updated_at = moment(row.updated_at).format('DD-MM-YYYY');
                        resolve(row);
                    });
                });
            }, Promise.resolve(null)).then(function (arrayOfResults) {
                return next(UtilJs.generateOutput(data[0], err));
            });
        }
        else {
            return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: "Something Went Wrong" }))
        }
    });
};