const mongoose = require('mongoose');
const GameScore = require('../schemas/GameScore.js');
const GameScoreValidator = require('./validators/GameScoreValidator');
const CommonHelper = require('../../helpers/CommonHelper.js');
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
                    return next(UtilJs.generateOutput(data,err));
                });
            }
            else{
            return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.something_went_wrong')}))
            }
    });
};