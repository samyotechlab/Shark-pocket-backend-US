const mongoose = require('mongoose');
const PointsCalculation = require('./schemas/PointsCalculation.js');
const PointsCalculationValidator = require('./validators/PointsCalculationValidator.js');
const CommonHelper = require('../helpers/CommonHelper');
const ConstantJs = require('../helpers/Constant.js')
const UtilJs = require('../helpers/Util.js');

// module.exports.getDataById = (req, res, next) => {
//     return new Promise( function (resolve, reject) {
//         PointsCalculation.findOne().where({_id:req.body.points_calculation_id}).then(async function (data, err) {
//             return next(UtilJs.generateNormalOutput({status:ConstantJs.successStatus,message:trans.lang('message.loaded_success'),data:data}))
//         });
//     }
//     );
// };

module.exports.store = async function (req, res, next) {
    const isValid = PointsCalculationValidator.store(req.body);
    if (isValid.fails()) {
       return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:CommonHelper.errorsValidate(isValid.errors.errors)}));
    }
    const PointsCalculationData = new PointsCalculation({
        single_odd_digit: req.body.single_odd_digit,
        double_odd_digit: req.body.double_odd_digit,
        triple_odd_digit: req.body.triple_odd_digit,
        prime_number: req.body.prime_number,
        pair_first_number: req.body.pair_first_number,
        pair_second_number: req.body.pair_second_number,
        created_at: moment.utc().valueOf(),
        updated_at: moment.utc().valueOf(),
    });
    PointsCalculationData.save(function (error, data) {
        if (error) {
            return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.something_went_wrong')}))
        } else {
            return next(UtilJs.generateNormalOutput({status:ConstantJs.successStatus,message:trans.lang('message.pointsCalculation.add_success')}))

        }
    });
};

module.exports.list = async function (req,res, next) {
    // const isValid = PointsCalculationValidator.getPoints(req.body);
    // if (isValid.fails()) {
    //    return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:CommonHelper.errorsValidate(isValid.errors.errors)}));
    // }
    let page = (req.body.page !== undefined && req.body.page !== '') ? req.body.page : 1;
    let perPage = locals.pages;
    let start = parseInt(page * perPage) - perPage;
    const gameId = mongoose.Types.ObjectId(req.body.game_id)
    var s_data = {
        // status: {game_id: mongoose.Types.ObjectId(req.body.game_id)}
    };
    var project = {
        single_odd_digit: '$single_odd_digit',
        double_odd_digit: '$double_odd_digit',
        triple_odd_digit: '$triple_odd_digit',
        prime_number: '$prime_number',
        pair_first_number: '$pair_first_number',
        pair_second_number: '$pair_second_number',
        created_at: moment.utc().valueOf(),
        updated_at: moment.utc().valueOf(),
    };
    PointsCalculation.aggregate([
        // { $match: s_data },
        { $sort: { _id: -1 } },
        { $skip: Number(start) },
        { $limit: Number(perPage) },
        { $project: project },
    ], async function (err, data) {
        let total = await PointsCalculation.aggregate([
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
                return next({ status: 1, message: trans.lang('message.loaded_success'),data:data[0], totalRecords: total });
            });
        }
    });
}

module.exports.update = async function (req,res, next) {
    const isValid = PointsCalculationValidator.update(req.body);
    if (isValid.fails()) {
        return next({ status: 2, message: CommonHelper.errorsValidate(isValid.errors.errors) });
    }
    const pointsCalculationData = {
        single_odd_digit: req.body.single_odd_digit,
        double_odd_digit: req.body.double_odd_digit,
        triple_odd_digit: req.body.triple_odd_digit,
        prime_number: req.body.prime_number,
        pair_first_number: req.body.pair_first_number,
        pair_second_number: req.body.pair_second_number,
        updated_at: moment.utc().valueOf(),
    }
    PointsCalculation.findOneAndUpdate({_id: mongoose.Types.ObjectId(req.body._id)}, pointsCalculationData,async function (err, data) {

        if (err) {
            return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.something_went_wrong')}))
        }
        if (!data) {
            return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.something_went_wrong')}))
        }
        if(data){
            return next(UtilJs.generateNormalOutput({status:ConstantJs.successStatus,message:trans.lang('message.pointsCalculation.update_success')}))
        }
    });
};
