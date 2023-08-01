const mongoose = require('mongoose');
const GameScore = require('./schemas/GameScore.js');
const CommonHelper = require('../helpers/CommonHelper.js');
const ConstantJs = require('../helpers/Constant.js')
const UtilJs = require('../helpers/Util.js');

module.exports.getById = function (req,res, next) {
    var s_data = {game_id: mongoose.Types.ObjectId(req.body.game_id)};
    var project = {
        "_id": "$_id",
        "user_id": "$user_id",
        "ticket_id": "$ticket_id",
        "score": "$score",
        "time_lapse": "$time_lapse",
        "status": "$status",
        "created_at": "$created_at",
        "updated_at": "$updated_at",
    };
    GameScore.aggregate([
        { $match: s_data },
        { $project: project },
    ], async function (err, data) {
            if(data && data.length > 0){
                await data.reduce(function (promiesRes, row, index) {
                    return promiesRes.then(function (data_d) {
                        return new Promise(async function (resolve, reject) {
                            row.created_at = moment(row.created_at).format('DD-MM-YYYY');
                            row.updated_at = moment(row.updated_at).format('DD-MM-YYYY');
                            resolve(row);
                        });
                    });
                }, Promise.resolve(null)).then(function (arrayOfResults) {
                    return next(UtilJs.generateOutput(data,err));
                });
            }
            else{
            return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.gameScore.not_found')}))
            }
    });
};
module.exports.getByUserId = function (req,res, next) {
    var s_data = {user_id: mongoose.Types.ObjectId(req.body.user_id)};
    var project = {
        "_id": "$_id",
        "ticket_id": "$ticket_id",
        "ticketTitle": "$_ticket.title",
        "ticketPrice": "$_ticket.price",
        "ticketPurchase": "$_ticket.created_at",
        "gameTitle": "$_game.title",
        "game_id": "$game_id",
        "score": "$score",
        "time_lapse": "$time_lapse",
        "status": "$status",
        "created_at": "$created_at",
        "updated_at": "$updated_at",
    };
    GameScore.aggregate([
        { $lookup: { from: "tickets", localField: "ticket_id", foreignField: "_id", as: "_ticket" } },
        { $unwind: { "path": "$_ticket", "preserveNullAndEmptyArrays": false } },
        { $lookup: { from: "games", localField: "game_id", foreignField: "_id", as: "_game" } },
        { $unwind: { "path": "$_game", "preserveNullAndEmptyArrays": false } },
        { $match: s_data },
        { $project: project },
    ], async function (err, data) {
            if(data && data.length > 0){
                await data.reduce(function (promiesRes, row, index) {
                    return promiesRes.then(function (data_d) {
                        return new Promise(async function (resolve, reject) {
                            row.created_at = moment(row.created_at).format('DD-MM-YYYY');
                            row.updated_at = moment(row.updated_at).format('DD-MM-YYYY');
                            row.ticketPurchase = moment(row.ticketPurchase).format('DD-MM-YYYY');
                            resolve(row);
                        });
                    });
                }, Promise.resolve(null)).then(function (arrayOfResults) {
                    return next(UtilJs.generateOutput(data,err));
                });
            }
            else{
            return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.gameScore.not_found')}))
            }
    });
};