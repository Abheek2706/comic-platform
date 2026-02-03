/**
 * Purchase Model
 * Tracks comic rentals and subscription purchases
 */

const mongoose = require('mongoose');

const purchaseSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'User ID is required'],
    },
    // For rentals, references the specific comic
    // For subscriptions, this can be null
    comicId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Comic',
        default: null,
    },
    // Type of purchase
    type: {
        type: String,
        enum: ['rent', 'subscription'],
        required: [true, 'Purchase type is required'],
    },
    // Amount paid in INR
    amount: {
        type: Number,
        required: [true, 'Amount is required'],
        min: [0, 'Amount cannot be negative'],
    },
    // Razorpay order details
    razorpayOrderId: {
        type: String,
        required: true,
    },
    razorpayPaymentId: {
        type: String,
        default: null,
    },
    razorpaySignature: {
        type: String,
        default: null,
    },
    // Payment status
    status: {
        type: String,
        enum: ['pending', 'completed', 'failed', 'refunded'],
        default: 'pending',
    },
    // Access expiry date
    expiresAt: {
        type: Date,
        required: true,
    },
    // Additional metadata
    metadata: {
        type: mongoose.Schema.Types.Mixed,
        default: {},
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    updatedAt: {
        type: Date,
        default: Date.now,
    },
});

// Update timestamp on save
purchaseSchema.pre('save', function (next) {
    this.updatedAt = new Date();
    next();
});

// Check if purchase is still valid
purchaseSchema.methods.isValid = function () {
    if (this.status !== 'completed') return false;
    return new Date() < new Date(this.expiresAt);
};

// Static method to check if user has rented a specific comic
purchaseSchema.statics.hasRentedComic = async function (userId, comicId) {
    const rental = await this.findOne({
        userId,
        comicId,
        type: 'rent',
        status: 'completed',
        expiresAt: { $gt: new Date() },
    });
    return !!rental;
};

// Static method to get user's active purchases
purchaseSchema.statics.getUserPurchases = function (userId) {
    return this.find({
        userId,
        status: 'completed',
    })
        .populate('comicId', 'title coverImage')
        .sort({ createdAt: -1 });
};

// Static method to get all purchases (for admin)
purchaseSchema.statics.getAllPurchases = function () {
    return this.find()
        .populate('userId', 'name email')
        .populate('comicId', 'title')
        .sort({ createdAt: -1 });
};

// Index for efficient queries
purchaseSchema.index({ userId: 1, comicId: 1, status: 1 });
purchaseSchema.index({ razorpayOrderId: 1 });

const Purchase = mongoose.model('Purchase', purchaseSchema);

module.exports = Purchase;
