const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/admin/login', authController.admin_login);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);
router.post("/google-login", authController.googleLogin);
router.get("/verify-email/:token", authController.verifyEmail);
router.get('/details', authController.details);

router.get('/plans', authController.planList);

module.exports = router;
