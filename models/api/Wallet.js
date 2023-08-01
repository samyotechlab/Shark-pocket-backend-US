const mongoose = require('mongoose');
const Wallet = require('../schemas/Wallet.js');
const User = require('../schemas/User.js');
const WalletValidators = require('./validators/WalletValidators.js');
const CommonHelper = require('../../helpers/CommonHelper.js');
const UploadHelper = require('../../helpers/UploadHelper');
const userHelper = require('../../helpers/UserHelper');
const ConstantJs = require('../../helpers/Constant.js')
const UtilJs = require('../../helpers/Util.js');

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


module.exports.store = async function (req, res, next) {
    const isValid = WalletValidators.store(req.body);
    if (isValid.fails()) {
       return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:CommonHelper.errorsValidate(isValid.errors.errors)}));
    }
    const walletData = new Wallet({
        user_id: req.body.user_id,
        transaction_amount : req.body.transaction_amount,
        type : 1,
        transaction_note : ConstantJs.transaction_note,
        transaction_id : CommonHelper.generateCode(),
        status: ConstantJs.activeStatus,
        created_at: moment.utc().valueOf(),
        updated_at: moment.utc().valueOf(),
    });
    
    walletData.save(async (error, data)=> {
        if (error) {
            return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.something_went_wrong')}))
        } else {
            await User.updateOne(
                { _id: req.body.user_id },
                { $inc: { total_balance:  Number(req.body.transaction_amount) } }
             )
            return next(UtilJs.generateNormalOutput({status:ConstantJs.successStatus,message:trans.lang('message.wallet.add_success')}))
        }
    });
    
};

module.exports.list = async function (req,res, next) {
    let page = (req.body.page !== undefined && req.body.page !== '') ? req.body.page : 1;
    let perPage = locals.pages;
    let start = parseInt(page * perPage) - perPage;

    var s_data = {
        user_id: mongoose.Types.ObjectId(req.body.user_id)
    };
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
        { $match: s_data },
        { $sort: { _id: -1 } },
        { $skip: Number(start) },
        { $limit: Number(perPage) },
        { $project: project },
    ], async function (err, data) {
        let total = await Wallet.aggregate([
            { $match: s_data },
            { $project: project },
        ]);       
        total = total ? total.length : 0;
        console.log("daataa-----",data)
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
                return next({ status: 1, message: trans.lang('message.loaded_success'),data:data, totalRecords: total });
            });
        }
        else{
            return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.wallet.not_found')}))
        }
    });
}