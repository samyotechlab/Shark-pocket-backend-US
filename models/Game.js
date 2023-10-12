const mongoose = require('mongoose');
const Game = require('./schemas/Game.js');
const GameValidator = require('./validators/GameValidator.js');
const CommonHelper = require('../helpers/CommonHelper');
const UploadHelper = require('../helpers/UploadHelper');
const UtilJs = require('../helpers/Util.js');
const ConstantJs = require('../helpers/Constant.js');
const userHelper = require('../helpers/UserHelper');
const env = process.env;

module.exports.getAllById = function (id) {
    return new Promise(function (resolve, reject) {
        Game.findOne().where({ _id: mongoose.Types.ObjectId(id) }).then(async function (data, err) {
            if (!data) {
                resolve(data); return;
            }
            resolve(data);
        });
    });
};

module.exports.store = async function (req, res, next) {

    const isValid = GameValidator.store(req.body);
    if (isValid.fails()) {
       return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:CommonHelper.errorsValidate(isValid.errors.errors)}));
    }
    const today = moment().utc().valueOf()
    // console.log(today,"today--------",new Date(req.body.start_date.split('/')[2],req.body.start_date.split('/')[1],req.body.start_date.split('/')[0]).valueOf(),new Date(req.body.end_date.split('/')[2],req.body.end_date.split('/')[1],req.body.end_date.split('/')[0]).valueOf())
    const gameData = new Game({
        title: req.body.title,
        description: req.body.description,
        image_name: req.body.image_name,
        start_date: new Date(req.body.start_date.split('-')[0],req.body.start_date.split('-')[1]-1,req.body.start_date.split('-')[2]).valueOf(),
        end_date: new Date(req.body.end_date.split('-')[0],req.body.end_date.split('-')[1]-1,req.body.end_date.split('-')[2]).valueOf(),
        winning_cost: req.body.winning_cost,
        enroll_cost: req.body.enroll_cost,
        status: ConstantJs.successStatus,
        created_at: moment().valueOf(),
        updated_at: moment().valueOf(),
    });
    console.log(gameData,"gameData--------")

    // if(gameData.start_date > today && gameData.end_date > today && gameData.start_date < gameData.end_date){
    //     if(req.body.image && req.body.image_name){
    //         gameData.image = await UploadHelper.uploadImageUsingFS(locals.game_image.base_path,req.body.image,req.body.image_name);
    //     }else{
    //         gameData.image ='';
    //     }
        gameData.save(function (error, data) {
    console.log(error,"error--------")

            if (error) {
                return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.something_went_wrong')}))
            } else {
                return next(UtilJs.generateNormalOutput({status:ConstantJs.successStatus,message:trans.lang('message.game.add_success')}))

            }
        });
    // }
    // else{
    //     return next(UtilJs.generateNormalOutput({status:ConstantJs.successStatus,message:trans.lang('message.game.date_invalid')}))
    // }
};

module.exports.list = async function (req,res, next) {
    // let page = (req.body.page !== undefined && req.body.page !== '') ? req.body.page : 1;
    // let perPage = locals.pages;
    // let start = parseInt(page * perPage) - perPage;
    var s_data = {
        status: {$ne:2}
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
        // { $skip: Number(start) },
        // { $limit: Number(perPage) },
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
                        if (row.image && row.image.length > 0) {
                            row.image[0] = await userHelper.gameImage(row.image[0]);
                        }
                        row.start_date = moment(row.start_date).format('DD-MM-YYYY');
                        row.end_date = moment(row.end_date).format('DD-MM-YYYY');
                        row.created_at = moment(row.created_at).format('DD-MM-YYYY');
                        row.updated_at = moment(row.updated_at).format('DD-MM-YYYY');

                        // row.image = row.image && row.image.length > 0 ? row.image.map((img)=> env.BASE_URL + `public/uploads/game/${img}`):[]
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
                            if (row.image && row.image.length > 0) {
                                row.image = await userHelper.gameImage(row.image[0]);
                            }
                            row.start_date = moment(row.start_date).format('DD-MM-YYYY');
                            row.end_date = moment(row.end_date).format('DD-MM-YYYY');
                            row.created_at = moment(row.created_at).format('DD-MM-YYYY');
                            row.updated_at = moment(row.updated_at).format('DD-MM-YYYY');
                            // if (row.image && row.image.length > 0) {
                            //     row.image = row.image && row.image.length > 0 ? row.image.map((img)=> env.BASE_URL + `public/uploads/game/${img}`):[]
                            // }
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
    const isValid = GameValidator.update(req.body);
    if (isValid.fails()) {
        return next({ status: 2, message: CommonHelper.errorsValidate(isValid.errors.errors) });
    }
    const gameData = {
        "title": req.body.title,
        "description": req.body.description,
        "image_name": req.body.image_name,
        "start_date": moment(req.body.start_date).valueOf(),
        "end_date": moment(req.body.end_date).valueOf(),
        "winning_cost": req.body.winning_cost,
        "updated_at": moment.utc().valueOf(),
    }

    const data = await this.getAllById(req.body._id)

    if(req.body.image && req.body.image_name){
    gameData.image = await UploadHelper.uploadImageUsingFS(locals.game_image.base_path,req.body.image,req.body.image_name);
    }
    else{
        gameData.image = data.image[0];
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