/**
 * Payment Routes
 * Protected routes for payment processing
 */

const express = require('express');
const router = express.Router();
const {
    createRentOrder,
    createSubscriptionOrder,
    verifyPayment,
    getPaymentHistory,
    checkAccess,
} = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');

// All payment routes require authentication
router.use(protect);

// Create orders
router.post('/rent/:comicId', createRentOrder);
router.post('/subscribe', createSubscriptionOrder);

// Verify payment
router.post('/verify', verifyPayment);

// Payment history
router.get('/history', getPaymentHistory);

// Check access to specific comic
router.get('/access/:comicId', checkAccess);

module.exports = router;
