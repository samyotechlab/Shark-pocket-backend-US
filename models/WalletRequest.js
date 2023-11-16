const mongoose = require('mongoose');
const WalletRequest = require('./schemas/WalletRequest.js');
const User = require('./schemas/User.js');
const ConstantJs = require('../helpers/Constant.js')
const UtilJs = require('../helpers/Util.js');

module.exports.list = async function (req,res, next) {
    let page = (req.body.page !== undefined && req.body.page !== '') ? req.body.page : 1;
    let perPage = locals.pages;
    let start = parseInt(page * perPage) - perPage;

    var s_data = {
        
    };
    var project = {
        "_id": "$_id",
        "user_id": "$user_id",
        "user_name": "$_user.name",
        "user_mobile": "$_user.mobile",
        "amount": "$amount",
        "status": "$status",
        "created_at": "$created_at",
    };
    WalletRequest.aggregate([
        { $lookup: { from: "users", localField: "user_id", foreignField: "_id", as: "_user" } },
        { $unwind: { "path": "$_user", "preserveNullAndEmptyArrays": false } },
        { $match: s_data },
        { $sort: { created_at: -1 } },
        { $skip: Number(start) },
        { $limit: Number(perPage) },
        { $project: project },
    ], async function (err, data) {
        let total = await WalletRequest.aggregate([
            { $match: s_data },
            { $project: project },
        ]);       
        total = total ? total.length : 0;
        if(data && data.length > 0){
            await data.reduce(function (promiesRes, row, index) {
                return promiesRes.then(function (data_d) {
                    return new Promise(async function (resolve, reject) {
                        row.created_at = moment(row.created_at).format('DD-MM-YYYY hh:mm:ss');
                        row.updated_at = moment(row.updated_at).format('DD-MM-YYYY hh:mm:ss');
                        resolve(row);
                    });
                });
            }, 
            Promise.resolve(null)).then(function (arrayOfResults) {
                return next({ status: 1, message: trans.lang('message.loaded_success'),data:data, totalRecords: total});
            });
        }
        else{
            return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.loaded_success'), totalRecords: 0}))
        }
    });
}

module.exports.getById = function (_id,next) {
    var s_data = {_id: mongoose.Types.ObjectId(_id)};
    var project = {
        "_id": "$_id",
        "user_id": "$user_id",
        "userName": "$_user.name",
        "amount": "$amount",
        "created_at": "$created_at",
    };
    WalletRequest.aggregate([
        { $lookup: { from: "users", localField: "user_id", foreignField: "_id", as: "_user" } },
        { $unwind: { "path": "$_user", "preserveNullAndEmptyArrays": false } },
        { $match: s_data },
        { $project: project },
    ], async function (err, data) {
            if(data && data.length > 0){
                await data.reduce(function (promiesRes, row, index) {
                    return promiesRes.then(function (data_d) {
                        return new Promise(async function (resolve, reject) {
                            row.created_at = moment(row.created_at).format('DD-MM-YYYY');
                            resolve(row);
                        });
                    });
                }, Promise.resolve(null)).then(function (arrayOfResults) {
                    return next(UtilJs.generateOutput(data[0],err));
                });
            }
    });
};

module.exports.reject = async function (req,res, next) {
   
    const WalletRequestData = {
        _id :req.body._id,
        user_id :req.body.user_id,
        amount:req.body.amount,
        status: ConstantJs.walletRequestedReject,
        updated_at: moment.utc().valueOf(),
    }
    WalletRequest.findOneAndUpdate({_id: mongoose.Types.ObjectId(req.body._id)}, WalletRequestData,async function (err, data) {

        if (err) {
            return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.something_went_wrong')}))
        }
        if (!data) {
            return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.something_went_wrong')}))
        }
        if(data){
            await User.updateOne(
                { _id: mongoose.Types.ObjectId(WalletRequestData.user_id) },
                { $inc: { total_balance:  +Number(WalletRequestData.amount) } }
            )
            return next(UtilJs.generateNormalOutput({status:ConstantJs.successStatus,message:trans.lang('message.walletRequest.reject')}))
        }
    });
};
