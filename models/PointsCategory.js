const mongoose = require('mongoose');
const PointsCategory = require('./schemas/PointsCategory.js');
const PointsCategoryValidator = require('./validators/PointsCategoryValidator.js');
const CommonHelper = require('../helpers/CommonHelper');
const ConstantJs = require('../helpers/Constant.js')
const UtilJs = require('../helpers/Util.js');
const moment = require("moment");

module.exports.store = async function (req, res, next) {
    const isValid = PointsCategoryValidator.store(req.body);
    if (isValid.fails()) {
       return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:CommonHelper.errorsValidate(isValid.errors.errors)}));
    }
    const pointsCategoryData = new PointsCategory({
        title: req.body.title,
        points : req.body.points,
        status: ConstantJs.activeStatus,
        created_at: moment.utc().valueOf(),
        updated_at: moment.utc().valueOf(),
    });
    pointsCategoryData.save(function (error, data) {
        if (error) {
            return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:"Something Went Wrong"}))
        } else {
            return next(UtilJs.generateNormalOutput({status:ConstantJs.successStatus,message:"Points Category Created Successfully"}))

        }
    });
};

module.exports.list = async function (req,res, next) {
    let page = (req.body.page !== undefined && req.body.page !== '') ? req.body.page : 1;
    let perPage = req.body.perPage !== undefined && req.body.perPage !== "" ? req.body.perPage : 10;
    let start = parseInt(page * perPage) - perPage;
    var s_data = {
        status: {$ne:2}
    };
    var project = {
        "_id": "$_id",
        "title": "$title",
        "points": "$points",
        "status": "$status",
        "created_at": "$created_at",
        "updated_at": "$updated_at",
    };
    PointsCategory.aggregate([
        { $match: s_data },
        { $sort: { _id: -1 } },
        { $skip: Number(start) },
        { $limit: Number(perPage) },
        { $project: project },
    ], async function (err, data) {
        let total = await PointsCategory.aggregate([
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
                        row.created_at = moment(row.created_at).format('DD-MM-YYYY');
                        row.updated_at = moment(row.updated_at).format('DD-MM-YYYY');
                        
                        resolve(row);
                    });
                });
            }, 
            Promise.resolve(null)).then(function (arrayOfResults) {
                return next({ status: 1, message: "Data Loaded Successfully",data:data, totalRecords: total });
            });
        }
    });
}

module.exports.getById = function (_id,next) {
    var s_data = {_id: mongoose.Types.ObjectId(_id)};
    var project = {
        "_id": "$_id",
        "title": "$title",
        "pointCategory": "$pointCategory",
        "status": "$status",
        "created_at": "$created_at",
        "updated_at": "$updated_at",
    };
    PointsCategory.aggregate([
        { $match: s_data },
        { $project: project },
    ], async function (err, data) {
            if(data && data.length > 0){
                await data.reduce(function (promiesRes, row, index) {
                    return promiesRes.then(function (data_d) {
                        return new Promise(async function (resolve, reject) {
                            row.created_at = moment(row.created_at).format('DD-MM-YYYY');
                            row.updated_at = moment(row.updated_at).format('DD-MM-YYYY');
                            resolve(row);
                        });
                    });
                }, Promise.resolve(null)).then(function (arrayOfResults) {
                    return next(UtilJs.generateOutput(data[0],err));
                });
            }
    });
};

module.exports.update = async function (req,res, next) {
   
    const isValid = PointsCategoryValidator.update(req.body);
    if (isValid.fails()) {
        return next({ status: 2, message: CommonHelper.errorsValidate(isValid.errors.errors) });
    }
    const pointsCategoryData = {
        "title": req.body.title,
        "points": req.body.points,
        "status": ConstantJs.successStatus,
        "updated_at": moment.utc().valueOf(),
    }
    PointsCategory.findOneAndUpdate({_id: mongoose.Types.ObjectId(req.body._id)}, pointsCategoryData,async function (err, data) {

        if (err) {
            return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:"Something Went Wrong"}))
        }
        if (!data) {
            return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:"Something Went Wrong"}))
        }
        if(data){
            return next(UtilJs.generateNormalOutput({status:ConstantJs.successStatus,message:"Points Category Updated Successfully"}))
        }
        // const dd = await Game.findById(req.body._id);
        // return next(UtilJs.generateOutput(dd,err))
    });
};
