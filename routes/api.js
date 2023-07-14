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
router.get('/state/list',  Auth.adminLogin,StateController.list);








module.exports = router;