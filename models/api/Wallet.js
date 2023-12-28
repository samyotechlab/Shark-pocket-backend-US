const mongoose = require('mongoose');
const Wallet = require('../schemas/Wallet.js');
const User = require('../schemas/User.js');
const BankAccount = require('../BankAccount.js')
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


module.exports.credit = async function (req, res, next) {
    const isValid = WalletValidators.store(req.body);
    if (isValid.fails()) {
        return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: CommonHelper.errorsValidate(isValid.errors.errors) }));
    }
    const bankData = await BankAccount.getAllById(req.body.user_id)
    if (bankData) {
        const walletData = new Wallet({
            user_id: req.body.user_id,
            transaction_amount: req.body.transaction_amount,
            type: 1,
            transaction_note: ConstantJs.credit_winning_transaction_note,
            transaction_id: CommonHelper.generateCustomId(),
            status: ConstantJs.activeStatus,
            created_at: moment.utc().valueOf(),
            updated_at: moment.utc().valueOf(),
        });
        walletData.save(async (error, data) => {
            if (error) {
                return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: trans.lang('message.something_went_wrong') }))
            } else {
                await User.updateOne(
                    { _id: req.body.user_id },
                    { $inc: { total_balance: Number(req.body.transaction_amount) } }
                )
                return next(UtilJs.generateNormalOutput({ status: ConstantJs.successStatus, message: trans.lang('message.wallet.credit') }))
            }
        });
    } else {
        return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: trans.lang('message.bankAccount.not_found') }))
    }

};

module.exports.debit = async function (req, res, next) {
    const isValid = WalletValidators.store(req.body);
    if (isValid.fails()) {
        return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: CommonHelper.errorsValidate(isValid.errors.errors) }));
    }
    const walletData = new Wallet({
        user_id: req.body.user_id,
        transaction_amount: req.body.transaction_amount,
        type: 0,
        transaction_note: ConstantJs.debit_transaction_note,
        transaction_id: CommonHelper.generateCustomId(),
        status: ConstantJs.activeStatus,
        created_at: moment.utc().valueOf(),
        updated_at: moment.utc().valueOf(),
    });

    walletData.save(async (error, data) => {
        if (error) {
            return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: trans.lang('message.something_went_wrong') }))
        } else {
            await User.updateOne(
                { _id: req.body.user_id },
                { $inc: { total_balance: -Number(req.body.transaction_amount) } }
            )
            return next(UtilJs.generateNormalOutput({ status: ConstantJs.successStatus, message: trans.lang('message.wallet.debit') }))
        }
    });

};
