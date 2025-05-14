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
const Winnings = require("../schemas/Winnings.js");
const moment = require("moment");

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
          $project: {
            _id: 0,
            entries: 1,
          },
        },
      ],
      async function (err, data) {
        if (err) return reject(err);
        return resolve(data && data.length > 0 ? data[0].entries : 0);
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


module.exports.getById = function (req, res, next) {
  try {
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
              message: "Something Went Wrong",
            })
          );
        }
      }
    );
  } catch (error) {
    console.error("Error in getting PurchaseTicket by ID:", error);
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: "Something Went Wrong",
      })
    );

  }
};

module.exports.getUserActiveTickets = async function (req, res, next) {
  try {
    let page =
      req.body.page !== undefined && req.body.page !== "" ? req.body.page : 1;
    let perPage = req.body.perPage !== undefined && req.body.perPage !== "" ? req.body.perPage : 10;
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
                message: "Data Loaded Successfully",
                data: data,
                totalRecords: total,
              });
            });
        } else {
          return next(
            UtilJs.generateNormalOutput({
              status: ConstantJs.failStatus,
              message: "Ticket Not Found",
            })
          );
        }
      }
    );
  } catch (error) {
    console.error("Error in getting active tickets:", error);
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: "Something Went Wrong",
      })
    );

  }
};

module.exports.store = async function (req, res, next) {
  try {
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


    const userData = await UserModel.getById(PurchaseTicketData?.user_id);
    console.log("userData", userData)
    const totalBalance = userData?.total_balance || 0;
    const totalEarning = userData?.total_earning || 0;
    const bonusWallet = userData?.bonus_wallet || 0;
    const wallet = userData?.wallet

    if (
      totalBalance + totalEarning + bonusWallet + wallet >=
      PurchaseTicketData?.ticket_price
    ) {
      let remainingAmount = PurchaseTicketData?.ticket_price;
      const balanceUpdates = {};
      const updatedBalance = {};

      if (totalBalance >= remainingAmount) {
        balanceUpdates.total_balance = -remainingAmount;
        updatedBalance.total_balance = remainingAmount;
        remainingAmount = 0;
      } else {
        balanceUpdates.total_balance = -totalBalance;
        updatedBalance.total_balance = totalBalance;
        remainingAmount -= totalBalance;
      }

      if (remainingAmount > 0 && bonusWallet > 0) {
        if (bonusWallet >= remainingAmount) {
          balanceUpdates.bonus_wallet = -remainingAmount;
          updatedBalance.bonus_wallet = remainingAmount;
          remainingAmount = 0;
        } else {
          balanceUpdates.bonus_wallet = -bonusWallet;
          updatedBalance.bonus_wallet = bonusWallet;
          remainingAmount -= bonusWallet;
        }
      }

      if (remainingAmount > 0 && wallet > 0) {
        if (wallet >= remainingAmount) {
          balanceUpdates.wallet = -remainingAmount;
          updatedBalance.wallet = remainingAmount;
          remainingAmount = 0;
        } else {
          balanceUpdates.wallet = -wallet;
          updatedBalance.wallet = wallet;
          remainingAmount -= wallet;
        }
      }

      if (remainingAmount > 0 && totalEarning > 0) {
        if (totalEarning >= remainingAmount) {
          balanceUpdates.total_earning = -remainingAmount;
          updatedBalance.total_earning = remainingAmount;
        } else {
          balanceUpdates.total_earning = -totalEarning;
          updatedBalance.total_earning = totalEarning;
          remainingAmount -= totalEarning;
        }
      }
      console.log("balanceUpdates", updatedBalance.wallet)
      if (updatedBalance.total_balance > 0) {
        const walletData = new WalletSchema({
          user_id: PurchaseTicketData?.user_id,
          transaction_amount: updatedBalance.total_balance,
          ticket_id: PurchaseTicketData?.ticket_id,
          type: ConstantJs.debit,
          transaction_note: ConstantJs.debit_transaction_note,
          transaction_id: PurchaseTicketData?.transaction_id,
          status: ConstantJs.activeStatus,
          created_at: moment.utc().valueOf(),
          updated_at: moment.utc().valueOf(),
        });
        walletData.save(async (error, data) => {
          if (error) {
            return next(
              UtilJs.generateNormalOutput({
                status: ConstantJs.failStatus,
                message: "Something Went Wrong",
              })
            );
          }
        });
      }

      if (updatedBalance.bonus_wallet > 0) {
        const bonus_wallet = new BonusWallet({
          user_id: req?.body?.user_id,
          gst_amount: updatedBalance.bonus_wallet,
          type: ConstantJs.debit,
          transaction_id: PurchaseTicketData?.transaction_id,
          note: ConstantJs.debit_bonus_transaction_note,
          created_at: moment.utc().valueOf(),
          updated_at: moment.utc().valueOf(),
        });

        bonus_wallet.save(async (error, data) => {
          if (error) {
            return next(
              UtilJs.generateNormalOutput({
                status: ConstantJs.failStatus,
                message: "Something Went Wrong",
              })
            );
          }
        });
      }

      if (updatedBalance.total_earning > 0) {
        const winning_wallet = new Winnings({
          user_id: req?.body?.user_id,
          user_amount: updatedBalance.total_earning,
          type: ConstantJs.debit,
          transaction_id: PurchaseTicketData?.transaction_id,
          transaction_note: ConstantJs.debit_winning_transaction_note,
          created_at: moment.utc().valueOf(),
          updated_at: moment.utc().valueOf(),
        });

        winning_wallet.save(async (error, data) => {
          if (error) {
            return next(
              UtilJs.generateNormalOutput({
                status: ConstantJs.failStatus,
                message: "Something Went Wrong",
              })
            );
          }
        });
      }




      PurchaseTicketData.save(async (error, data) => {
        if (error) {
          return next(
            UtilJs.generateNormalOutput({
              status: ConstantJs.failStatus,
              message: "Something Went Wrong",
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
            message: "Ticket Purchased Successfully",
          })
        );

      });
    } else {
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: "Insufficient Balance",
          total_balance: totalBalance,
          total_earning: totalEarning,
          bonus_wallet: bonusWallet
        })
      );
    }
  } catch (error) {
    console.error("Error in storing purchase ticket:", error);
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: "Something Went Wrong",
      })
    );

  }
};


module.exports.getPurchaseCountByTicketId = async (game_id) => {
  try {
    const result = await PurchaseTicket.aggregate([
      {
        $match: {
          game_id: mongoose.Types.ObjectId(game_id), // Match the game_id
        },
      },
      {
        $group: {
          _id: null,
          totalCount: { $sum: 1 }, // Count number of documents
        },
      },
    ]);
    return result.length > 0 ? result[0].totalCount : 0; // Return the total count or 0 if no matches
  } catch (error) {
    console.error("Error in getPurchaseCountByTicketId:", error);
    throw new Error("Something went wrong while fetching purchase count.");
  }
};