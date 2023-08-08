const mongoose = require('mongoose');
const State = require('../schemas/State.js');
const CommonHelper = require('../../helpers/CommonHelper.js');
const ConstantJs = require('../../helpers/Constant.js')
const UtilJs = require('../../helpers/Util.js');

module.exports.list = async function (req,res, next) {
    var s_data = {
        status: {$ne:2}
    };
    var project = {
        "_id": "$_id",
        "longitude": "$longitude",
        "latitude": "$latitude",
        "status": "$status",
        "name": "$name",
    };
    State.aggregate([
        { $match: s_data },
        { $sort: { _id: -1 } },
        { $project: project },
    ], async function (err, data) {
        let total = await State.aggregate([
            { $match: s_data },
            { $project: project },
        ]);       
        total = total ? total.length : 0;
        if(data && data.length > 0){
            await data.reduce(function (promiesRes, row, index) {
                return promiesRes.then(function (data_d) {
                    return new Promise(async function (resolve, reject) {
                        // if (row.images && row.images.length > 0) {
                            //     row.images = await userHelper.productImage(row.images[0]);
                        // }
                        // row.created_at = moment(row.created_at).format('DD-MM-YYYY');
                        // row.updated_at = moment(row.updated_at).format('DD-MM-YYYY');
                        
                        resolve(row);
                    });
                });
            }, 
            Promise.resolve(null)).then(function (arrayOfResults) {
                return next({ status: 1, message: trans.lang('message.loaded_success'),data:data, totalRecords: total });
            });
        }
    });
}

module.exports.status = async function(req, next) {
    State.updateOne({_id:req.body._id},{status:req.body.status},function(err,data){
        return next(UtilJs.changeStatus(err));
    }
    );
 };