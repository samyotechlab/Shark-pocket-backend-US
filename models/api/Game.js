const mongoose = require('mongoose');
const Game = require('../schemas/Game.js');
const CommonHelper = require('../../helpers/CommonHelper.js');
const userHelper = require('../../helpers/UserHelper.js');
const ConstantJs = require('../../helpers/Constant.js')
const UtilJs = require('../../helpers/Util.js');

module.exports.list = async function (req, res, next) {
    var s_data = {
        status: { $nin: [2, 4] }
    };
    var project = {
        "_id": "$_id",
        "title": "$title",
        "description": "$description",
        "start_date": "$start_date",
        "winning_cost": "$winning_cost",
        "enroll_cost": "$enroll_cost",
        "image": "$image",
        "end_date": "$end_date",
        "status": "$status",
        "created_at": "$created_at",
        "updated_at": "$updated_at",
    };
    Game.aggregate([
        { $match: s_data },
        { $sort: { _id: -1 } },
        { $project: project },
    ], async function (err, data) {
        let total = await Game.aggregate([
            { $match: s_data },
            { $project: project },
        ]);
        total = total ? total.length : 0;
        if (data && data.length > 0) {
            await data.reduce(function (promiesRes, row, index) {
                return promiesRes.then(function (data_d) {
                    return new Promise(async function (resolve, reject) {
                        if (row.image && row.image.length > 0) {
                            row.image[0] = await userHelper.gameImage(row.image[0]);
                        }
                        row.start_date = moment(row.start_date).format('DD-MM-YYYY');
                        row.end_date = moment(row.end_date).format('DD-MM-YYYY');
                        row.created_at = moment(row.created_at).format('DD-MM-YYYY');
                        row.updated_at = moment(row.updated_at).format('DD-MM-YYYY');
                        resolve(row);
                    });
                });
            },
                Promise.resolve(null)).then(function (arrayOfResults) {
                    return next({ status: 1, message: trans.lang('message.loaded_success'), data: data, totalRecords: total });
                });
        }
        else {
            return next({ data: [], message: trans.lang('message.no_data') })
        }
    });
};