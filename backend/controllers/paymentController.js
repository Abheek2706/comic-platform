/**
 * Payment Controller
 * Handles Razorpay integration for rentals and subscriptions
 */

const Razorpay = require('razorpay');
const crypto = require('crypto');
const User = require('../models/User');
const Comic = require('../models/Comic');
const Purchase = require('../models/Purchase');

// Initialize Razorpay
const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Pricing configuration
const PRICING = {
    RENT: 100, // ₹100 per comic rental (30 days access)
    SUBSCRIPTION: 499, // ₹499 per month subscription
    RENT_DURATION_DAYS: 30,
    SUBSCRIPTION_DURATION_DAYS: 30,
};

/**
 * @desc    Create Razorpay order for rental
 * @route   POST /api/payment/rent/:comicId
 * @access  Private
 */
const createRentOrder = async (req, res) => {
    try {
        const comic = await Comic.findById(req.params.comicId);

        if (!comic) {
            return res.status(404).json({
                success: false,
                message: 'Comic not found',
            });
        }

        // Check if user already has access
        if (req.user.hasActiveSubscription()) {
            return res.status(400).json({
                success: false,
                message: 'You already have subscription access to all comics',
            });
        }

        const hasRented = await Purchase.hasRentedComic(req.user._id, comic._id);
        if (hasRented) {
            return res.status(400).json({
                success: false,
                message: 'You already have access to this comic',
            });
        }

        // Create Razorpay order
        const amount = comic.price || PRICING.RENT;
        const options = {
            amount: amount * 100, // Razorpay expects amount in paise
            currency: 'INR',
            receipt: `rent_${comic._id}_${Date.now()}`,
            notes: {
                type: 'rent',
                comicId: comic._id.toString(),
                userId: req.user._id.toString(),
            },
        };

        const order = await razorpay.orders.create(options);

        // Calculate expiry date
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + PRICING.RENT_DURATION_DAYS);

        // Create pending purchase record
        const purchase = await Purchase.create({
            userId: req.user._id,
            comicId: comic._id,
            type: 'rent',
            amount: amount,
            razorpayOrderId: order.id,
            status: 'pending',
            expiresAt: expiresAt,
        });

        res.status(200).json({
            success: true,
            data: {
                order: {
                    id: order.id,
                    amount: order.amount,
                    currency: order.currency,
                },
                comic: {
                    id: comic._id,
                    title: comic.title,
                },
                purchase: {
                    id: purchase._id,
                    type: 'rent',
                    expiresAt: purchase.expiresAt,
                },
                key: process.env.RAZORPAY_KEY_ID,
            },
        });
    } catch (error) {
        console.error('Create rent order error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error creating order',
        });
    }
};

/**
 * @desc    Create Razorpay order for subscription
 * @route   POST /api/payment/subscribe
 * @access  Private
 */
const createSubscriptionOrder = async (req, res) => {
    try {
        // Check if user already has active subscription
        if (req.user.hasActiveSubscription()) {
            return res.status(400).json({
                success: false,
                message: 'You already have an active subscription',
            });
        }

        // Create Razorpay order
        const options = {
            amount: PRICING.SUBSCRIPTION * 100, // Convert to paise
            currency: 'INR',
            receipt: `sub_${req.user._id}_${Date.now()}`,
            notes: {
                type: 'subscription',
                userId: req.user._id.toString(),
            },
        };

        const order = await razorpay.orders.create(options);

        // Calculate expiry date
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + PRICING.SUBSCRIPTION_DURATION_DAYS);

        // Create pending purchase record
        const purchase = await Purchase.create({
            userId: req.user._id,
            comicId: null, // No specific comic for subscription
            type: 'subscription',
            amount: PRICING.SUBSCRIPTION,
            razorpayOrderId: order.id,
            status: 'pending',
            expiresAt: expiresAt,
        });

        res.status(200).json({
            success: true,
            data: {
                order: {
                    id: order.id,
                    amount: order.amount,
                    currency: order.currency,
                },
                purchase: {
                    id: purchase._id,
                    type: 'subscription',
                    expiresAt: purchase.expiresAt,
                },
                key: process.env.RAZORPAY_KEY_ID,
            },
        });
    } catch (error) {
        console.error('Create subscription order error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error creating subscription order',
        });
    }
};

/**
 * @desc    Verify Razorpay payment
 * @route   POST /api/payment/verify
 * @access  Private
 */
const verifyPayment = async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({
                success: false,
                message: 'Missing payment verification details',
            });
        }

        // Verify signature
        const body = razorpay_order_id + '|' + razorpay_payment_id;
        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(body.toString())
            .digest('hex');

        const isValid = expectedSignature === razorpay_signature;

        if (!isValid) {
            // Update purchase status to failed
            await Purchase.findOneAndUpdate(
                { razorpayOrderId: razorpay_order_id },
                { status: 'failed' }
            );

            return res.status(400).json({
                success: false,
                message: 'Payment verification failed',
            });
        }

        // Find and update purchase
        const purchase = await Purchase.findOneAndUpdate(
            { razorpayOrderId: razorpay_order_id },
            {
                razorpayPaymentId: razorpay_payment_id,
                razorpaySignature: razorpay_signature,
                status: 'completed',
            },
            { new: true }
        );

        if (!purchase) {
            return res.status(404).json({
                success: false,
                message: 'Purchase record not found',
            });
        }

        // If subscription, update user's subscription status
        if (purchase.type === 'subscription') {
            await User.findByIdAndUpdate(purchase.userId, {
                'subscription.isActive': true,
                'subscription.expiresAt': purchase.expiresAt,
                'subscription.plan': 'monthly',
            });
        }

        res.status(200).json({
            success: true,
            message: 'Payment verified successfully',
            data: {
                purchase: {
                    id: purchase._id,
                    type: purchase.type,
                    status: purchase.status,
                    expiresAt: purchase.expiresAt,
                },
            },
        });
    } catch (error) {
        console.error('Verify payment error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error verifying payment',
        });
    }
};

/**
 * @desc    Get user's payment history
 * @route   GET /api/payment/history
 * @access  Private
 */
const getPaymentHistory = async (req, res) => {
    try {
        const purchases = await Purchase.getUserPurchases(req.user._id);

        res.status(200).json({
            success: true,
            data: { purchases },
        });
    } catch (error) {
        console.error('Get payment history error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching payment history',
        });
    }
};

/**
 * @desc    Check user's access to a comic
 * @route   GET /api/payment/access/:comicId
 * @access  Private
 */
const checkAccess = async (req, res) => {
    try {
        const comic = await Comic.findById(req.params.comicId);

        if (!comic) {
            return res.status(404).json({
                success: false,
                message: 'Comic not found',
            });
        }

        let hasAccess = false;
        let accessType = 'none';
        let expiresAt = null;

        // Check subscription
        if (req.user.hasActiveSubscription()) {
            hasAccess = true;
            accessType = 'subscription';
            expiresAt = req.user.subscription.expiresAt;
        } else {
            // Check rental
            const rental = await Purchase.findOne({
                userId: req.user._id,
                comicId: comic._id,
                type: 'rent',
                status: 'completed',
                expiresAt: { $gt: new Date() },
            });

            if (rental) {
                hasAccess = true;
                accessType = 'rental';
                expiresAt = rental.expiresAt;
            }
        }

        res.status(200).json({
            success: true,
            data: {
                hasAccess,
                accessType,
                expiresAt,
                comic: {
                    id: comic._id,
                    title: comic.title,
                    price: comic.price,
                },
            },
        });
    } catch (error) {
        console.error('Check access error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error checking access',
        });
    }
};

module.exports = {
    createRentOrder,
    createSubscriptionOrder,
    verifyPayment,
    getPaymentHistory,
    checkAccess,
    PRICING,
};
