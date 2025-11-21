const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');

router.post('/create-subscription', paymentController.create_subscription);
router.post('/verify-subscription', paymentController.verify_subscription);
router.post('/razorpay-webhook', paymentController.webhook);
module.exports = router;
