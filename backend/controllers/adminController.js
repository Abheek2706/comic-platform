/**
 * Admin Controller
 * Handles admin-specific operations like user management and statistics
 */

const User = require('../models/User');
const Comic = require('../models/Comic');
const Purchase = require('../models/Purchase');

/**
 * @desc    Admin login (separate endpoint for security)
 * @route   POST /api/admin/login
 * @access  Public (but only admins can successfully login)
 */
const adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide email and password',
            });
        }

        // Find user and include password
        const user = await User.findOne({ email: email.toLowerCase() }).select(
            '+password'
        );

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials',
            });
        }

        // Check if user is admin
        if (user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Access denied. Admin privileges required.',
            });
        }

        // Check password
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials',
            });
        }

        // Generate token
        const token = user.generateAuthToken();

        res.status(200).json({
            success: true,
            message: 'Admin login successful',
            data: {
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                },
                token,
            },
        });
    } catch (error) {
        console.error('Admin login error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during admin login',
        });
    }
};

/**
 * @desc    Get dashboard statistics
 * @route   GET /api/admin/dashboard
 * @access  Admin
 */
const getDashboardStats = async (req, res) => {
    try {
        // Get counts
        const totalUsers = await User.countDocuments({ role: 'user' });
        const totalComics = await Comic.countDocuments();
        const totalPurchases = await Purchase.countDocuments({ status: 'completed' });

        // Get active subscribers
        const activeSubscribers = await User.countDocuments({
            role: 'user',
            'subscription.isActive': true,
            'subscription.expiresAt': { $gt: new Date() },
        });

        // Get revenue
        const revenueResult = await Purchase.aggregate([
            { $match: { status: 'completed' } },
            { $group: { _id: null, totalRevenue: { $sum: '$amount' } } },
        ]);
        const totalRevenue = revenueResult[0]?.totalRevenue || 0;

        // Get recent purchases
        const recentPurchases = await Purchase.find({ status: 'completed' })
            .populate('userId', 'name email')
            .populate('comicId', 'title')
            .sort({ createdAt: -1 })
            .limit(10);

        // Get revenue by type
        const revenueByType = await Purchase.aggregate([
            { $match: { status: 'completed' } },
            {
                $group: {
                    _id: '$type',
                    total: { $sum: '$amount' },
                    count: { $sum: 1 },
                },
            },
        ]);

        res.status(200).json({
            success: true,
            data: {
                stats: {
                    totalUsers,
                    totalComics,
                    totalPurchases,
                    activeSubscribers,
                    totalRevenue,
                },
                revenueByType,
                recentPurchases,
            },
        });
    } catch (error) {
        console.error('Dashboard stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching dashboard stats',
        });
    }
};

/**
 * @desc    Get all users
 * @route   GET /api/admin/users
 * @access  Admin
 */
const getAllUsers = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const users = await User.find({ role: 'user' })
            .select('-password')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await User.countDocuments({ role: 'user' });

        res.status(200).json({
            success: true,
            data: {
                users,
                pagination: {
                    page,
                    limit,
                    total,
                    pages: Math.ceil(total / limit),
                },
            },
        });
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching users',
        });
    }
};

/**
 * @desc    Get single user details
 * @route   GET /api/admin/users/:id
 * @access  Admin
 */
const getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found',
            });
        }

        // Get user's purchases
        const purchases = await Purchase.find({ userId: user._id })
            .populate('comicId', 'title coverImage')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: {
                user,
                purchases,
            },
        });
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching user',
        });
    }
};

/**
 * @desc    Get all purchases
 * @route   GET /api/admin/purchases
 * @access  Admin
 */
const getAllPurchases = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;
        const { type, status } = req.query;

        // Build query
        const query = {};
        if (type) query.type = type;
        if (status) query.status = status;

        const purchases = await Purchase.find(query)
            .populate('userId', 'name email')
            .populate('comicId', 'title coverImage')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Purchase.countDocuments(query);

        res.status(200).json({
            success: true,
            data: {
                purchases,
                pagination: {
                    page,
                    limit,
                    total,
                    pages: Math.ceil(total / limit),
                },
            },
        });
    } catch (error) {
        console.error('Get purchases error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching purchases',
        });
    }
};

/**
 * @desc    Update user subscription (manual)
 * @route   PUT /api/admin/users/:id/subscription
 * @access  Admin
 */
const updateUserSubscription = async (req, res) => {
    try {
        const { isActive, expiresAt, plan } = req.body;

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found',
            });
        }

        // Update subscription
        user.subscription = {
            isActive: isActive !== undefined ? isActive : user.subscription.isActive,
            expiresAt: expiresAt || user.subscription.expiresAt,
            plan: plan || user.subscription.plan,
        };

        await user.save();

        res.status(200).json({
            success: true,
            message: 'User subscription updated',
            data: { user },
        });
    } catch (error) {
        console.error('Update subscription error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error updating subscription',
        });
    }
};

module.exports = {
    adminLogin,
    getDashboardStats,
    getAllUsers,
    getUserById,
    getAllPurchases,
    updateUserSubscription,
};
