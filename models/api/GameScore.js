const mongoose = require('mongoose');
const GameScore = require('../schemas/GameScore.js');
const GameScoreValidator = require('./validators/GameScoreValidator');
const CommonHelper = require('../../helpers/CommonHelper.js');
const UserHelper = require('../../helpers/UserHelper.js');
const ConstantJs = require('../../helpers/Constant.js')
const UtilJs = require('../../helpers/Util.js');

module.exports.getById = (user_id,ticket_id) => {
    return new Promise(function (resolve, reject) {
        GameScore.findOne({ user_id: mongoose.Types.ObjectId(user_id), ticket_id:mongoose.Types.ObjectId(ticket_id)}, async function (err, data) {
            if(data){
                return resolve({
                    "data":data,
                    "flag":true
                });
            }
            return resolve({
                "data":data,
                "flag":false
            });
        }).sort({created_at: -1});
    }
    );
};

module.exports.getCountByUserIdAndTicketId = (user_id,ticket_id) => {
    return new Promise(function (resolve, reject) {
        GameScore.count({ user_id: mongoose.Types.ObjectId(user_id), ticket_id:mongoose.Types.ObjectId(ticket_id), is_played: 0}, async function (err, data) {
            return resolve(data ? data : 0);
        });
    }
    );
};

module.exports.getPlayedCountByUserIdAndTicketId = (user_id,ticket_id) => {
    return new Promise(function (resolve, reject) {
        GameScore.count({ user_id: mongoose.Types.ObjectId(user_id), ticket_id:mongoose.Types.ObjectId(ticket_id), is_played: 1}, async function (err, data) {
            return resolve(data ? data : 0);
        });
    }
    );
};

module.exports.updateScoreByUserIdAndTicketId = (user_id,ticket_id) => {
    return new Promise(function (resolve, reject) {
        GameScore.updateMany({ user_id: mongoose.Types.ObjectId(user_id), ticket_id:mongoose.Types.ObjectId(ticket_id), is_played: 0}, {is_played:1}, async function (err, data) {
            return resolve(data);
        });
    }
    );
};

module.exports.store = async function (req, res, next) {
    const isValid = GameScoreValidator.store(req.body);
    if (isValid.fails()) {
       return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:CommonHelper.errorsValidate(isValid.errors.errors)}));
    }
    const GameScoreData = new GameScore({
        user_id: req.body.user_id,
        ticket_id: req.body.ticket_id,
        game_id: req.body.game_id,
        score: req.body.score,
        time_lapse: req.body.time_lapse,
        wrong_selection: req.body.wrong_selection,
        right_selection: req.body.right_selection,
        prime_number: req.body.prime_number,
        pair_first_number: req.body.pair_first_number,
        pair_second_number: req.body.pair_second_number,
        status:ConstantJs.activeStatus,
        created_at: moment.utc().valueOf(),
        updated_at: moment.utc().valueOf(),

    });

    GameScoreData.save(function (error, data) {
        if (error) {
            return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.something_went_wrong')}))
        } else {
            return next(UtilJs.generateNormalOutput({status:ConstantJs.successStatus,message:trans.lang('message.gameScore.add_success')}))

        }
    });
};

module.exports.getAllScoreOfUser = function (req,res, next) {
    var s_data = {user_id: mongoose.Types.ObjectId(req.body.user_id)};
    var project = {
        "_id": "$_id",
        "user_id": "$user_id",
        "game_id": "$game_id",
        "ticket_id": "$ticket_id",
        "ticket_price": "$ticket_price",
        "entries": "$entries",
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
                    return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.gameScore.not_found')}));
                });
            }
            else{
            return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.something_went_wrong')}))
            }
    });
};

module.exports.getByDate = function (req,res, next) {
    let s_data = {};
    console.log(req.body.start_date,"startDate")
    console.log(req.body.end_date,"endDate")

    if (req.body.start_date && req.body.start_date != '' && req.body.end_date && req.body.end_date != '') {
        var start_date = moment(req.body.start_date, 'DD-MM-YYYY').startOf('day').format('x');
        var end_date = moment(req.body.end_date, 'DD-MM-YYYY').endOf('day').format('x');
        let obj = { $and: [{ created_at: { $gte: parseInt(start_date) } }, { created_at: { $lte: parseInt(end_date) } }]};
        console.log(obj,"obj")
        
        s_data = Object.assign(s_data,obj)
        console.log(s_data,"s_data")
    }
    var project = {
        "_id": "$_id",
        "ticket_id": "$ticket_id",
        "ticketTitle": "$_ticket.title",
        "ticketPrice": "$_ticket.price",
        "ticketPurchase": "$_ticket.created_at",
        "gameTitle": "$_game.title",
        "game_id": "$game_id",
        "userName": "$_user.name",
        "userAvatar": "$_user.avatar",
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
        { $lookup: { from: "users", localField: "user_id", foreignField: "_id", as: "_user" } },
        { $unwind: { "path": "$_user", "preserveNullAndEmptyArrays": false } },
        { $match: s_data },
        { $project: project },
        { $sort: { "score": -1} },
    ], async function (err, data) {
        console.log(data,"data-----")
        if (data.length > 0) {
            let total = await GameScore.aggregate([
                { $sort: { "_id": -1 } },
                { $project: project },
                { $match: s_data },
            ]);
            total = total ? total.length : 0;
            await data.reduce(function (promiesRes, row, index) {
                        return promiesRes.then(function (data_d) {
                            return new Promise(async function (resolve, reject) {
                                console.log(row,"row---------")
                                if (row.userAvatar && row.userAvatar.length > 0) {
                                    row.userAvatar = await UserHelper.userAvatar(row.userAvatar[0]);
                                }
                                if( row.userAvatar && row.userAvatar == ''){
                                    row.userAvatar = ""
                                }
                                row.created_at = moment(row.created_at).format('DD-MM-YYYY');
                                row.updated_at = moment(row.updated_at).format('DD-MM-YYYY');
                                resolve(row);
                            });
                        });
                        
                    }, Promise.resolve(null)).then(function (arrayOfResults) {
                        return next(UtilJs.generateOutput(data,err,total));

                    });
            // return next({ status: 1, message: trans.lang('message.loaded_success'), data: data,totalRecords:total});
        }
    });
};

module.exports.getByGameId = function (req,res, next) {
    var s_data = {game_id: mongoose.Types.ObjectId(req.body.game_id)};
    var project = {
        "_id": "$_id",
        "user_id": "$user_id",
        "user_name": "$_user.name",
        "user_avatar": "$_user.avatar",
        "game_id": "$game_id",
        "ticket_id": "$ticket_id",
        "ticket_price": "$ticket_price",
        "entries": "$entries",
        "status": "$status",
        "score": "$score",
        "created_at": "$created_at",
        "updated_at": "$updated_at",
    };
    GameScore.aggregate([
        { $lookup: { from: "users", localField: "user_id", foreignField: "_id", as: "_user" } },
        { $unwind: { "path": "$_user", "preserveNullAndEmptyArrays": true } },
        { $match: s_data },
        { $project: project },
        { $sort : {score:-1} }
    ], async function (err, data) {
        console.log(data,"data-------")
            if(data && data.length > 0){
                await data.reduce(function (promiesRes, row, index) {
                    return promiesRes.then(function (data_d) {
                        return new Promise(async function (resolve, reject) {
                            if (row.user_avatar && row.user_avatar.length > 0) {
                                row.user_avatar = await UserHelper.userAvatar(row.user_avatar[0]);
                            }
                            // else{
                            //     row.user_avatar = '';
                            // }
                            row.created_at = moment(row.created_at).format('DD-MM-YYYY');
                            row.updated_at = moment(row.updated_at).format('DD-MM-YYYY');
                            resolve(row);
                        });
                    });
                }, Promise.resolve(null)).then(function (arrayOfResults) {
                    return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.gameScore.not_found')}));
                });
            }
            else{
            return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.gameScore.not_found')}))
            }
    });
};