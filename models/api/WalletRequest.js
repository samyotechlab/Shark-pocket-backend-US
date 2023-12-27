const mongoose = require('mongoose');
const WalletRequest = require('../schemas/WalletRequest.js');
const WalletRequestValidator = require('../validators/WalletRequestValidator.js');
const CommonHelper = require('../../helpers/CommonHelper');
const User = require('../schemas/User.js');
const ConstantJs = require('../../helpers/Constant.js');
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

    const isValid = WalletRequestValidator.store(req.body);
    if (isValid.fails()) {
        return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: CommonHelper.errorsValidate(isValid.errors.errors) }));
    }
    const WalletRequestData = new WalletRequest({
        user_id: req.body.user_id,
        amount: req.body.amount,
        paying_amount: 0,
        status: ConstantJs.walletRequestedPending,
        created_at: moment.utc().valueOf(),
    });
    const user = await this.getById(req.body.user_id);
    if (user) {
        if (user.total_earning >= WalletRequestData.amount) {
            WalletRequestData.save(async function (error, data) {
                if (error) {
                    return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: trans.lang('message.something_went_wrong') }))
                } else {
                    await User.updateOne(
                        { _id: mongoose.Types.ObjectId(WalletRequestData.user_id) },
                        { $inc: { total_earning: -Number(WalletRequestData.amount) } }
                    )
                    return next(UtilJs.generateNormalOutput({ status: ConstantJs.successStatus, message: trans.lang('message.walletRequest.success') }))
                }
            });
        }
        else {
            return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: trans.lang('message.walletRequest.no_amount') }))
        }
    } else {
        return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: trans.lang('message.user.not_found') }))
    }
};


module.exports.list = async function (req, res, next) {
    let page = (req.body.page !== undefined && req.body.page !== '') ? req.body.page : 1;
    let perPage = locals.pages;
    let start = parseInt(page * perPage) - perPage;

    var s_data = {
        user_id: mongoose.Types.ObjectId(req.body.user_id),
    };
    var project = {
        "_id": "$_id",
        "user_id": "$user_id",
        "amount": "$amount",
        "status": "$status",
        "created_at": "$created_at",
    };
    WalletRequest.aggregate([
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
        if (data && data.length > 0) {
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
                    return next({ status: 1, message: trans.lang('message.loaded_success'), data: data, totalRecords: total });
                });
        }
        else {
            return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: trans.lang('message.loaded_success'), totalRecords: 0 }))
        }
    });
}