const mongoose = require('mongoose');
const GamePoints = require('./schemas/GamePoints.js');
const GamePointsValidator = require('./validators/GamePointsValidator.js');
const CommonHelper = require('../helpers/CommonHelper');
const ConstantJs = require('../helpers/Constant.js')
const UtilJs = require('../helpers/Util.js');

module.exports.store = async function (req, res, next) {
    const isValid = GamePointsValidator.store(req.body);
    if (isValid.fails()) {
        return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: CommonHelper.errorsValidate(isValid.errors.errors) }));
    }
    const data = await this.getDataByGameId(req.body.game_id)
    if (data) {
        const GamePointsData = {
            game_id: req.body.game_id,
            single_odd_digit: req.body.single_odd_digit,
            double_odd_digit: req.body.double_odd_digit,
            triple_odd_digit: req.body.triple_odd_digit,
            prime_number: req.body.prime_number,
            pair_first_number: req.body.pair_first_number,
            pair_second_number: req.body.pair_second_number,
            updated_at: moment.utc().valueOf(),
        };
        GamePoints.findOneAndUpdate({ _id: mongoose.Types.ObjectId(data._id) }, GamePointsData, async function (err, data) {
            if (err) {
                return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: trans.lang('message.something_went_wrong') }))
            }
            if (!data) {
                return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: trans.lang('message.something_went_wrong') }))
            }
            if (data) {
                return next(UtilJs.generateNormalOutput({ status: ConstantJs.successStatus, message: trans.lang('message.gamePoints.update_success') }))
            }
        });
    } else {
        const GamePointsData = new GamePoints({
            game_id: req.body.game_id,
            single_odd_digit: req.body.single_odd_digit,
            double_odd_digit: req.body.double_odd_digit,
            triple_odd_digit: req.body.triple_odd_digit,
            prime_number: req.body.prime_number,
            pair_first_number: req.body.pair_first_number,
            pair_second_number: req.body.pair_second_number,
            created_at: moment.utc().valueOf(),
            updated_at: moment.utc().valueOf(),
        });
        GamePointsData.save(function (error, data) {
            if (error) {
                return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: trans.lang('message.something_went_wrong') }))
            } else {
                return next(UtilJs.generateNormalOutput({ status: ConstantJs.successStatus, message: trans.lang('message.gamePoints.add_success') }))
            }
        });

    }
};


module.exports.getDataByGameId = (game_id) => {
    return new Promise(function (resolve, reject) {
        GamePoints.findOne().where({ game_id: mongoose.Types.ObjectId(game_id) }).then(async function (data, err) {
            if (!data) {
                resolve(data); return;
            }
            resolve(data);
        });
    }
    );
};

module.exports.update = async function (req, res, next) {
    const isValid = GamePointsValidator.update(req.body);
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
    GamePoints.findOneAndUpdate({ game_id: mongoose.Types.ObjectId(req.body.game_id) }, pointsCalculationData, async function (err, data) {
        if (err) {
            return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: trans.lang('message.something_went_wrong') }))
        }
        if (!data) {
            return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: trans.lang('message.something_went_wrong') }))
        }
        if (data) {
            return next(UtilJs.generateNormalOutput({ status: ConstantJs.successStatus, message: trans.lang('message.gamePoints.update_success') }))
        }
    });
};