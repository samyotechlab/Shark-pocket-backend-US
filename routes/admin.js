const express = require("express");
const router = express.Router();
const Auth = require("../middleware/Auth");
const {
  staticKeyDecryptionMiddleWare,
} = require("../middleware/DecryptMiddleware.js");
/* Authentication */
const AuthController = require("../controllers/admin/AuthController");
router.post("/login", AuthController.login);
router.get("/logout", AuthController.logout);

/* Games */
const GamesController = require("../controllers/admin/GamesController.js");
router.post("/game/store", Auth.adminLogin, GamesController.store);
router.post("/game/list", Auth.adminLogin, GamesController.list);
router.post("/game/delete", Auth.adminLogin, GamesController.delete);
router.post("/game/update", Auth.adminLogin, GamesController.update);
router.get("/game/byId/:_id", Auth.adminLogin, GamesController.getById);
router.post("/game/status", Auth.adminLogin, GamesController.status);
router.post(
  "/game/endGame",
  Auth.adminLogin,
  staticKeyDecryptionMiddleWare,
  GamesController.endGame
);

router.post(
  "/game/abandonedGame",
  Auth.adminLogin,
  staticKeyDecryptionMiddleWare,
  GamesController.abandonedGame
);


router.post("/addGameInfo", GamesController.addGameInfo);
router.put("/updateGameInfo/:info_id", GamesController.updateGameInfo);
router.get("/getGameInfo/:game_id", GamesController.getGameInfo);
router.delete(
  "/deleteGameInfo/:game_id/:info_id",
  GamesController.deleteGameInfo
);

/* User */
const UserController = require("../controllers/admin/UserController.js");
router.post("/userList", Auth.adminLogin, UserController.list);
router.post("/userDelete", Auth.adminLogin, UserController.delete);
router.get("/userById/:_id", Auth.adminLogin, UserController.getById);
router.post("/user/isVerified", Auth.adminLogin, UserController.isVerified);
router.post(
  "/user/generateRazorPayContactId",
  Auth.adminLogin,
  UserController.generateRazorPayContactId
);
/* Notification */
const NotificationController = require("../controllers/admin/NotificationController.js");
router.post(
  "/notification/store",
  Auth.adminLogin,
  NotificationController.store
);
router.post(
  "/notification/broadcast",
  Auth.adminLogin,
  NotificationController.broadcast
);
router.post("/notification/list", Auth.adminLogin, NotificationController.list);
router.post(
  "/notification/getNotificationById",
  Auth.adminLogin,
  NotificationController.getNotificationById
);

router.post('/notification/updateUnReadmsg',Auth.adminLogin,
  NotificationController.markNotificationAsRead
)

/*Points Category*/
const PointsCategoryController = require("../controllers/admin/PointsCategoryController.js");
router.post(
  "/points_category/store",
  Auth.adminLogin,
  PointsCategoryController.store
);
router.get(
  "/points_category/list",
  Auth.adminLogin,
  PointsCategoryController.list
);
router.post(
  "/points_category/update",
  Auth.adminLogin,
  PointsCategoryController.update
);
router.get(
  "/points_category/byId/:_id",
  Auth.adminLogin,
  PointsCategoryController.getById
);

/*State*/
const StateController = require("../controllers/admin/StateController.js");
router.get("/state/list", Auth.adminLogin, StateController.list);
router.post("/state/status", Auth.adminLogin, StateController.status);

/*Contact*/
const ContactController = require("../controllers/admin/ContactController.js");
router.get("/contactUs", ContactController.index);
router.get("/howToPlay", ContactController.howToPlay);
/*TermsAndCondition*/
const TermsAndConditionController = require("../controllers/admin/TermsAndConditionController.js");
router.get("/termsAndCondition", TermsAndConditionController.index);

/*HelpAndSupport*/
const HelpAndSupportController = require("../controllers/admin/HelpAndSupportController.js");
router.get("/helpAndSupport", HelpAndSupportController.index);

/*Refund Policy*/
const RefundPolicyController = require("../controllers/admin/RefundPolicyController.js");
router.get("/refundPolicy", RefundPolicyController.index);

const SupportController = require("../controllers/admin/supportController.js");
router.get("/support", SupportController.index);

/* Ticket */
const TicketController = require("../controllers/admin/TicketController.js");
router.post("/ticket/store", Auth.adminLogin, TicketController.store);
router.post("/ticket/list", Auth.adminLogin, TicketController.list);
router.post("/ticket/delete", Auth.adminLogin, TicketController.delete);
router.post("/ticket/update", Auth.adminLogin, TicketController.update);
router.get("/ticket/byId/:_id", Auth.adminLogin, TicketController.getById);

/* Purchase Ticket/ History of tickets  */
const PurchaseController = require("../controllers/admin/PurchaseController.js");
router.post(
  "/purchase_ticket/list",
  Auth.adminLogin,
  PurchaseController.getById
);
router.post(
  "/purchase_ticket/by_user_id",
  Auth.adminLogin,
  PurchaseController.getByUserId
);

/* Used Ticket / Played by user*/
const GameScoreController = require("../controllers/admin/GameScoreController.js");
router.post("/game_score/list", Auth.adminLogin, GameScoreController.list);
router.post(
  "/game_score/by_user_id",
  Auth.adminLogin,
  GameScoreController.getByUserId
);
router.post(
  "/game_score/byGame",
  Auth.adminLogin,
  GameScoreController.getByGameId
);
router.post(
  "/game_score/byDate",
  Auth.adminLogin,
  GameScoreController.getByDate
);
// router.post('/game_score/top', Auth.adminLogin, GameScoreController.getTop);

/*Wallet*/
const WalletController = require("../controllers/admin/WalletController.js");
router.post("/wallet/transactionList", Auth.adminLogin, WalletController.list);
router.post(
  "/wallet/addUserBalance",
  Auth.adminLogin,
  WalletController.addUserBalance
);

/*Bank*/
const BankAccountController = require("../controllers/admin/BankAccountController.js");
router.post(
  "/bank_account/byId",
  Auth.adminLogin,
  BankAccountController.getById
);
router.post(
  "/bank_account/store",
  Auth.adminLogin,
  BankAccountController.store
);
router.post(
  "/bank_account/update",
  Auth.adminLogin,
  BankAccountController.update
);

/*Refund  Route*/

const RefundController=require('../controllers/admin/RefundController.js')
router.post(
  "/amount/refund",
  Auth.adminLogin,
  staticKeyDecryptionMiddleWare,
  RefundController.refundAmount
);


/*Points Calculation*/
const PointsCalculationController = require("../controllers/admin/PointsCalculationController.js");
router.post(
  "/points_calculation/store",
  Auth.adminLogin,
  PointsCalculationController.store
);
router.post(
  "/points_calculation/update",
  Auth.adminLogin,
  PointsCalculationController.update
);
router.post(
  "/points_calculation/list",
  Auth.adminLogin,
  PointsCalculationController.list
);

/*Withdraw request*/
const WithdrawRequestController = require("../controllers/admin/WithdrawRequestController.js");
router.post(
  "/withdraw_request/list",
  Auth.adminLogin,
  WithdrawRequestController.list
);
router.get(
  "/withdraw_request/byId/:_id",
  Auth.adminLogin,
  WithdrawRequestController.getById
);
router.post("/withdraw_request/reject", WithdrawRequestController.reject);
router.post(
  "/withdraw_request/approve",
  staticKeyDecryptionMiddleWare,
  WithdrawRequestController.approve
);

/*HelpAndSupport Request */
const HelpAndSupportRequestController = require("../controllers/admin/HelpAndSupportRequestController.js");
router.post(
  "/helpAndSupport_request/list",
  // Auth.adminLogin,
  HelpAndSupportRequestController.list
);
router.post(
  "/helpAndSupport_request/status",
  Auth.adminLogin,
  HelpAndSupportRequestController.status
);

/*Game Points */
const GamePointsController = require("../controllers/admin/GamePointsController.js");
router.post("/gamePoints/store", Auth.adminLogin, GamePointsController.store);
router.post(
  "/gamePoints/byGameId",
  Auth.adminLogin,
  GamePointsController.getDataByGameId
);
router.post("/gamePoints/update", Auth.adminLogin, GamePointsController.update);

/*show Documnet */
const DocumentsController = require("../controllers/admin/DocumentController.js");
router.post("/documents/aadharList", DocumentsController.aadharList);
router.post("/documents/panList", DocumentsController.panCardList);
router.get("/documents/bankList", DocumentsController.bankList);
router.post("/documents/bankById", DocumentsController.bankById);
router.get("/documents/bankById", DocumentsController.bankById);
router.post("/verify/bankAccount", DocumentsController.verifyBank);
router.post("/verify/pan", DocumentsController.verifyPan);

/*Banner */
const BannerController = require("../controllers/admin/BannerController.js");
router.post("/banner/store", Auth.adminLogin, BannerController.store);
router.get("/banner/list", Auth.adminLogin, BannerController.list);
router.post("/banner/delete", Auth.adminLogin, BannerController.delete);

/*Winnings */
const WinningsController = require("../controllers/admin/WinningsController.js");
router.post("/winnings/byUserId", Auth.userLogin, WinningsController.list);
router.post(
  "/winningsAmount/:id",
  Auth.adminLogin,
  WinningsController.addAmount
);

/*game Rule */
const GameRuleController = require("../controllers/admin/GameRuleController.js");
router.post("/numberSelection/:id", GameRuleController.storeNumberSelection);
router.post("/negativePoint/:id", GameRuleController.storeNegativePoint);
router.post("/superNumber/:id", GameRuleController.storeSuperNumber);
router.post("/bonusPoint/:id", GameRuleController.storeBonusPoint);
router.post("/playerRanking/:id", GameRuleController.storePlayerRanking);

const TaxInvoiceController = require("../controllers/admin/TaxInvoiceController.js");

router.get("/taxInvoice/list", Auth.userLogin, TaxInvoiceController.list);
router.post("/download/:id", Auth.userLogin, TaxInvoiceController.generatePdf);
router.get(
  "/taxInvoiceById/:id",
  Auth.userLogin,
  TaxInvoiceController.taxInvoiceById
);

const ReasonController = require("../controllers/admin/ReasonController.js");
router.post("/reason/store", ReasonController.store);
router.get("/reason/list", ReasonController.list);
router.put("/reason/update/:id", ReasonController.update);
router.delete("/reason/delete/:id", ReasonController.delete);

const SupportTitleController = require("../controllers/admin/SupportTitleController.js");
router.post("/supportTitle/store", SupportTitleController.store);
router.get("/supportTitle/list", SupportTitleController.list);
router.put("/supportTitle/update/:id", SupportTitleController.update);
router.delete("/supportTitle/delete/:id", SupportTitleController.delete);

const LanguageController = require("../controllers/admin/LanguageController.js");

router.post("/language/store", LanguageController.store);
router.get("/language/list", LanguageController.list);
router.put("/language/update/:id", LanguageController.update);
router.delete("/language/delete/:id", LanguageController.delete);
module.exports = router;
