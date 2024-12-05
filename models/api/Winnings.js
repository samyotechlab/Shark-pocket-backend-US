const mongoose = require('mongoose');
const Winnings = require('../schemas/Winnings.js');
const Game = require('../../models/Game.js');
const CommonHelper = require('../../helpers/CommonHelper');
const User = require('../schemas/User.js');
const ConstantJs = require('../../helpers/Constant.js');
const UtilJs = require('../../helpers/Util.js');

module.exports.list = async function (req, res, next) {
    let page = (req.body.page !== undefined && req.body.page !== '') ? req.body.page : 1;
    let perPage = locals.pages;
    let start = parseInt(page * perPage) - perPage;

    var s_data = {
        user_id: mongoose.Types.ObjectId(req.body.user_id),
    };

    console.log("S__data",s_data)
    var project = {
        "_id": "$_id",
        "user_id": "$user_id",
        "game_id": { $ifNull: ["$game_id", null] },
        "gameTitle": "",
        "winning_amount": "$winning_amount",
        "user_amount": "$user_amount",
        "type": "$type",
        "tds": "$tds",
        "status": "$status",
        "created_at": "$created_at",
    };
    Winnings.aggregate([
        { $sort: { created_at: -1 } },
        { $skip: Number(start) },
        { $limit: Number(perPage) },
        // { $lookup: { from: "games", localField: "game_id", foreignField: "_id", as: "_game" } },
        // { $unwind: { "path": "$_game", "preserveNullAndEmptyArrays": false } },
        { $match: s_data },
        { $project: project },
    ], async function (err, data) {
        console.log("data",data)
        let total = await Winnings.aggregate([
            { $match: s_data },
            { $project: project },
        ]);
        total = total ? total.length : 0;
        if (data && data.length > 0) {
            await data.reduce(function (promiesRes, row, index) {
                return promiesRes.then(function (data_d) {
                    return new Promise(async function (resolve, reject) {
                        row.created_at = moment(row.created_at).format('DD-MM-YYYY hh:mm:ss');
                        console.log(row, "row----")
                        if (row.game_id) {
                            const gameDetails = await Game.getAllById(row.game_id);
                            row.gameTitle = gameDetails.title;
                        }
                        resolve(row);
                    });
                });
            },
                Promise.resolve(null)).then(function (arrayOfResults) {
                    return next({ status: 1, message: trans.lang('message.loaded_success'), data: data, totalRecords: total });
                });
        }
        else {
            return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: trans.lang('message.loaded_success'), totalRecords: 0 }))
        }
    });
}