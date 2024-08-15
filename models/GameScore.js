const mongoose = require('mongoose');
const GameScore = require('./schemas/GameScore.js');
const CommonHelper = require('../helpers/CommonHelper.js');
const ConstantJs = require('../helpers/Constant.js')
const UtilJs = require('../helpers/Util.js');

module.exports.list = async function (req, res, next) {
    let page = (req.body.page !== undefined && req.body.page !== '') ? req.body.page : 1;
    let perPage = locals.pages;
    let start = parseInt(page * perPage) - perPage;
    var s_data = {
        status: { $ne: 2 },
    };
    if (req.body.type !== undefined) {
        s_data = Object.assign(s_data, { game_id: mongoose.Types.ObjectId(req.body.game_id) })
    }
    var project = {
        "_id": "$_id",
        "ticket_id": "$ticket_id",
        "ticketTitle": "$_ticket.title",
        "ticketPrice": "$_ticket.price",
        "ticketPurchase": "$_ticket.created_at",
        "gameTitle": "$_game.title",
        "gameDate": "$_game.created_at",
        "game_id": "$game_id",
        "userName": "$_user.name",
        "score": "$score",
        "time_lapse": "$time_lapse",
        "status": "$status",
        "wrong_selection": {
            "selected": "$wrong_selection.selected",
            "assignedScore": "$wrong_selection.assignedScore",
            "score": "$wrong_selection.score",
        },
        "prime_number": {
            "selected": "$prime_number.selected",
            "assignedScore": "$prime_number.assignedScore",
            "score": "$prime_number.score",
        },
        "pair_first_number": {
            "selected": "$pair_first_number.selected",
            "assignedScore": "$pair_first_number.assignedScore",
            "score": "$pair_first_number.score",
        },
        "pair_second_number": {
            "selected": "$pair_second_number.selected",
            "assignedScore": "$pair_second_number.assignedScore",
            "score": "$pair_second_number.score",
        },
        "single_digit": {
            "selected": "$single_digit.selected",
            "assignedScore": "$single_digit.assignedScore",
            "score": "$single_digit.score",
        },
        "double_digit": {
            "selected": "$double_digit.selected",
            "assignedScore": "$double_digit.assignedScore",
            "score": "$double_digit.score",
        },
        "triple_digit": {
            "selected": "$triple_digit.selected",
            "assignedScore": "$triple_digit.assignedScore",
            "score": "$triple_digit.score",
        },
        "created_at": "$created_at",
        "updated_at": "$updated_at",
    };
    GameScore.aggregate([
        { $match: s_data },
        { $lookup: { from: "tickets", localField: "ticket_id", foreignField: "_id", as: "_ticket" } },
        { $unwind: { "path": "$_ticket", "preserveNullAndEmptyArrays": false } },
        { $lookup: { from: "games", localField: "game_id", foreignField: "_id", as: "_game" } },
        { $unwind: { "path": "$_game", "preserveNullAndEmptyArrays": false } },
        { $lookup: { from: "users", localField: "user_id", foreignField: "_id", as: "_user" } },
        { $unwind: { "path": "$_user", "preserveNullAndEmptyArrays": false } },
        { $sort: { score: -1 } },
        { $skip: Number(start) },
        { $limit: Number(perPage) },
        { $project: project },
    ], async function (err, data) {
        let total = await GameScore.aggregate([
            { $match: s_data },
            { $project: project },
        ]);
        total = total ? total.length : 0;
        if (data && data.length > 0) {
            let ranking = 1
            await data.reduce(function (promiesRes, row, index) {
                return promiesRes.then(function (data_d) {
                    return new Promise(async function (resolve, reject) {
                        if (row.images && row.images.length > 0) {
                            row.images = await userHelper.gameImage(row.images[0]);
                        }
                        row.created_at = moment(row.created_at).format('DD-MM-YYYY');
                        row.updated_at = moment(row.updated_at).format('DD-MM-YYYY');
                        row.gameDate = moment(row.gameDate).format('DD-MM-YYYY');
                        row.ranking = ranking++
                        resolve(row);
                    });
                });
            },
                Promise.resolve(null)).then(function (arrayOfResults) {
                    return next({ status: 1, message: trans.lang('message.loaded_success'), data: data, totalRecords: total });
                });
        }
        else {
            return next({ status: 0, data: [], message: trans.lang('message.data_not_found') })
        }
    });
};

module.exports.getById = function (req, res, next) {
    var s_data = { game_id: mongoose.Types.ObjectId(req.body.game_id) };
    var project = {
        "_id": "$_id",
        "user_id": "$user_id",
        "ticket_id": "$ticket_id",
        "score": "$score",
        "time_lapse": "$time_lapse",
        "status": "$status",
        "created_at": "$created_at",
        "updated_at": "$updated_at",
    };
    GameScore.aggregate([
        { $match: s_data },
        { $project: project },
    ], async function (err, data) {
        if (data && data.length > 0) {
            await data.reduce(function (promiesRes, row, index) {
                return promiesRes.then(function (data_d) {
                    return new Promise(async function (resolve, reject) {
                        row.created_at = moment(row.created_at).format('DD-MM-YYYY');
                        row.updated_at = moment(row.updated_at).format('DD-MM-YYYY');
                        resolve(row);
                    });
                });
            }, Promise.resolve(null)).then(function (arrayOfResults) {
                return next(UtilJs.generateOutput(data, err));
            });
        }
        else {
            return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: trans.lang('message.gameScore.not_found') }))
        }
    });
};

module.exports.getByUserId = function (req, res, next) {
    var s_data = { user_id: mongoose.Types.ObjectId(req.body.user_id) };
    var project = {
        "_id": "$_id",
        "ticket_id": "$ticket_id",
        "ticketTitle": "$_ticket.title",
        "ticketPrice": "$_ticket.price",
        "ticketPurchase": "$_ticket.created_at",
        "gameTitle": "$_game.title",
        "game_id": "$game_id",
        "score": "$score",
        "time_lapse": "$time_lapse",
        "status": "$status",
        "wrong_selection": {
            "selected": "$wrong_selection.selected",
            "assignedScore": "$wrong_selection.assignedScore",
            "score": "$wrong_selection.score",
        },
        "prime_number": {
            "selected": "$prime_number.selected",
            "assignedScore": "$prime_number.assignedScore",
            "score": "$prime_number.score",
        },
        "pair_first_number": {
            "selected": "$pair_first_number.selected",
            "assignedScore": "$pair_first_number.assignedScore",
            "score": "$pair_first_number.score",
        },
        "pair_second_number": {
            "selected": "$pair_second_number.selected",
            "assignedScore": "$pair_second_number.assignedScore",
            "score": "$pair_second_number.score",
        },
        "single_digit": {
            "selected": "$single_digit.selected",
            "assignedScore": "$single_digit.assignedScore",
            "score": "$single_digit.score",
        },
        "double_digit": {
            "selected": "$double_digit.selected",
            "assignedScore": "$double_digit.assignedScore",
            "score": "$double_digit.score",
        },
        "triple_digit": {
            "selected": "$triple_digit.selected",
            "assignedScore": "$triple_digit.assignedScore",
            "score": "$triple_digit.score",
        },
        "created_at": "$created_at",
        "updated_at": "$updated_at",
    };
    GameScore.aggregate([
        { $lookup: { from: "tickets", localField: "ticket_id", foreignField: "_id", as: "_ticket" } },
        { $unwind: { "path": "$_ticket", "preserveNullAndEmptyArrays": false } },
        { $lookup: { from: "games", localField: "game_id", foreignField: "_id", as: "_game" } },
        { $unwind: { "path": "$_game", "preserveNullAndEmptyArrays": false } },
        { $match: s_data },
        { $project: project },
    ], async function (err, data) {
        if (data && data.length > 0) {
            await data.reduce(function (promiesRes, row, index) {
                return promiesRes.then(function (data_d) {
                    return new Promise(async function (resolve, reject) {
                        row.created_at = moment(row.created_at).format('DD-MM-YYYY');
                        row.updated_at = moment(row.updated_at).format('DD-MM-YYYY');
                        row.ticketPurchase = moment(row.ticketPurchase).format('DD-MM-YYYY');
                        resolve(row);
                    });
                });
            }, Promise.resolve(null)).then(function (arrayOfResults) {
                return next(UtilJs.generateOutput(data, err));
            });
        }
        else {
            return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: trans.lang('message.gameScore.not_found') }))
        }
    });
};

module.exports.getByGameId = function (req, res, next) {
    var s_data = { game_id: mongoose.Types.ObjectId(req.body.game_id) };
    var project = {
        "_id": "$_id",
        "user_id": "$user_id",
        "userName": "$_user.name",
        "ticket_id": "$ticket_id",
        "ticketTitle": "$_ticket.title",
        "ticketPrice": "$_ticket.price",
        "ticketPurchase": "$_ticket.created_at",
        "gameTitle": "$_game.title",
        "game_id": "$game_id",
        "score": "$score",
        "wrong_selection": {
            "selected": "$wrong_selection.selected",
            "assignedScore": "$wrong_selection.assignedScore",
            "score": "$wrong_selection.score",
        },
        "prime_number": {
            "selected": "$prime_number.selected",
            "assignedScore": "$prime_number.assignedScore",
            "score": "$prime_number.score",
        },
        "pair_first_number": {
            "selected": "$pair_first_number.selected",
            "assignedScore": "$pair_first_number.assignedScore",
            "score": "$pair_first_number.score",
        },
        "pair_second_number": {
            "selected": "$pair_second_number.selected",
            "assignedScore": "$pair_second_number.assignedScore",
            "score": "$pair_second_number.score",
        },
        "single_digit": {
            "selected": "$single_digit.selected",
            "assignedScore": "$single_digit.assignedScore",
            "score": "$single_digit.score",
        },
        "double_digit": {
            "selected": "$double_digit.selected",
            "assignedScore": "$double_digit.assignedScore",
            "score": "$double_digit.score",
        },
        "triple_digit": {
            "selected": "$triple_digit.selected",
            "assignedScore": "$triple_digit.assignedScore",
            "score": "$triple_digit.score",
        },
        "status": "$status",
        "created_at": "$created_at",
        "updated_at": "$updated_at",
    };
    GameScore.aggregate([
        { $lookup: { from: "tickets", localField: "ticket_id", foreignField: "_id", as: "_ticket" } },
        { $unwind: { "path": "$_ticket", "preserveNullAndEmptyArrays": false } },
        { $lookup: { from: "users", localField: "user_id", foreignField: "_id", as: "_user" } },
        { $unwind: { "path": "$_user", "preserveNullAndEmptyArrays": false } },
        { $match: s_data },
        { $project: project },
        { $sort: { score: -1 } },
    ], async function (err, data) {
        if (data && data.length > 0) {
            await data.reduce(function (promiesRes, row, index) {
                return promiesRes.then(function (data_d) {
                    return new Promise(async function (resolve, reject) {
                        row.created_at = moment(row.created_at).format('DD-MM-YYYY');
                        row.updated_at = moment(row.updated_at).format('DD-MM-YYYY');
                        // row.ticketPurchase = moment(row.ticketPurchase).format('DD-MM-YYYY');
                        resolve(row);
                    });
                });
            }, Promise.resolve(null)).then(function (arrayOfResults) {
                return next(UtilJs.generateOutput(data, err));
            });
        }
        else {
            return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: trans.lang('message.gameScore.not_found') }))
        }
    });
};

module.exports.getTopUser = function (game_id, next) {
    var s_data = { game_id: mongoose.Types.ObjectId(game_id) };
    var project = {
        "_id": "$_id",
        "user_id": "$user_id",
        "userName": "$_user.name",
        "ticket_id": "$ticket_id",
        "ticketTitle": "$_ticket.title",
        "ticketPrice": "$_ticket.price",
        "ticketPurchase": "$_ticket.created_at",
        "gameTitle": "$_game.title",
        "game_id": "$game_id",
        "score": "$score",
        "wrong_selection": {
            "selected": "$wrong_selection.selected",
            "assignedScore": "$wrong_selection.assignedScore",
            "score": "$wrong_selection.score",
        },
        "prime_number": {
            "selected": "$prime_number.selected",
            "assignedScore": "$prime_number.assignedScore",
            "score": "$prime_number.score",
        },
        "pair_first_number": {
            "selected": "$pair_first_number.selected",
            "assignedScore": "$pair_first_number.assignedScore",
            "score": "$pair_first_number.score",
        },
        "pair_second_number": {
            "selected": "$pair_second_number.selected",
            "assignedScore": "$pair_second_number.assignedScore",
            "score": "$pair_second_number.score",
        },
        "single_digit": {
            "selected": "$single_digit.selected",
            "assignedScore": "$single_digit.assignedScore",
            "score": "$single_digit.score",
        },
        "double_digit": {
            "selected": "$double_digit.selected",
            "assignedScore": "$double_digit.assignedScore",
            "score": "$double_digit.score",
        },
        "triple_digit": {
            "selected": "$triple_digit.selected",
            "assignedScore": "$triple_digit.assignedScore",
            "score": "$triple_digit.score",
        },
        "status": "$status",
        "created_at": "$created_at",
        "updated_at": "$updated_at",
    };
    GameScore.aggregate([
        { $match: s_data },
        { $sort: { score: -1 } },
        { $project: project },
    ], async function (err, data) {
        if (data && data.length > 0) {
            await data.reduce(function (promiesRes, row, index) {
                return promiesRes.then(function (data_d) {
                    return new Promise(async function (resolve, reject) {
                        row.created_at = moment(row.created_at).format('DD-MM-YYYY');
                        row.updated_at = moment(row.updated_at).format('DD-MM-YYYY');
                        resolve(row);
                    });
                });
            }, Promise.resolve(null)).then(function (arrayOfResults) {
                return next(UtilJs.generateOutput(data[0], err));
            });
        }
    });
};

module.exports.getByDate = function (req, res, next) {
    let s_data = {};
    if (req.body.start_date && req.body.start_date != '' && req.body.end_date && req.body.end_date != '') {
        var start_date = moment(req.body.start_date, 'DD-MM-YYYY').startOf('day').format('x');
        var end_date = moment(req.body.end_date, 'DD-MM-YYYY').endOf('day').format('x');
        let obj = { $and: [{ created_at: { $gte: parseInt(start_date) } }, { created_at: { $lte: parseInt(end_date) } }] };

        s_data = Object.assign(s_data, obj)
    }
    var project = {
        "_id": "$_id",
        "ticket_id": "$ticket_id",
        "ticketTitle": "$_ticket.title",
        "ticketPrice": "$_ticket.price",
        "ticketPurchase": "$_ticket.created_at",
        "gameTitle": "$_game.title",
        "game_id": "$game_id",
        "userName": "$_user.name",
        "score": "$score",
        "time_lapse": "$time_lapse",
        "status": "$status",
        "created_at": "$created_at",
        "updated_at": "$updated_at",
    };
    GameScore.aggregate([
        { $lookup: { from: "tickets", localField: "ticket_id", foreignField: "_id", as: "_ticket" } },
        { $unwind: { "path": "$_ticket", "preserveNullAndEmptyArrays": false } },
        { $lookup: { from: "games", localField: "game_id", foreignField: "_id", as: "_game" } },
        { $unwind: { "path": "$_game", "preserveNullAndEmptyArrays": false } },
        { $lookup: { from: "users", localField: "user_id", foreignField: "_id", as: "_user" } },
        { $unwind: { "path": "$_user", "preserveNullAndEmptyArrays": false } },
        { $match: s_data },
        { $project: project },
        { $sort: { "score": -1 } },
    ], async function (err, data) {

        if (data.length > 0) {
            let total = await GameScore.aggregate([
                { $sort: { "_id": -1 } },
                { $project: project },
                { $match: s_data },
            ]);
            total = total ? total.length : 0;
            await data.reduce(function (promiesRes, row, index) {
                return promiesRes.then(function (data_d) {
                    return new Promise(async function (resolve, reject) {
                        row.created_at = moment(row.created_at).format('DD-MM-YYYY');
                        row.updated_at = moment(row.updated_at).format('DD-MM-YYYY');
                        resolve(row);
                    });
                });
            }, Promise.resolve(null)).then(function (arrayOfResults) {
                return next(UtilJs.generateOutput(data, err));
            });
            return next({ status: 1, message: trans.lang('message.loaded_success'), data: data, totalRecords: total });
        } else {

            return next(UtilJs.generateNormalOutput({ status: ConstantJs.failStatus, message: trans.lang('message.gameScore.not_found') }))
        }
    });
};

module.exports.getTopScoreUser = function (game_id) {
    return new Promise((resolve, reject) => {
        const s_data = { game_id: mongoose.Types.ObjectId(game_id) };
        const project = {
            "_id": "$_id",
            "user_id": "$user_id",
            "userName": "$_user.name",
            "ticket_id": "$ticket_id",
            "ticketTitle": "$_ticket.title",
            "ticketPrice": "$_ticket.price",
            "ticketPurchase": "$_ticket.created_at",
            "gameTitle": "$_game.title",
            "game_id": "$game_id",
            "score": "$score",
            "wrong_selection": {
                "selected": "$wrong_selection.selected",
                "assignedScore": "$wrong_selection.assignedScore",
                "score": "$wrong_selection.score",
            },
            "prime_number": {
                "selected": "$prime_number.selected",
                "assignedScore": "$prime_number.assignedScore",
                "score": "$prime_number.score",
            },
            "pair_first_number": {
                "selected": "$pair_first_number.selected",
                "assignedScore": "$pair_first_number.assignedScore",
                "score": "$pair_first_number.score",
            },
            "pair_second_number": {
                "selected": "$pair_second_number.selected",
                "assignedScore": "$pair_second_number.assignedScore",
                "score": "$pair_second_number.score",
            },
            "single_digit": {
                "selected": "$single_digit.selected",
                "assignedScore": "$single_digit.assignedScore",
                "score": "$single_digit.score",
            },
            "double_digit": {
                "selected": "$double_digit.selected",
                "assignedScore": "$double_digit.assignedScore",
                "score": "$double_digit.score",
            },
            "triple_digit": {
                "selected": "$triple_digit.selected",
                "assignedScore": "$triple_digit.assignedScore",
                "score": "$triple_digit.score",
            },
            "status": "$status",
            "created_at": "$created_at",
            "updated_at": "$updated_at",
        };
        GameScore.aggregate([
            { $match: s_data },
            { $sort: { score: -1 } },
            { $project: project },
        ], async function (err, data) {
            if (err) {
                return reject(err);
            }
            if (data && data.length > 0) {
                // Transform the dates in the data
                data.forEach(row => {
                    row.created_at = moment(row.created_at).format('DD-MM-YYYY');
                    row.updated_at = moment(row.updated_at).format('DD-MM-YYYY');
                });
                resolve(data[0], null);
            } else {
                resolve(null, null);
            }
        });
    });
};