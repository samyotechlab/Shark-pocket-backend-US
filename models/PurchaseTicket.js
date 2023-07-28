const mongoose = require('mongoose');
const PurchaseTicket = require('./schemas/PurchaseTicket');
const CommonHelper = require('../helpers/CommonHelper.js');
const ConstantJs = require('../helpers/Constant.js')
const UtilJs = require('../helpers/Util.js');
const { use } = require('../routes/api');


module.exports.getByTicketId = function (req,res, next) {
    var s_data = {ticket_id: mongoose.Types.ObjectId(req.body.ticket_id)};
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
    PurchaseTicket.aggregate([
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
module.exports.getByUserId = function (req,res, next) {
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
    PurchaseTicket.aggregate([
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