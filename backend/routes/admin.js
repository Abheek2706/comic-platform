/**
 * Admin Routes
 * Protected routes for admin operations
 * All routes require authentication and admin role
 */

const express = require('express');
const router = express.Router();
const {
    adminLogin,
    getDashboardStats,
    getAllUsers,
    getUserById,
    getAllPurchases,
    updateUserSubscription,
} = require('../controllers/adminController');
const {
    getAdminComics,
    createComic,
    uploadPages,
    updateComic,
    deleteComic,
    reorderPages,
} = require('../controllers/comicController');
const { protect } = require('../middleware/auth');
const { adminOnly } = require('../middleware/admin');

// Admin login (public but only admins can successfully login)
router.post('/login', adminLogin);

// All routes below require authentication AND admin role
router.use(protect);
router.use(adminOnly);

// Dashboard
router.get('/dashboard', getDashboardStats);

// User management
router.get('/users', getAllUsers);
router.get('/users/:id', getUserById);
router.put('/users/:id/subscription', updateUserSubscription);

// Purchase management
router.get('/purchases', getAllPurchases);

// Comic management (admin)
router.get('/comics', getAdminComics);
router.post('/comics', createComic);
router.post('/comics/:id/pages', uploadPages);
router.put('/comics/:id', updateComic);
router.delete('/comics/:id', deleteComic);
router.put('/comics/:id/pages/reorder', reorderPages);

module.exports = router;
