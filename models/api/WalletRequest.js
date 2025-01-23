const mongoose = require('mongoose');
const WalletRequest = require('../schemas/WalletRequest.js');
const WalletRequestValidator = require('../validators/WalletRequestValidator.js');
const CommonHelper = require('../../helpers/CommonHelper');
const User = require('../schemas/User.js');
const ConstantJs = require('../../helpers/Constant.js');
const UtilJs = require('../../helpers/Util.js');

module.exports.getById = async function (id) {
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
    const data = JSON.parse(req?.decryptedData)
    console.log("data=======>",data.amount)
    const isValid = WalletRequestValidator.store(data);
    if (isValid.fails()) {
        return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: CommonHelper.errorsValidate(isValid.errors.errors) }));
    }
    const WalletRequestData = new WalletRequest({
        user_id: data.user_id,
        amount: data.amount,
        paying_amount: 0,
        status: ConstantJs.walletRequestedPending,
        created_at: moment.utc().valueOf(),
    });
    const user = await this.getById(data.user_id);
    if (user) {
        if (user.total_earning >= WalletRequestData.amount) {
            WalletRequestData.save(async function (error, data) {
                if (error) {
                    return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: trans.lang('message.something_went_wrong') }))
                } else {
                    await User.updateOne(
                        { _id: mongoose.Types.ObjectId(WalletRequestData.user_id) },
                        {
                            $inc: { total_earning: - Number(WalletRequestData.amount) },
                            $setOnInsert: { total_withdraw: [] },
                            $set: { updated_at: moment.utc().valueOf() },
                        },
                        { upsert: true }
                    )

                    const tdsResult = await module.exports.tdsCalculation(data.user_id, WalletRequestData.amount);
                    await WalletRequest.updateOne(
                        { _id: mongoose.Types.ObjectId(data._id) },
                        {
                            $set: { paying_amount: tdsResult.current_withdraw },
                        },
                        { new: true }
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
module.exports.tdsCalculation = async function (user_id, withdraw_request) {
    const user = await this.getById(user_id);
    if (user) {
        const financialYear = await CommonHelper.getFinancialYear();

        await User.updateOne(
            { _id: user_id },
            {
                $setOnInsert: { opening_balance: [] },
                $set: { updated_at: moment.utc().valueOf() },
            },
            {
                upsert: true,
                new: true,
            }
        );

        const userWithOpeningBalance = await User.findOne({ _id: user_id }, "opening_balance");
        const openingBalances = userWithOpeningBalance.opening_balance || [];


        const previousFinancialYear = `${parseInt(financialYear.split('-')[0], 10) - 1}-${parseInt(financialYear.split('-')[1], 10) - 1}`;
        const previousYearEntry = openingBalances.find(entry => entry.financialYear === previousFinancialYear);
        const carryforwardAmount = previousYearEntry ? previousYearEntry.amount : 0;
        const existingYearEntry = openingBalances.find(entry => entry.financialYear === financialYear);

        if (existingYearEntry) {
            await User.findOneAndUpdate(
                { _id: user_id, "opening_balance.financialYear": financialYear },
                {
                    $set: { "opening_balance.$.amount": user.total_balance },
                }
            );
        } else {
            await User.findOneAndUpdate(

                { _id: user_id },
                {
                    $push: {
                        opening_balance: {
                            financialYear,
                            amount: user.total_balance,
                            openingBalance: carryforwardAmount,
                        },
                    },
                }
            );
        }
        const updateUser = await this.getById(user_id);
        console.log("updateUser", updateUser)
        const total_deposit = updateUser.total_deposits.find(item => item.financialYear === financialYear)?.amount || 0;
        const total_withdraw = updateUser.total_withdraw.find(item => item.financialYear === financialYear)?.amount || 0;
        const opening_balance = updateUser.opening_balance.find(item => item.financialYear === financialYear)?.openingBalance || 0;

        const tds_deducted = updateUser.tds_deducted || 0;

        console.log("tds_deducted======>", tds_deducted)

        const taxable_amount = (withdraw_request + total_withdraw) - total_deposit - opening_balance
        let currentWithdraw;
        if (taxable_amount < 0) {
            currentWithdraw = withdraw_request;
            await User.updateOne(
                { _id: user_id, "total_withdraw.financialYear": financialYear },
                {
                    $inc: { "total_withdraw.$.amount": + Number(withdraw_request) },
                }
            );
            return (UtilJs.generateNormalOutput({ status: ConstantJs.successStatus, current_withdraw: currentWithdraw }))
        } else {
            const tax = (taxable_amount * 30) / 100;

            const total_tax = tax - tds_deducted

            await User.updateOne(
                { _id: user_id },
                {
                    $set: { tds_deducted: tax },
                }
            );
            currentWithdraw = withdraw_request - total_tax;
            await User.updateOne(
                { _id: user_id, "total_withdraw.financialYear": financialYear },
                {
                    $inc: { "total_withdraw.$.amount": + Number(currentWithdraw) },
                }
            );
            return (UtilJs.generateNormalOutput({ status: ConstantJs.successStatus, current_withdraw: currentWithdraw }))
        }
    } else {
        return (UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: trans.lang('message.user.not_found') }))
    }
}

module.exports.showTdsCalculation = async function (req, res, next) {
    console.log("withdraw_request",req.body.withdraw_request)
    try {
        const isValid = WalletRequestValidator.wallet(req.body);
        if (isValid.fails()) {
            return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: CommonHelper.errorsValidate(isValid.errors.errors) }));
        }
        const user = await this.getById(req.body.user_id);
        if (user) {
            const withdraw_request = Number(req.body.withdraw_request);

            const financialYear = await CommonHelper.getFinancialYear();
            const totalWithdrawCurrentYear = user.total_withdraw
                .filter((entry) => entry.financialYear === financialYear)
                .reduce((sum, entry) => sum + entry.amount, 0)

            const totalDepositeCurrentYear = user.total_deposits
                .filter((entry) => entry.financialYear === financialYear)
                .reduce((sum, entry) => sum + entry.amount, 0);

            const totalOpeningBalanceCurrentYear = user.opening_balance
                .filter((entry) => entry.financialYear === financialYear)
                .reduce((sum, entry) => sum + entry.openingBalance, 0);

            const taxable_amount = (withdraw_request + totalWithdrawCurrentYear) - totalDepositeCurrentYear - totalOpeningBalanceCurrentYear

            const tds_tax = (taxable_amount * 30) / 100;
            const total_tax = tds_tax - user.tds_deducted
            const currentWithdraw = withdraw_request - total_tax;
            data = {
                withdraw_request: withdraw_request,
                total_withdraw: totalWithdrawCurrentYear,
                total_deposite: totalDepositeCurrentYear,
                opening_balance: totalOpeningBalanceCurrentYear,
                taxable_amount: taxable_amount,
                tds_tax: tds_tax,
                tds_deducted: user.tds_deducted,
                total_tax: total_tax,
                current_withdraw: currentWithdraw,
                financialYear:financialYear
            }

            return next(
                UtilJs.generateNormalOutput({
                    status: ConstantJs.successStatus,
                    message: "Data Show Successfully",
                    data: data
                })
            );

        } else {
            return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: trans.lang('message.user.not_found') }))
        }
    } catch (error) {
        return next(
            UtilJs.generateNormalOutput({
                status: ConstantJs.failStatus,
                message: trans.lang("message.something_went_wrong"),
            })
        );
    }




}



