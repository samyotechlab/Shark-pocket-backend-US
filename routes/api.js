const express = require('express');
const router = express.Router();
const Auth = require('../middleware/Auth');

// /* Authentication */
const AuthController = require('../controllers/api/AuthController');
router.post('/signUp',AuthController.signUp);
router.post('/login',AuthController.login);
router.post('/sendOtp',AuthController.sendOtp);
router.post('/verifyOtp',AuthController.verifyOtp);
router.post('/editProfile', Auth.userLogin,AuthController.profileUpdate);
router.post('/changePassword', Auth.userLogin,AuthController.changePasswordUpdate);
router.get('/logout', Auth.userLogin,AuthController.logout);
router.post('/generate_pin',AuthController.generatePin);

/* State */
const StateController = require('../controllers/api/StateController.js');
router.get('/state/list',StateController.list);

/*Documents*/
const DocumentsController = require('../controllers/api/DocumentsController.js');
router.post('/documents/store',  Auth.userLogin,DocumentsController.store);
router.post('/documents/update', Auth.userLogin,DocumentsController.update);
router.get('/documents/byId/:_id', Auth.userLogin,DocumentsController.getById);

/*Wallet*/
const WalletController = require('../controllers/api/WalletController.js');
router.post('/wallet/add',  Auth.userLogin,WalletController.store);
// router.post('/wallet/winnings',  Auth.userLogin,WalletController.winningStore);

/* Purchase Ticket */
const PurchaseController = require('../controllers/api/PurchaseController.js');
router.post('/purchase_ticket/store', Auth.userLogin,PurchaseController.store);
// router.post('/purchase_ticket/list', Auth.userLogin, PurchaseController.list);
// router.post('/purchase_ticket/delete', Auth.userLogin,PurchaseController.delete);
// router.post('/purchase_ticket/update', Auth.userLogin,PurchaseController.update);
// router.get('/purchase_ticket/byId/:_id', Auth.userLogin,PurchaseController.getById);

/* Purchase Ticket */
const TicketController = require('../controllers/api/TicketController.js');
// router.post('/purchase_ticket/store', Auth.userLogin,TicketController.store);
router.post('/ticket/list', Auth.userLogin, TicketController.list);
// router.post('/purchase_ticket/delete', Auth.userLogin,TicketController.delete);
// router.post('/purchase_ticket/update', Auth.userLogin,TicketController.update);
// router.get('/purchase_ticket/byId/:_id', Auth.userLogin,TicketController.getById);











module.exports = router;