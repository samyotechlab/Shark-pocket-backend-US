const mongoose = require("mongoose");
const PurchaseTicket = require("../schemas/PurchaseTicket");
const WalletSchema = require("../schemas/Wallet");
const User = require("../schemas/User");
const PurchaseTicketValidator = require("./validators/PurchaseTicketValidator");
const UserModel = require("./User");
const UserHelper = require("../../helpers/UserHelper.js");
// const Wallet = require('./Wallet')
const CommonHelper = require("../../helpers/CommonHelper.js");
const ConstantJs = require("../../helpers/Constant.js");
const UtilJs = require("../../helpers/Util.js");
const Ticket = require("../Ticket");
const BonusWallet = require("../schemas/BonusWallet.js");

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

module.exports.getSumOfPurchaseTicketEntries = (user_id, ticket_id) => {
  return new Promise(function (resolve, reject) {
    PurchaseTicket.aggregate(
      [
        {
          $match: {
            user_id: mongoose.Types.ObjectId(user_id),
            ticket_id: mongoose.Types.ObjectId(ticket_id),
          },
        },
        {
          $group: {
            _id: "$user_id",
            totalEntries: { $sum: "$entries" },
          },
        },
      ],
      async function (err, data) {
        return resolve(data && data.length > 0 ? data[0].totalEntries : 0);
      }
    );
  });
};

module.exports.deleteTicketWhenEntriesZero = (user_id, ticket_id) => {
  PurchaseTicket.updateOne(
    {
      user_id: mongoose.Types.ObjectId(user_id),
      ticket_id: mongoose.Types.ObjectId(ticket_id),
    },
    { status: ConstantJs.deleteStatus },
    function (err) {
      return UtilJs.delete(err);
    }
  );
};

// module.exports.store = async function (req, res, next) {
//   const isValid = PurchaseTicketValidator.store(req.body);
//   if (isValid.fails()) {
//     return next(
//       UtilJs.generateNormalOutput({
//         status: ConstantJs.failStatus,
//         message: CommonHelper.errorsValidate(isValid.errors.errors),
//       })
//     );
//   }
//   // const purchasedTickets =await this.checkTicketsById(req.body.user_id,req.body.ticket_id);
//   // if(purchasedTickets){
//   //     return next(UtilJs.generateNormalOutput({status:ConstantJs.failStatus,message:trans.lang('message.purchaseTicket.already_purchase')}))
//   // }
//   const PurchaseTicketData = new PurchaseTicket({
//     user_id: req.body.user_id,
//     ticket_id: req.body.ticket_id,
//     game_id: req.body.game_id,
//     transaction_id: CommonHelper.generateCustomId(),
//     created_at: moment.utc().valueOf(),
//     updated_at: moment.utc().valueOf(),
//     status: ConstantJs.activeStatus,
//   });

//   const ticketData = await Ticket.getDataById(PurchaseTicketData.ticket_id);
//   (PurchaseTicketData.ticket_price = ticketData.price),
//     (PurchaseTicketData.entries = ticketData.entries);

//   const walletData = new WalletSchema({
//     user_id: PurchaseTicketData.user_id,
//     transaction_amount: PurchaseTicketData.ticket_price,
//     ticket_id: PurchaseTicketData.ticket_id,
//     type: 0,
//     transaction_note: ConstantJs.debit_transaction_note,
//     transaction_id: PurchaseTicketData.transaction_id,
//     status: ConstantJs.activeStatus,
//     created_at: moment.utc().valueOf(),
//     updated_at: moment.utc().valueOf(),
//   });

//   const userData = await UserModel.getById(PurchaseTicketData.user_id);

//   if (
//     (userData.total_balance || 0) +
//       (userData.total_earning || 0) +
//       (userData.bonus_wallet || 0) >=
//     PurchaseTicketData.ticket_price
//   ) {
//     PurchaseTicketData.save(function (error, data) {
//       if (error) {
//         return next(
//           UtilJs.generateNormalOutput({
//             status: ConstantJs.failStatus,
//             message: trans.lang("message.something_went_wrong"),
//           })
//         );
//       } else {
//         walletData.save(async (error, data) => {
//           if (error) {
//             return next(
//               UtilJs.generateNormalOutput({
//                 status: ConstantJs.failStatus,
//                 message: trans.lang("message.something_went_wrong"),
//               })
//             );
//           } else {
//             await User.updateOne(
//               { _id: mongoose.Types.ObjectId(PurchaseTicketData.user_id) },
//               {
//                 $inc: {
//                   total_balance: -Number(PurchaseTicketData.ticket_price),
//                 },
//               }
//             );
//           }
//           return next(
//             UtilJs.generateNormalOutput({
//               status: ConstantJs.successStatus,
//               message: trans.lang("message.purchaseTicket.add_success"),
//             })
//           );
//         });
//       }
//     });
//   } else {
//     return next(
//       UtilJs.generateNormalOutput({
//         status: ConstantJs.failStatus,
//         message: trans.lang("message.wallet.insufficient"),
//       })
//     );
//   }
// };

module.exports.getById = function (req, res, next) {
  var s_data = { user_id: mongoose.Types.ObjectId(req.body.user_id) };
  var project = {
    _id: "$_id",
    ticket_id: "$ticket_id",
    ticketTitle: "$_ticket.title",
    ticketPrice: "$_ticket.price",
    ticketPurchase: "$_ticket.created_at",
    gameTitle: "$_game.title",
    gameDate: "$_game.created_at",
    game_id: "$game_id",
    ticket_price: "$ticket_price",
    entries: "$entries",
    status: "$status",
    created_at: "$created_at",
    updated_at: "$updated_at",
  };
  PurchaseTicket.aggregate(
    [
      {
        $lookup: {
          from: "tickets",
          localField: "ticket_id",
          foreignField: "_id",
          as: "_ticket",
        },
      },
      { $unwind: { path: "$_ticket", preserveNullAndEmptyArrays: false } },
      {
        $lookup: {
          from: "games",
          localField: "game_id",
          foreignField: "_id",
          as: "_game",
        },
      },
      { $unwind: { path: "$_game", preserveNullAndEmptyArrays: false } },
      { $match: s_data },
      { $project: project },
    ],
    async function (err, data) {
      if (data && data.length > 0) {
        await data
          .reduce(function (promiesRes, row, index) {
            return promiesRes.then(function (data_d) {
              return new Promise(async function (resolve, reject) {
                row.created_at = moment(row.created_at).format("DD-MM-YYYY");
                row.updated_at = moment(row.updated_at).format("DD-MM-YYYY");
                resolve(row);
              });
            });
          }, Promise.resolve(null))
          .then(function (arrayOfResults) {
            return next(UtilJs.generateOutput(data, err));
          });
      } else {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: trans.lang("message.something_went_wrong"),
          })
        );
      }
    }
  );
};

module.exports.getUserActiveTickets = async function (req, res, next) {
  let page =
    req.body.page !== undefined && req.body.page !== "" ? req.body.page : 1;
  let perPage = locals.pages;
  let start = parseInt(page * perPage) - perPage;

  var s_data = {
    status: { $ne: 2 },
    user_id: mongoose.Types.ObjectId(req.body.user_id),
  };

  var project = {
    _id: "$_id",
    game_id: "$game_id",
    game_title: "$game.title",
    game_image: "$game.image",
    game_winning_cost: "$game.winning_cost",
    game_description: "$game.description",
    game_start_date: "$game.start_date",
    game_end_date: "$game.end_date",
  };
  PurchaseTicket.aggregate(
    [
      {
        $lookup: {
          from: "tickets",
          localField: "ticket_id",
          foreignField: "_id",
          as: "_ticket",
        },
      },
      { $unwind: { path: "$_ticket", preserveNullAndEmptyArrays: false } },
      {
        $lookup: {
          from: "games",
          localField: "game_id",
          foreignField: "_id",
          as: "game",
        },
      },
      { $unwind: { path: "$game", preserveNullAndEmptyArrays: true } },
      { $match: s_data },
      { $sort: { _id: -1 } },
      {
        $group: {
          _id: "$game_id",
          game: { $first: "$game" },
        },
      },
      { $skip: Number(start) },
      { $limit: Number(perPage) },
      { $project: project },
    ],
    async function (err, data) {
      let total = await PurchaseTicket.aggregate([
        { $match: s_data },
        { $project: project },
      ]);
      total = total ? total.length : 0;
      if (data && data.length > 0) {
        await data
          .reduce(function (promiesRes, row, index) {
            return promiesRes.then(function (data_d) {
              return new Promise(async function (resolve, reject) {
                if (row.game_image && row.game_image.length > 0) {
                  row.game_image = await UserHelper.gameImage(row.game_image); // Assuming you pass the correct argument to game_image function
                }
                row.start_date = moment(row.start_date).format("DD-MM-YYYY");
                row.end_date = moment(row.end_date).format("DD-MM-YYYY");
                row.created_at = moment(row.created_at).format("DD-MM-YYYY");
                row.updated_at = moment(row.updated_at).format("DD-MM-YYYY");

                resolve(row);
              });
            });
          }, Promise.resolve(null))
          .then(function (arrayOfResults) {
            return next({
              status: 1,
              message: trans.lang("message.loaded_success"),
              data: data,
              totalRecords: total,
            });
          });
      } else {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: trans.lang("message.ticket.not_found"),
          })
        );
      }
    }
  );
};

module.exports.store = async function (req, res, next) {
  const isValid = PurchaseTicketValidator.store(req.body);
  if (isValid.fails()) {
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: CommonHelper.errorsValidate(isValid.errors.errors),
      })
    );
  }
  const PurchaseTicketData = new PurchaseTicket({
    user_id: req?.body?.user_id,
    ticket_id: req?.body?.ticket_id,
    game_id: req?.body?.game_id,
    transaction_id: CommonHelper?.generateCustomId(),
    created_at: moment.utc().valueOf(),
    updated_at: moment.utc().valueOf(),
    status: ConstantJs?.activeStatus,
  });

  const ticketData = await Ticket?.getDataById(PurchaseTicketData.ticket_id);
  PurchaseTicketData.ticket_price = ticketData?.price;
  PurchaseTicketData.entries = ticketData?.entries;

  const walletData = new WalletSchema({
    user_id: PurchaseTicketData?.user_id,
    transaction_amount: PurchaseTicketData?.ticket_price,
    ticket_id: PurchaseTicketData?.ticket_id,
    type: 0,
    transaction_note: ConstantJs.debit_transaction_note,
    transaction_id: PurchaseTicketData?.transaction_id,
    status: ConstantJs.activeStatus,
    created_at: moment.utc().valueOf(),
    updated_at: moment.utc().valueOf(),
  });

  const bonus_wallet = new BonusWallet({
    user_id: req?.body?.user_id,
    transaction_id: PurchaseTicketData?.transaction_id,
    gst_amount: 1,
    type: 0,
    note: "bonus wallet credit successfully",
    created_at: moment.utc().valueOf(),
    updated_at: moment.utc().valueOf(),
  })

  const userData = await UserModel.getById(PurchaseTicketData?.user_id);
  const totalBalance = userData?.total_balance || 0;
  const totalEarning = userData?.total_earning || 0;
  const bonusWallet = userData?.bonus_wallet || 0;

  if (
    totalBalance + totalEarning + bonusWallet >=
    PurchaseTicketData?.ticket_price
  ) {
    console.log("------->if")
    let remainingAmount = PurchaseTicketData?.ticket_price;


    const balanceUpdates = {};
    const updatedBalance = {};

    if (totalBalance >= remainingAmount) {
      balanceUpdates.total_balance = -remainingAmount;
      updatedBalance.total_balance = remainingAmount;
      console.log("updatedBalance.total_balance",updatedBalance.total_balance)
      remainingAmount = 0;
    } else {
      console.log("remaining amount ----- ",remainingAmount)
      console.log("balanceUpdates.total_balance",balanceUpdates.total_balance,totalBalance)
      balanceUpdates.total_balance = -totalBalance;
      updatedBalance.total_balance = totalBalance;
      console.log("updatedBalance.total_balance",updatedBalance.total_balance)
      remainingAmount -= totalBalance;
      console.log("remainingAmount",remainingAmount)
    }

    if (remainingAmount > 0 && totalEarning > 0) {
      console.log("totalEarning",totalEarning)
      if (totalEarning >= remainingAmount) {
        console.log("remainingAmount",remainingAmount)
        balanceUpdates.total_earning = -remainingAmount;
        updatedBalance.total_earning = remainingAmount;
        remainingAmount = 0;
        console.log("balanceUpdates.total_earning",balanceUpdates.total_earning)
      } else {
        console.log(" balanceUpdates.total_earning", balanceUpdates.total_earning)
        balanceUpdates.total_earning = -totalEarning;
        updatedBalance.total_earning = totalEarning;
        remainingAmount -= totalEarning;
        console.log("remainingAmount",remainingAmount)   
       }
    }

    if (remainingAmount > 0 && bonusWallet > 0) {
      console.log("bonusWallet",bonusWallet)
      if (bonusWallet >= remainingAmount) {
        console.log("remainingAmount",remainingAmount)
        balanceUpdates.bonus_wallet = -remainingAmount;
        updatedBalance.bonus_wallet = remainingAmount;
        remainingAmount = 0;
        console.log("balanceUpdates.bonus_wallet",balanceUpdates.bonus_wallet)
      } else {
        console.log("balanceUpdates.bonus_wallet",balanceUpdates.bonus_wallet)
        balanceUpdates.bonus_wallet = -bonusWallet;
        updatedBalance.bonus_wallet = bonusWallet;
        remainingAmount -= bonusWallet;
        console.log("remainingAmount",remainingAmount)   
      }
    }

    console.log("updatedBalance.total_balance",updatedBalance.total_balance)
    console.log("updatedBalance.total_balance",updatedBalance.total_earning)
    console.log("updatedBalance.total_balance",updatedBalance.bonus_wallet)




    PurchaseTicketData.save(async (error, data) => {
      if (error) {
        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.failStatus,
            message: trans.lang("message.something_went_wrong"),
          })
        );
      }

      walletData.save(async (error, data) => {
        if (error) {
          return next(
            UtilJs.generateNormalOutput({
              status: ConstantJs.failStatus,
              message: trans.lang("message.something_went_wrong"),
            })
          );
        }

        bonus_wallet.save(async (error,data)=>{
          console.log("data",data)
          if (error) {
            return next(
              UtilJs.generateNormalOutput({
                status: ConstantJs.failStatus,
                message: trans.lang("message.something_went_wrong"),
              })
            );
          }

        await User.updateOne(
          { _id: mongoose.Types.ObjectId(PurchaseTicketData?.user_id) },
          { $inc: balanceUpdates }
        );


        return next(
          UtilJs.generateNormalOutput({
            status: ConstantJs.successStatus,
            message: trans.lang("message.purchaseTicket.add_success"),
          })
        );
      });
      });

    });
  } else {
    console.log("------->else")
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: trans.lang("message.wallet.insufficient"),
        total_balance : totalBalance,
        total_earning :totalEarning,
        bonus_wallet : bonusWallet
      })
    );
  }
};
