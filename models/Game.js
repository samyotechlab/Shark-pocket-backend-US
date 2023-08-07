const mongoose = require('mongoose');
const Game = require('./schemas/Game.js');
const GameValidator = require('./validators/GameValidator.js');
const CommonHelper = require('../helpers/CommonHelper');
const UploadHelper = require('../helpers/UploadHelper');
const UtilJs = require('../helpers/Util.js');
const ConstantJs = require('../helpers/Constant.js');
const userHelper = require('../helpers/UserHelper');
const env = process.env;

module.exports.store = async function (req, res, next) {

    if(req.body.image && req.body.image_name)
    gameData.logo = await CommonHelper.uploadImageUsingFS(locals.game_image.base_path,req.body.image,req.body.image_name);
    // req.body.file_data = [
    //     { file_name: 'image', file_path: locals.game_image.base_path, max_file: 1 },
    // ];
    // var respUpload = await UploadHelper.uploadMultiFile(req, res);
    // if (respUpload.error != undefined) {
    //     return next({ status: 0, message: respUpload.message })
    // }
    // const _body = respUpload.body;
    const isValid = GameValidator.store(req.body);
    if (isValid.fails()) {
       return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:CommonHelper.errorsValidate(isValid.errors.errors)}));
    }
    const gameData = new Game({
        title: req.body.title,
        description: req.body.description,
        image_name: req.body.image_name,
        start_date: moment(req.body.start_date).valueOf(),
        end_date: moment(req.body.end_date).valueOf(),
        winning_cost: req.body.winning_cost,
        status: ConstantJs.successStatus,
        created_at: moment.utc().valueOf(),
        updated_at: moment.utc().valueOf(),
    });
    console.log(gameData,"gameData=====")
    // if(respUpload.files && respUpload.files.image[0] && respUpload.files.image[0].filename!==undefined && respUpload.files.image!==''){
    //     gameData.image=respUpload.files.image[0].filename;
    //     console.log(respUpload.files,"respUpload.files")
    //  }
    // else{
    //     gameData.image = 'userImg.jpg';
    // }
    gameData.save(function (error, data) {
        if (error) {
            return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.something_went_wrong')}))
        } else {
            return next(UtilJs.generateNormalOutput({status:ConstantJs.successStatus,message:trans.lang('message.game.add_success')}))

        }
    });
};

module.exports.list = async function (req,res, next) {
    let page = (req.body.page !== undefined && req.body.page !== '') ? req.body.page : 1;
    let perPage = locals.pages;
    let start = parseInt(page * perPage) - perPage;
    var s_data = {
        status: {$ne:2}
    };
    var project = {
        "_id": "$_id",
        "title": "$title",
        "description": "$description",
        "start_date": "$start_date",
        "winning_cost": "$winning_cost",
        "image": "$image",
        "end_date": "$end_date",
        "status": "$status",
        "created_at": "$created_at",
        "updated_at": "$updated_at",
    };
    Game.aggregate([
        { $match: s_data },
        { $sort: { _id: -1 } },
        { $skip: Number(start) },
        { $limit: Number(perPage) },
        { $project: project },
    ], async function (err, data) {
        let total = await Game.aggregate([
            { $match: s_data },
            { $project: project },
        ]);       
         total = total ? total.length : 0;
        if(data && data.length > 0){
            await data.reduce(function (promiesRes, row, index) {
                return promiesRes.then(function (data_d) {
                    return new Promise(async function (resolve, reject) {
                        if (row.images && row.images.length > 0) {
                            row.images = await userHelper.gameImage(row.images[0]);
                        }
                        row.start_date = moment(row.start_date).format('DD-MM-YYYY');
                        row.end_date = moment(row.end_date).format('DD-MM-YYYY');
                        row.created_at = moment(row.created_at).format('DD-MM-YYYY');
                        row.updated_at = moment(row.updated_at).format('DD-MM-YYYY');

                        row.image = row.image && row.image.length > 0 ? row.image.map((img)=> env.BASE_URL + `public/uploads/game/${img}`):[]
                        resolve(row);
                    });
                });
            }, 
            Promise.resolve(null)).then(function (arrayOfResults) {
                return next({ status: 1, message: trans.lang('message.loaded_success'),data:data, totalRecords: total });
            });
        }
        else{
            return next({data:[],message:trans.lang('message.no_data')})   
        }
    });
};

module.exports.delete = function (req,res, next) {
    Game.updateOne({_id:req.body._id},{status:ConstantJs.deleteStatus},function(err){
        return next(UtilJs.delete(err));
    }
    );
};

module.exports.getById = function (_id,next) {
    var s_data = {_id: mongoose.Types.ObjectId(_id)};
    var project = {
        "_id": "$_id",
        "title": "$title",
        "description": "$description",
        "start_date": "$start_date",
        "winning_cost": "$winning_cost",
        "image": "$image",
        "end_date": "$end_date",
        "status": "$status",
        "created_at": "$created_at",
        "updated_at": "$updated_at",
    };
    Game.aggregate([
        { $match: s_data },
        { $project: project },
    ], async function (err, data) {
            if(data && data.length > 0){
                await data.reduce(function (promiesRes, row, index) {
                    return promiesRes.then(function (data_d) {
                        return new Promise(async function (resolve, reject) {
                            if (row.images && row.images.length > 0) {
                                row.images = await userHelper.gameImage(row.images[0]);
                            }
                            row.start_date = moment(row.start_date).format('DD-MM-YYYY');
                            row.end_date = moment(row.end_date).format('DD-MM-YYYY');
                            row.created_at = moment(row.created_at).format('DD-MM-YYYY');
                            row.updated_at = moment(row.updated_at).format('DD-MM-YYYY');
                            if (row.image && row.image.length > 0) {
                                row.image = row.image && row.image.length > 0 ? row.image.map((img)=> env.BASE_URL + `public/uploads/game/${img}`):[]
                            }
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
    req.body.file_data = [
        { file_name: 'image', file_path: locals.game_image.base_path, max_file: 1 },
    ];
    var respUpload = await UploadHelper.uploadMultiFile(req, res);
    if (respUpload.error != undefined) {
        return next({ status: 0, message: respUpload.message })
    }
    const _body = respUpload.body;
    const isValid = GameValidator.update(req.body);
    if (isValid.fails()) {
        return next({ status: 2, message: CommonHelper.errorsValidate(isValid.errors.errors) });
    }
    const gameData = {
        "title": _body.title,
        "description": _body.description,
        "start_date": moment(_body.start_date).valueOf(),
        "end_date": moment(_body.end_date).valueOf(),
        "winning_cost": _body.winning_cost,
        "status": ConstantJs.successStatus,
        "updated_at": moment.utc().valueOf(),
    }

    if(respUpload.files && respUpload.files.image!==undefined && respUpload.files.image!==''){
        let image = []
        respUpload.files.image.forEach(value => {
            image.push(value.filename)
        });
        gameData.image=image;

    }
    Game.findOneAndUpdate({_id: mongoose.Types.ObjectId(req.body._id)}, gameData,async function (err, data) {

        if (err) {
            return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.something_went_wrong')}))
        }
        if (!data) {
            return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.something_went_wrong')}))
        }
        if(data){
            return next(UtilJs.generateNormalOutput({status:ConstantJs.successStatus,message:trans.lang('message.update_success')}))
        }
        // const dd = await Game.findById(req.body._id);
        // return next(UtilJs.generateOutput(dd,err))
    });
};

module.exports.status = async function(req, next) {
   Game.updateOne({_id:req.body._id},{status:req.body.status},function(err){
       return next(UtilJs.changeStatus(err));
   }
   );
};