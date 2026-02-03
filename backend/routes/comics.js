/**
 * Comic Routes
 * Public and protected routes for comic browsing and reading
 */

const express = require('express');
const router = express.Router();
const {
    getAllComics,
    getComicById,
    readComic,
} = require('../controllers/comicController');
const { protect, optionalAuth } = require('../middleware/auth');

// Public routes
router.get('/', getAllComics);
router.get('/:id', getComicById);

// Protected route with access control
// Uses optionalAuth to allow guests to see preview
router.get('/:id/read', optionalAuth, readComic);

module.exports = router;
