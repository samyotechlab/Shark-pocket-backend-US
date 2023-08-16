const mongoose = require('mongoose');
const PurchaseTicket = require('../schemas/PurchaseTicket');
const WalletSchema = require('../schemas/Wallet');
const User = require('../schemas/User');
const PurchaseTicketValidator = require('./validators/PurchaseTicketValidator');
const UserModel = require('./User')
// const Wallet = require('./Wallet')
const CommonHelper = require('../../helpers/CommonHelper.js');
const ConstantJs = require('../../helpers/Constant.js')
const UtilJs = require('../../helpers/Util.js');
const Ticket = require('../Ticket');

// module.exports.checkTicketsById = (user_id,ticket_id) => {
//     return new Promise( function (resolve, reject) {
//         PurchaseTicket.findOne({user_id:user_id,ticket_id:ticket_id}).then(async function (data, err) {
//             if (err) {
//                 console.error('Error finding documents:', err);
//               } else {
//                 return resolve(data);
//             }
//         });
//     }
//     );
// };


module.exports.getSumOfPurchaseTicketEntries = (user_id,ticket_id) => {
    return new Promise(function (resolve, reject) {
        PurchaseTicket.aggregate([
            {
                $match: {user_id: mongoose.Types.ObjectId(user_id), ticket_id: mongoose.Types.ObjectId(ticket_id)},
            },
            {
                $group: {
                    _id: '$user_id',
                    totalEntries: { $sum: '$entries' }
            }
        }]
        ,async function (err, data) {
            return resolve(data && data.length > 0 ? data[0].totalEntries : 0);
        });
    }
    );
};

module.exports.store = async function (req, res, next) {
    const isValid = PurchaseTicketValidator.store(req.body);
    if (isValid.fails()) {
       return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:CommonHelper.errorsValidate(isValid.errors.errors)}));
    }
    // const purchasedTickets =await this.checkTicketsById(req.body.user_id,req.body.ticket_id);
    // if(purchasedTickets){
    //     return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.purchaseTicket.already_purchase')}))
    // }
    const PurchaseTicketData = new PurchaseTicket({
        user_id: req.body.user_id,
        ticket_id: req.body.ticket_id,
        game_id: req.body.game_id,
        transaction_id: req.body.transaction_id,
        created_at: moment.utc().valueOf(),
        updated_at: moment.utc().valueOf(),
        status:ConstantJs.activeStatus
    });

    const ticketData = await Ticket.getDataById(PurchaseTicketData.ticket_id);
    PurchaseTicketData.ticket_price=ticketData.price ,
    PurchaseTicketData.entries=ticketData.entries

    const walletData = new WalletSchema({
        user_id: PurchaseTicketData.user_id,
        transaction_amount : PurchaseTicketData.ticket_price,
        ticket_id :PurchaseTicketData.ticket_id,
        type : 0,
        transaction_note : ConstantJs.debit_transaction_note,
        transaction_id : PurchaseTicketData.transaction_id,
        status: ConstantJs.activeStatus,
        created_at: moment.utc().valueOf(),
        updated_at: moment.utc().valueOf(),
    });

    const userData = await UserModel.getById(PurchaseTicketData.user_id)
    if( userData.total_balance >=  PurchaseTicketData.ticket_price ){
        PurchaseTicketData.save(function (error, data) {
            if (error) {
                return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.something_went_wrong')}))
            } else {
                walletData.save(async (error, data)=> {
                    if (error) {
                        return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.something_went_wrong')}))
                    } else {
                        await User.updateOne(
                            { _id: mongoose.Types.ObjectId(PurchaseTicketData.user_id) },
                            { $inc: { total_balance:  -Number(PurchaseTicketData.ticket_price) } }
                        )
                    }
                    return next(UtilJs.generateNormalOutput({status:ConstantJs.successStatus,message:trans.lang('message.purchaseTicket.add_success')}))
                });

            }
        });
    }
    else{
        return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.wallet.insufficient')}))
    }
};

module.exports.getById = function (req,res, next) {
    var s_data = {user_id: mongoose.Types.ObjectId(req.body.user_id)};
    var project = {
        "_id": "$_id",
        "ticket_id": "$ticket_id",
        "ticketTitle": "$_ticket.title",
        "ticketPrice": "$_ticket.price",
        "ticketPurchase": "$_ticket.created_at",
        "gameTitle": "$_game.title",
        "gameDate": "$_game.created_at",
        "game_id": "$game_id",
        "ticket_price": "$ticket_price",
        "entries": "$entries",
        "status": "$status",
        "created_at": "$created_at",
        "updated_at": "$updated_at",
    };
    PurchaseTicket.aggregate([
        { $lookup: { from: "tickets", localField: "ticket_id", foreignField: "_id", as: "_ticket" } },
        { $unwind: { "path": "$_ticket", "preserveNullAndEmptyArrays": false } },
        { $lookup: { from: "games", localField: "game_id", foreignField: "_id", as: "_game" } },
        { $unwind: { "path": "$_game", "preserveNullAndEmptyArrays": false } },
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
                    return next(UtilJs.generateOutput(data,err));
                });
            }
            else{
            return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.something_went_wrong')}))
            }
    });
};

// module.exports.list = async function (req,res, next) {
//     let page = (req.body.page !== undefined && req.body.page !== '') ? req.body.page : 1;
//     let perPage = locals.pages;
//     let start = parseInt(page * perPage) - perPage;
//     var s_data = {
//         status: {$ne:2}
//     };
//     var project = {
//         "_id": "$_id",
//         "title": "$title",
//         "points": "$points",
//         "status": "$status",
//         "created_at": "$created_at",
//         "updated_at": "$updated_at",
//     };
//     PointsCategory.aggregate([
//         { $match: s_data },
//         { $sort: { _id: -1 } },
//         { $skip: Number(start) },
//         { $limit: Number(perPage) },
//         { $project: project },
//     ], async function (err, data) {
//         let total = await PointsCategory.aggregate([
//             { $match: s_data },
//             { $project: project },
//         ]);       
//         total = total ? total.length : 0;
//         if(data && data.length > 0){
//             await data.reduce(function (promiesRes, row, index) {
//                 return promiesRes.then(function (data_d) {
//                     return new Promise(async function (resolve, reject) {
//                         // if (row.images && row.images.length > 0) {
//                             //     row.images = await userHelper.productImage(row.images[0]);
//                         // }
//                         row.created_at = moment(row.created_at).format('DD-MM-YYYY');
//                         row.updated_at = moment(row.updated_at).format('DD-MM-YYYY');
                        
//                         resolve(row);
//                     });
//                 });
//             }, 
//             Promise.resolve(null)).then(function (arrayOfResults) {
//                 return next({ status: 1, message: trans.lang('message.loaded_success'),data:data, totalRecords: total });
//             });
//         }
//     });
// }

// module.exports.getById = function (_id,next) {
//     var s_data = {_id: mongoose.Types.ObjectId(_id)};
//     var project = {
//         "_id": "$_id",
//         "title": "$title",
//         "pointCategory": "$pointCategory",
//         "status": "$status",
//         "created_at": "$created_at",
//         "updated_at": "$updated_at",
//     };
//     PointsCategory.aggregate([
//         { $match: s_data },
//         { $project: project },
//     ], async function (err, data) {
//             if(data && data.length > 0){
//                 await data.reduce(function (promiesRes, row, index) {
//                     return promiesRes.then(function (data_d) {
//                         return new Promise(async function (resolve, reject) {
//                             row.created_at = moment(row.created_at).format('DD-MM-YYYY');
//                             row.updated_at = moment(row.updated_at).format('DD-MM-YYYY');
//                             resolve(row);
//                         });
//                     });
//                 }, Promise.resolve(null)).then(function (arrayOfResults) {
//                     return next(UtilJs.generateOutput(data[0],err));
//                 });
//             }
//     });
// };

// module.exports.update = async function (req,res, next) {
   
//     const isValid = PointsCategoryValidator.update(req.body);
//     if (isValid.fails()) {
//         return next({ status: 2, message: CommonHelper.errorsValidate(isValid.errors.errors) });
//     }
//     const pointsCategoryData = {
//         "title": req.body.title,
//         "points": req.body.points,
//         "status": ConstantJs.successStatus,
//         "updated_at": moment.utc().valueOf(),
//     }
//     PointsCategory.findOneAndUpdate({_id: mongoose.Types.ObjectId(req.body._id)}, pointsCategoryData,async function (err, data) {

//         if (err) {
//             return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.something_went_wrong')}))
//         }
//         if (!data) {
//             return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.something_went_wrong')}))
//         }
//         if(data){
//             return next(UtilJs.generateNormalOutput({status:ConstantJs.successStatus,message:trans.lang('message.update_success')}))
//         }
//         // const dd = await Game.findById(req.body._id);
//         // return next(UtilJs.generateOutput(dd,err))
//     });
// };
        