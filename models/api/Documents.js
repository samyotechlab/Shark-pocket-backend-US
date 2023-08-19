const mongoose = require('mongoose');
const Documents = require('../schemas/Documents.js');
const DocumentValidator = require('./validators/DocumentValidator.js');
const CommonHelper = require('../../helpers/CommonHelper.js');
const UploadHelper = require('../../helpers/UploadHelper');
const userHelper = require('../../helpers/UserHelper');


const ConstantJs = require('../../helpers/Constant.js')
const UtilJs = require('../../helpers/Util.js');

module.exports.getAllById = function (id) {
    return new Promise(function (resolve, reject) {
        Documents.findOne().where({ _id: mongoose.Types.ObjectId(id) }).then(async function (data, err) {
            if (!data) {
                resolve(data); return;
            }
            resolve(data);
        });
    });
};

module.exports.store = async function (req, res, next) {

    req.body.file_data = [
        { file_name: 'aadhar_front', file_path: locals.documents_image.base_path, max_file: 1 },
        { file_name: 'aadhar_back', file_path: locals.documents_image.base_path, max_file: 1 },
        { file_name: 'pancard', file_path: locals.documents_image.base_path, max_file: 1 },
    ];
    console.log(req.body.file_data,"req.body.file_data")
    
    var respUpload = await UploadHelper.uploadMultiFile(req, res);
    console.log(respUpload,"respUpload")
    if (respUpload.error != undefined) {
        // return next({ status: 0, message: respUpload.message })
        return next({ status: 0, message: "checkingg------" })
    }
    const _body = respUpload.body;
    console.log(_body,"_body")

    const isValid = DocumentValidator.store(_body);
    if (isValid.fails()) {
       return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:CommonHelper.errorsValidate(isValid.errors.errors)}));
    }
    const documentsData = new Documents({
        user_id: _body.user_id,
        status: ConstantJs.successStatus,
        created_at: moment.utc().valueOf(),
        created_by: req.session.user_id,
        updated_at: moment.utc().valueOf(),
        updated_by: req.session.user_id
    });
    console.log(documentsData,"documentsData")
    if(respUpload.files && respUpload.files.aadhar_front && respUpload.files.aadhar_front[0].filename!==undefined && respUpload.files.aadhar_front!==''){
        documentsData.aadhar_front=respUpload.files.aadhar_front[0].filename;
     }
    else{
        documentsData.aadhar_front = '';
    }
    if(respUpload.files && respUpload.files.aadhar_back && respUpload.files.aadhar_back[0].filename!==undefined && respUpload.files.aadhar_back!==''){
        documentsData.aadhar_back=respUpload.files.aadhar_back[0].filename;
     }
    else{
        documentsData.aadhar_back = '';
    }
    if(respUpload.files && respUpload.files.pancard && respUpload.files.pancard[0].filename!==undefined && respUpload.files.pancard!==''){
        documentsData.pancard=respUpload.files.pancard[0].filename;
     }
    else{
        documentsData.pancard = '';
    }
    documentsData.save(async function (error, data) {
        if (error) {
        console.log(error,"error")
        return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.something_went_wrong')}))
    } else {
            console.log(data,"data")
            return next(UtilJs.generateNormalOutput({status:ConstantJs.successStatus,message:trans.lang('message.documents.add_success')}))

        }
    });
};

module.exports.update = async function (req,res, next) {
    const isValid = DocumentValidator.update(req.body);
    if (isValid.fails()) {
        return next({ status: 2, message: CommonHelper.errorsValidate(isValid.errors.errors) });
    }
    const documentsData = {
        "user_id": req.body.user_id,
        "status": ConstantJs.successStatus,
        "updated_at": moment.utc().valueOf(),
        "updated_by": req.session.user_id
    }

    const userKycdata =await this.getAllById(req.body._id)

    if(req.body.aadhar_front && req.body.aadhar_front_name){
        documentsData.aadhar_front = await UploadHelper.uploadImageUsingFS(locals.documents_image.base_path,req.body.aadhar_front,req.body.aadhar_front_name);
    }
    else{
        documentsData.aadhar_front = userKycdata.aadhar_front;
    }
    if(req.body.aadhar_back && req.body.aadhar_back_name){
        documentsData.aadhar_back = await UploadHelper.uploadImageUsingFS(locals.documents_image.base_path,req.body.aadhar_back,req.body.aadhar_back_name);
    }
    else{
        documentsData.aadhar_back = userKycdata.aadhar_back;
    }
    if(req.body.pancard && req.body.pancard_name){
        documentsData.pancard = await UploadHelper.uploadImageUsingFS(locals.documents_image.base_path,req.body.pancard,req.body.pancard_name);
    }
    else{
        documentsData.pancard = userKycdata.pancard;
    }
    Documents.findOneAndUpdate({_id: mongoose.Types.ObjectId(req.body._id)}, documentsData ,async function (err, data) {
        if (err) {
            return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.something_went_wrong')}))
        }
        if (!data) {
            return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.something_went_wrong')}))
        }
        if(data){
            return next(UtilJs.generateNormalOutput({status:ConstantJs.successStatus,message:trans.lang('message.documents.update_success')}))
        }
    });
};

module.exports.getById = function (req,res,next) {
    var s_data = {user_id: mongoose.Types.ObjectId(req.body.user_id)};
    var project = {
        "_id": "$_id",
        "aadhar_front": "$aadhar_front",
        "aadhar_back": "$aadhar_back",
        "pancard": "$pancard",
        "status": "$status",
        "created_at": "$created_at",
        "created_by": "$created_by",
        "updated_at": "$updated_at",
        "updated_by": "$updated_by",
    };
    Documents.aggregate([
        { $match: s_data },
        { $project: project },
    ], async function (err, data) {
            if(data && data.length > 0){
                await data.reduce(function (promiesRes, row, index) {
                    return promiesRes.then(function (data_d) {
                        return new Promise(async function (resolve, reject) {
                            if (row.aadhar_front && row.aadhar_front.length > 0) {
                                row.aadhar_front = await userHelper.documentImage(row.aadhar_front[0]);
                            }
                            if (row.aadhar_back && row.aadhar_back.length > 0) {
                                row.aadhar_back = await userHelper.documentImage(row.aadhar_back[0]);
                            }
                            if (row.pancard && row.pancard.length > 0) {
                                row.pancard = await userHelper.documentImage(row.pancard[0]);
                            }
                            resolve(row);
                        });
                    });
                }, Promise.resolve(null)).then(function (arrayOfResults) {
                    return next(UtilJs.generateOutput(data[0],err));
                });
            }
            else{
                return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.something_went_wrong')}))
            }
    });
};