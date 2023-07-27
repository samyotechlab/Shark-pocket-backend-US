const mongoose = require('mongoose');
const GameScore = require('../schemas/GameScore.js');
const PurchaseTicketValidator = require('./validators/PurchaseTicketValidator');
const CommonHelper = require('../../helpers/CommonHelper.js');
const ConstantJs = require('../../helpers/Constant.js')
const UtilJs = require('../../helpers/Util.js');

module.exports.getById = (user_id,ticket_id) => {
    return new Promise(function (resolve, reject) {
        console.log(user_id,"user_id")
        console.log(ticket_id,"ticket_id")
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