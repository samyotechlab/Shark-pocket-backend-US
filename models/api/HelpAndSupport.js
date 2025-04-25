const mongoose = require('mongoose');
const HelpAndSupport = require('../schemas/HelpAndSupport.js');
const HelpAndSupportValidator = require('../validators/HelpAndSupportValidator.js');
const CommonHelper = require('../../helpers/CommonHelper');
const User = require('../schemas/User.js');
const ConstantJs = require('../../helpers/Constant.js');
const UtilJs = require('../../helpers/Util.js');

const moment = require("moment");

module.exports.store = async function (req, res, next) {
    const isValid = HelpAndSupportValidator.store(req.body);
    if (isValid.fails()) {
        return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: CommonHelper.errorsValidate(isValid.errors.errors) }));
    }

    try {
        const lastTicket = await HelpAndSupport.findOne({}, { ticket_id: 1 }).sort({ created_at: -1 });

        let newTicketId = 'SH-1';
        if (lastTicket && lastTicket.ticket_id) {
            const lastTicketNumber = parseInt(lastTicket.ticket_id.split('-')[1]); 
            newTicketId = `SHARK-${lastTicketNumber + 1}`;
        }

        const HelpAndSupportData = new HelpAndSupport({
            user_id: req.body.user_id,
            title: req.body.title,
            description: req.body.description,
            ticket_id: newTicketId,
            status: ConstantJs.walletRequestedPending,
            created_at: moment.utc().valueOf(),
        });

        await HelpAndSupportData.save();

        return next(UtilJs.generateNormalOutput({ status: ConstantJs.successStatus, message: "Data Saved Successfully" }));
    } catch (error) {
        console.error("Error in HelpAndSupport store:", error);
        return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: "Something Went Wrong" }));
    }
};



module.exports.list = async function (req, res, next) {
    let page = (req.body.page !== undefined && req.body.page !== '') ? req.body.page : 1;
    let perPage = req.body.perPage !== undefined && req.body.perPage !== "" ? req.body.perPage : 10;
    let start = parseInt(page * perPage) - perPage;

    var s_data = {
        user_id: mongoose.Types.ObjectId(req.body.user_id),
    };
    var project = {
        "_id": "$_id",
        "user_id": "$user_id",
        "title": "$title",
        "description": "$description",
        "created_at": "$created_at",
    };
    HelpAndSupport.aggregate([
        { $match: s_data },
        { $sort: { created_at: -1 } },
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
                        row.created_at = moment(row.created_at).format('DD-MM-YYYY hh:mm:ss');
                        row.updated_at = moment(row.updated_at).format('DD-MM-YYYY hh:mm:ss');
                        resolve(row);
                    });
                });
            },
                Promise.resolve(null)).then(function (arrayOfResults) {
                    return next({ status: 1, message: "Data Loaded Successfully", data: data, totalRecords: total });
                });
        }
        else {
            return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: "Data Loaded Successfully", totalRecords: 0 }))
        }
    });
}