const express = require("express");
const router = express.Router();
const Auth = require("../middleware/Auth");
const decryptMiddleware = require("../middleware/DecryptMiddleware.js");

// /* Authentication */
const AuthController = require("../controllers/api/AuthController");
router.post("/signUp", AuthController.signUp);
router.post("/login", AuthController.login);
router.post("/loginwithoutotp", AuthController.loginWithoutOtp);
router.post("/sendOtp", AuthController.sendOtp);
router.post("/verifyOtp", AuthController.verifyOtp);
router.post("/verify-login", AuthController.verifyLogin);
router.post("/verifyPasswordOtp", AuthController.verifyPasswordOtp);
router.post("/editProfile", Auth.userLogin, AuthController.profileUpdate);
router.post(
  "/editImage",
  //  Auth.userLogin,
  AuthController.imageUpdate
);
router.post(
  "/changePassword",
  Auth.userLogin,
  AuthController.changePasswordUpdate
);
router.post("/forgetPassword", AuthController.forgetPasswordUpdate);
router.get("/logout", Auth.userLogin, AuthController.logout);
router.post("/generate_pin", AuthController.generatePin);
router.post("/get_details", Auth.userLogin, AuthController.getDetails);

/* Game */
const GameController = require("../controllers/api/GameController.js");
router.post("/game/list", Auth.adminLogin, GameController.list);
router.post(
  "/availableGame/list",
  //  Auth.adminLogin,
  GameController.gameList
);
router.post("/gameHistory/byUserId", GameController.historyListByUserId);
router.get(
  "/availableGame/list/:user_id",
  //  Auth.adminLogin,
  GameController.gameListByUserId
);
/* State */
const StateController = require("../controllers/api/StateController.js");
router.get("/state/list", StateController.list);

/*Documents*/
const DocumentsController = require("../controllers/api/DocumentsController.js");
router.post("/documents/store", Auth.userLogin, DocumentsController.store);
router.post("/documents/update", Auth.userLogin, DocumentsController.update);
router.post("/documents/byId", Auth.userLogin, DocumentsController.getById);
router.post("/documents/aadhar", Auth.userLogin, DocumentsController.aadhar);
router.post("/documents/pan", Auth.userLogin, DocumentsController.pan_card);
router.post(
  "/documents/bank_account",
  Auth.userLogin,
  DocumentsController.bank_account
);

/*Wallet*/
const WalletController = require("../controllers/api/WalletController.js");
// router.post('/wallet/credit', Auth.userLogin, WalletController.credit);
router.post("/wallet/debit", Auth.userLogin, WalletController.debit);
router.post(
  "/wallet/transactionList",
  //  Auth.userLogin,
  WalletController.list
);
router.post(
  "/wallet/checkStatus",
  Auth.userLogin,
  WalletController.checkStatus
);
router.post(
  "/wallet/transactionDetail/:_id",
  Auth.userLogin,
  WalletController.transactionDetails
);
router.post(
  "/wallet/transactionDepositeDetails/:transaction_id",
  // Auth.userLogin,
  decryptMiddleware,
  WalletController.transactionDepositeDetails
);

/*Bank Account*/
const BankAccountController = require("../controllers/api/BankAccountController.js");
router.post("/bank_account/store", Auth.userLogin, BankAccountController.store);
router.post(
  "/bank_account/byId",
  Auth.userLogin,
  BankAccountController.getById
);
router.post(
  "/bank_account/update",
  Auth.userLogin,
  BankAccountController.update
);
router.post(
  "/bank_account/delete",
  Auth.userLogin,
  BankAccountController.delete
);

/* Purchase Ticket */
const PurchaseController = require("../controllers/api/PurchaseController.js");
router.post("/purchase_ticket/store", Auth.userLogin, PurchaseController.store);
router.post(
  "/purchase_ticket/delete",
  Auth.userLogin,
  PurchaseController.delete
);
router.post(
  "/purchase_ticket/update",
  Auth.userLogin,
  PurchaseController.update
);
router.post(
  "/purchase_ticket/by_user_id",
  Auth.userLogin,
  PurchaseController.getById
);
router.post(
  "/purchase_ticket/getUserActiveTicket",
  Auth.userLogin,
  PurchaseController.getUserActiveTickets
);

/*Ticket */
const TicketController = require("../controllers/api/TicketController.js");
router.post("/ticket/list", Auth.userLogin, TicketController.list);
router.post(
  "/ticket/getUserTicket",
  Auth.userLogin,
  TicketController.getUserTickets
);

/*Game Score */
const GameScoreController = require("../controllers/api/GameScoreController.js");
router.post("/game_score/store", Auth.userLogin, GameScoreController.store);
router.post(
  "/game_score/by_user_id_and_game_id",
  Auth.userLogin,
  GameScoreController.getScoreByUserIdAndGameId
);
router.get("/game_score/byDate", Auth.userLogin, GameScoreController.getByDate);
router.post(
  "/game_score/byGameId",
  Auth.userLogin,
  GameScoreController.getByGameId
);
router.post(
  "/game_score/getPlayedGamesByUserId",
  Auth.userLogin,
  GameScoreController.getPlayedGamesByUserId
);
router.post(
  "/game_score/getScoreByParticularUserId",
  Auth.userLogin,
  GameScoreController.getScoreByParticularUserId
);

/*Points Calculation*/
const PointsCalculationController = require("../controllers/admin/PointsCalculationController.js");
router.post(
  "/points_calculation/list",
  Auth.userLogin,
  PointsCalculationController.list
);

/*Wallet Request */
const WalletRequestController = require("../controllers/api/WalletRequestController.js");
router.post(
  "/wallet_request/store",
  Auth.userLogin,
  decryptMiddleware,
  WalletRequestController.store
);
router.post(
  "/wallet_request/list",
  Auth.userLogin,
  WalletRequestController.list
);
router.post(
  "/wallet_request/approved",
  Auth.userLogin,
  decryptMiddleware,
  WalletRequestController.approved
);
// router.post(
//   "/wallet_request/tdsCalculation",
//   Auth.userLogin,
//   WalletRequestController.tdsCalculation
// );
router.post(
  "/wallet_request/showtTdsCalculation",
  Auth.userLogin,
  WalletRequestController.showTdsCalculation
);

/*HelpAndSupport Request */
const HelpAndSupportRequestController = require("../controllers/api/HelpAndSupportRequestController.js");
router.post(
  "/helpAndSupport_request/store",
  HelpAndSupportRequestController.store
);
router.post(
  "/helpAndSupport_request/list",
  Auth.userLogin,
  HelpAndSupportRequestController.list
);

/*Winnings */
const WinningsController = require("../controllers/api/WinningsController.js");
router.post("/winnings/byUserId", Auth.userLogin, WinningsController.list);

/*Game Points */
const GamePointsController = require("../controllers/api/GamePointsController.js");
router.post(
  "/gamePoints/byGameId",
  Auth.adminLogin,
  GamePointsController.getDataByGameId
);

/*Transactions*/
const TransactionController = require("../controllers/api/TransactionController.js");
router.post(
  "/transaction/store",
  decryptMiddleware,
  TransactionController.store
);
router.post("/checkPaymentStatus", TransactionController.checkPaymentStatus);
router.post("/bonus_wallet", TransactionController.bonusWallet);

/*Banner */
const BannerController = require("../controllers/api/BannerController.js");
router.get("/banner/list", Auth.adminLogin, BannerController.list);

/*Game rule */
const GameRuleController = require("../controllers/api/GameRuleController.js");
router.get("/getGameRules/list", GameRuleController.list);

/*Final Score */
const FinalScoreController = require("../controllers/api/FinalScoreController");
router.post("/finalScore",
   decryptMiddleware,
    FinalScoreController.finalscore);

/* Tax Invoice*/
const TaxInvoiceController = require("../controllers/api/TaxInvoice.js");
router.post("/taxInvoice", Auth.userLogin, TaxInvoiceController.taxInvoice);

// addhar verification
const AadharVerificationController = require("../controllers/api/AadharVerificationController.js");
router.post(
  "/AadharVerificationSendOtp",
  // Auth.userLogin,
  AadharVerificationController.AadharVerificationSendOtp
);
router.post(
  "/AadharVerificationVerifyOtp",
  // Auth.userLogin,
  AadharVerificationController.AadharVerificationVerifyOtp
);
router.post(
  "/manualAadharVerification",
  // Auth.userLogin,
  AadharVerificationController.ManualAadharVerification
);
router.get("/getAadharetailsByUserId/:user_id", AadharVerificationController.getAadhardetailsByUserId)
router.post("/aadharVerificationConfirmation", AadharVerificationController.AadharVerifcationConfirmation)
router.post("/aadharVerificationRejection", AadharVerificationController.AadharVerificationRejection)
// Pan Verification

router.get(
  "/getAadharDetailsByUserId/:user_id",
  AadharVerificationController.getAadharDetailsByUserId
);
// Pan Verification

const PanVerificationController = require("../controllers/api/PanVerificationController.js");
router.post(
  "/PanVerification",
  // Auth.userLogin,
  PanVerificationController.PanVerification
);

router.post(
  "/manualPanVerification",
  // Auth.userLogin,
  PanVerificationController.ManualPanVerification
);

router.get(
  "/getPandetailsByUserId/:user_id",
  PanVerificationController.getPandetailsByUserId
);

const bonusWalletController = require("../controllers/api/BonusController.js");
router.post(
  "/bonusWallet/byUserId",
  //  Auth.userLogin,
  bonusWalletController.getById
);

const TdsController = require("../controllers/api/TdsController.js");
router.post("/calculate-tds", TdsController.TdsList);

const UserWinningExpectationController = require("../controllers/api/UserWinningExpectationController.js");
router.post(
  "/userWinningExpectation/add",
  UserWinningExpectationController.add
);
router.put(
  "/userWinningExpectation/edit/:user_id/:game_id",
  UserWinningExpectationController.edit
);
router.get(
  "/userWinningExpectation/:user_id/:game_id",
  UserWinningExpectationController.get
);

const UserWinningRangeController = require("../controllers/api/WinningRangeController.js");
router.post("/userWinningRange/add", UserWinningRangeController.add);
// router.put("/userWinningRange/edit/:game_id", UserWinningRangeController.edit);
router.get("/userWinningRange/:game_id", UserWinningRangeController.get);

// check versioning '
const Version = require("../controllers/api/VersionController.js");
router.post("/postVersion", Version.postVersion);
router.get("/getVersion", Version.getVersion);

module.exports = router;
