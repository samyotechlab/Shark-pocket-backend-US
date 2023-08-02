const mongoose = require('mongoose');
const Wallet = require('./schemas/Wallet.js');
const User = require('./schemas/User.js');
const ConstantJs = require('../helpers/Constant.js')
const UtilJs = require('../helpers/Util.js');

module.exports.getById = function (id) {
    return new Promise(function (resolve, reject) {
        User.findOne().where({ _id: mongoose.Types.ObjectId(id) }).then(async function (data, err) {
            if (!data) {
                resolve(data); return;
            }
            resolve(data);
        });
    });
};

module.exports.list = async function (req,res, next) {
    let page = (req.body.page !== undefined && req.body.page !== '') ? req.body.page : 1;
    let perPage = locals.pages;
    let start = parseInt(page * perPage) - perPage;
    var s_data = {
        user_id: mongoose.Types.ObjectId(req.body.user_id)
    };
    if (req.query.search.value) {
        var regex = new RegExp(req.query.search.value, "i")
        s_data = {
            $or: [
                { 'employee_id': regex }, { 'name': regex },
            ]
        };
    }


    const amount = await this.getById(req.body.user_id);
    var project = {
        "_id": "$_id",
        "user_id": "$user_id",
        "game_id": "$game_id",
        "ticket_id": "$ticket_id",
        "transaction_amount": "$transaction_amount",
        "type": "$type",
        "transaction_note": "$transaction_note",
        "transaction_id": "$transaction_id",
        "type": "$type",
        "status": "$status",
        "created_at": "$created_at",
        "updated_at": "$updated_at",
    };
    Wallet.aggregate([
        { $sort: { _id: -1 } },
        { $skip: Number(start) },
        { $limit: Number(perPage) },
        { $match: s_data },
        { $project: project },
    ], async function (err, data) {
        let total = await Wallet.aggregate([
            { $match: s_data },
            { $project: project },
        ]);       
        total = total ? total.length : 0;
        if(data && data.length > 0){
            await data.reduce(function (promiesRes, row, index) {
                return promiesRes.then(function (data_d) {
                    return new Promise(async function (resolve, reject) {
                        row.created_at = moment(row.created_at).format('DD-MM-YYYY');
                        row.updated_at = moment(row.updated_at).format('DD-MM-YYYY');
                        resolve(row);
                    });
                });
            }, 
            Promise.resolve(null)).then(function (arrayOfResults) {
                return next({ status: 1, message: trans.lang('message.loaded_success'),data:data, totalRecords: total,totalAmount:amount.total_balance });
            });
        }
        else{
            return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.wallet.not_found')}))
        }
    });
}