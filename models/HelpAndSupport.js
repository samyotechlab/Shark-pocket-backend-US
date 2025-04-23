const mongoose = require('mongoose');
const HelpAndSupport = require('./schemas/HelpAndSupport.js');
const CommonHelper = require('./../helpers/CommonHelper');
const ConstantJs = require('./../helpers/Constant.js');
const UtilJs = require('./../helpers/Util.js');
const moment = require("moment");

module.exports.list = async function (req, res, next) {
    let page = (req.body.page !== undefined && req.body.page !== '') ? req.body.page : 1;
    let perPage = req.body.perPage !== undefined && req.body.perPage !== "" ? req.body.perPage : 10;
    let start = parseInt(page * perPage) - perPage;

    var s_data = {
        status: { $ne: 2 }
    };
    var project = {
        "_id": "$_id",
        "user_id": "$user_id",
        "user_name": "$_user.name",
        "user_mobile": "$_user.mobile",
        "title": "$title",
        "description": "$description",
        "ticket" : "$ticket_id",
        "status": "$status",
        "created_at": "$created_at",
    };
    HelpAndSupport.aggregate([
        { $match: s_data },
        { $lookup: { from: "users", localField: "user_id", foreignField: "_id", as: "_user" } },
        { $unwind: { "path": "$_user", "preserveNullAndEmptyArrays": false } },
        { $sort: { _id: -1 } },
        { $skip: Number(start) },
        { $limit: Number(perPage) },
        { $project: project },
    ], async function (err, data) {
        let total = await HelpAndSupport.aggregate([
            { $match: s_data },
            { $project: project },
        ]);
        total = total ? total.length : 0;
        if (data && data.length > 0) {
            await data.reduce(function (promiesRes, row, index) {
                return promiesRes.then(function (data_d) {
                    return new Promise(async function (resolve, reject) {
                        row.created_at = moment(row.created_at).format('DD-MM-YYYY');
                        resolve(row);
                    });
                });
            },
                Promise.resolve(null)).then(function (arrayOfResults) {
                    return next({ status: 1, message: "Data Loaded Successfully", data: data, totalRecords: total });
                });
        }
        else {
            return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: "Ticket Not Found" }))
        }
    });
}

module.exports.status = async function (req, next) {
    const data = await HelpAndSupport.findById({ _id: req.body._id });
    HelpAndSupport.updateOne({ _id: req.body._id }, { status: data.status == 1 ? 0 : 1 }, function (err, data) {
        return next(UtilJs.changeStatus(err));
    }
    );
};
