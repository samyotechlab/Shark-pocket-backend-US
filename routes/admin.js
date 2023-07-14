const express = require('express');
const router = express.Router();
const Auth = require('../middleware/Auth');

/* Authentication */
const AuthController = require('../controllers/admin/AuthController');
router.post('/login', AuthController.login);
router.get('/logout', AuthController.logout);

/* Games */
const GamesController = require('../controllers/admin/GamesController.js');
router.post('/game/store', Auth.adminLogin,GamesController.store);
router.post('/game/list', Auth.adminLogin, GamesController.list);
router.post('/game/delete', Auth.adminLogin,GamesController.delete);
router.post('/game/update', Auth.adminLogin,GamesController.update);
router.get('/game/byId/:_id', Auth.adminLogin,GamesController.getById);

/* Games */
const UserController = require('../controllers/admin/UserController.js');
router.post('/userList',Auth.adminLogin,UserController.list);
router.post('/userDelete',Auth.adminLogin,UserController.delete);
router.get('/userById/:_id', Auth.adminLogin,UserController.getById);

/* Notification */
const NotificationController = require('../controllers/admin/NotificationController.js')
router.post('/notification/store',  Auth.adminLogin,NotificationController.store);
router.post('/notification/broadcast',  Auth.adminLogin,NotificationController.broadcast);
router.post('/notification/list',  Auth.adminLogin,NotificationController.list);
router.post('/notification/getNotificationById',  Auth.adminLogin,NotificationController.getNotificationById);

/* State */
// const StateController = require('../controllers/admin/StateController.js');
// router.get('/state/list',  Auth.adminLogin,StateController.list);








module.exports = router;