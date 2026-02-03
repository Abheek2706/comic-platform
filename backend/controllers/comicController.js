/**
 * Comic Controller
 * Handles CRUD operations for comics and access control
 */

const Comic = require('../models/Comic');
const Purchase = require('../models/Purchase');
const { uploadToCloudinary, deleteFromCloudinary, uploadMultipleToCloudinary } = require('../config/cloudinary');

/**
 * @desc    Create a new comic
 * @route   POST /api/comics
 * @access  Admin
 */
const createComic = async (req, res) => {
    try {
        const { title, description, genre, author, publisher, price, previewPageCount } = req.body;

        // Validation
        if (!title || !description || !genre || !author) {
            return res.status(400).json({
                success: false,
                message: 'Please provide title, description, genre, and author',
            });
        }

        // Handle cover image upload
        let coverImageUrl = '';
        if (req.files && req.files.coverImage) {
            const coverUpload = await uploadToCloudinary(
                req.files.coverImage.tempFilePath,
                'covers'
            );
            coverImageUrl = coverUpload.url;
        } else if (req.body.coverImage) {
            // If URL is provided directly
            coverImageUrl = req.body.coverImage;
        } else {
            return res.status(400).json({
                success: false,
                message: 'Please provide a cover image',
            });
        }

        // Create comic
        const comic = await Comic.create({
            title,
            description,
            coverImage: coverImageUrl,
            genre,
            author,
            publisher: publisher || '',
            price: price || 100,
            previewPageCount: previewPageCount || 3,
            pages: [],
            createdBy: req.user._id,
        });

        res.status(201).json({
            success: true,
            message: 'Comic created successfully',
            data: { comic },
        });
    } catch (error) {
        console.error('Create comic error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error creating comic',
        });
    }
};

/**
 * @desc    Upload pages to a comic
 * @route   POST /api/comics/:id/pages
 * @access  Admin
 */
const uploadPages = async (req, res) => {
    try {
        const comic = await Comic.findById(req.params.id);

        if (!comic) {
            return res.status(404).json({
                success: false,
                message: 'Comic not found',
            });
        }

        if (!req.files || !req.files.pages) {
            return res.status(400).json({
                success: false,
                message: 'Please upload page images',
            });
        }

        // Handle single or multiple files
        const files = Array.isArray(req.files.pages)
            ? req.files.pages
            : [req.files.pages];

        // Upload all pages to Cloudinary
        const uploadResults = await uploadMultipleToCloudinary(files, 'pages');
        const pageUrls = uploadResults.map((result) => result.url);

        // Add pages to comic
        comic.pages = [...comic.pages, ...pageUrls];
        await comic.save();

        res.status(200).json({
            success: true,
            message: `${pageUrls.length} pages uploaded successfully`,
            data: {
                comic,
                uploadedPages: pageUrls,
            },
        });
    } catch (error) {
        console.error('Upload pages error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error uploading pages',
        });
    }
};

/**
 * @desc    Get all comics (public list)
 * @route   GET /api/comics
 * @access  Public
 */
const getAllComics = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 12;
        const skip = (page - 1) * limit;
        const { genre, search, sort } = req.query;

        // Build query
        const query = { isPublished: true };
        if (genre) query.genre = genre;
        if (search) {
            query.$text = { $search: search };
        }

        // Build sort
        let sortOption = { createdAt: -1 };
        if (sort === 'popular') sortOption = { views: -1 };
        if (sort === 'rating') sortOption = { 'rating.average': -1 };
        if (sort === 'title') sortOption = { title: 1 };

        const comics = await Comic.find(query)
            .select('title description coverImage genre author price totalPages rating views createdAt')
            .sort(sortOption)
            .skip(skip)
            .limit(limit);

        const total = await Comic.countDocuments(query);

        res.status(200).json({
            success: true,
            data: {
                comics,
                pagination: {
                    page,
                    limit,
                    total,
                    pages: Math.ceil(total / limit),
                },
            },
        });
    } catch (error) {
        console.error('Get comics error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching comics',
        });
    }
};

/**
 * @desc    Get single comic details
 * @route   GET /api/comics/:id
 * @access  Public
 */
const getComicById = async (req, res) => {
    try {
        const comic = await Comic.findById(req.params.id)
            .select('-pages')
            .populate('createdBy', 'name');

        if (!comic) {
            return res.status(404).json({
                success: false,
                message: 'Comic not found',
            });
        }

        // Increment view count
        comic.views += 1;
        await comic.save();

        res.status(200).json({
            success: true,
            data: { comic },
        });
    } catch (error) {
        console.error('Get comic error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching comic',
        });
    }
};

/**
 * @desc    Read comic pages (with access control)
 * @route   GET /api/comics/:id/read
 * @access  Private
 */
const readComic = async (req, res) => {
    try {
        const comic = await Comic.findById(req.params.id);

        if (!comic) {
            return res.status(404).json({
                success: false,
                message: 'Comic not found',
            });
        }

        let hasFullAccess = false;
        let accessType = 'preview';

        if (req.user) {
            // Check if user has active subscription
            if (req.user.hasActiveSubscription()) {
                hasFullAccess = true;
                accessType = 'subscription';
            } else {
                // Check if user has rented this comic
                const hasRented = await Purchase.hasRentedComic(req.user._id, comic._id);
                if (hasRented) {
                    hasFullAccess = true;
                    accessType = 'rental';
                }
            }
        }

        // Get accessible pages based on access level
        const pages = hasFullAccess
            ? comic.pages
            : comic.pages.slice(0, comic.previewPageCount);

        res.status(200).json({
            success: true,
            data: {
                comic: {
                    id: comic._id,
                    title: comic.title,
                    totalPages: comic.totalPages,
                    previewPageCount: comic.previewPageCount,
                },
                pages,
                access: {
                    hasFullAccess,
                    accessType,
                    pagesAvailable: pages.length,
                    totalPages: comic.totalPages,
                },
            },
        });
    } catch (error) {
        console.error('Read comic error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error reading comic',
        });
    }
};

/**
 * @desc    Update comic
 * @route   PUT /api/comics/:id
 * @access  Admin
 */
const updateComic = async (req, res) => {
    try {
        const { title, description, genre, author, publisher, price, previewPageCount, isPublished } = req.body;

        const comic = await Comic.findById(req.params.id);

        if (!comic) {
            return res.status(404).json({
                success: false,
                message: 'Comic not found',
            });
        }

        // Update fields
        if (title) comic.title = title;
        if (description) comic.description = description;
        if (genre) comic.genre = genre;
        if (author) comic.author = author;
        if (publisher !== undefined) comic.publisher = publisher;
        if (price !== undefined) comic.price = price;
        if (previewPageCount !== undefined) comic.previewPageCount = previewPageCount;
        if (isPublished !== undefined) comic.isPublished = isPublished;

        // Handle cover image update
        if (req.files && req.files.coverImage) {
            const coverUpload = await uploadToCloudinary(
                req.files.coverImage.tempFilePath,
                'covers'
            );
            comic.coverImage = coverUpload.url;
        }

        await comic.save();

        res.status(200).json({
            success: true,
            message: 'Comic updated successfully',
            data: { comic },
        });
    } catch (error) {
        console.error('Update comic error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error updating comic',
        });
    }
};

/**
 * @desc    Delete comic
 * @route   DELETE /api/comics/:id
 * @access  Admin
 */
const deleteComic = async (req, res) => {
    try {
        const comic = await Comic.findById(req.params.id);

        if (!comic) {
            return res.status(404).json({
                success: false,
                message: 'Comic not found',
            });
        }

        // Delete from database
        await Comic.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: 'Comic deleted successfully',
        });
    } catch (error) {
        console.error('Delete comic error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error deleting comic',
        });
    }
};

/**
 * @desc    Get all comics for admin (including unpublished)
 * @route   GET /api/admin/comics
 * @access  Admin
 */
const getAdminComics = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const comics = await Comic.find()
            .populate('createdBy', 'name email')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Comic.countDocuments();

        res.status(200).json({
            success: true,
            data: {
                comics,
                pagination: {
                    page,
                    limit,
                    total,
                    pages: Math.ceil(total / limit),
                },
            },
        });
    } catch (error) {
        console.error('Get admin comics error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching comics',
        });
    }
};

/**
 * @desc    Reorder comic pages
 * @route   PUT /api/comics/:id/pages/reorder
 * @access  Admin
 */
const reorderPages = async (req, res) => {
    try {
        const { pageOrder } = req.body; // Array of page URLs in new order

        const comic = await Comic.findById(req.params.id);

        if (!comic) {
            return res.status(404).json({
                success: false,
                message: 'Comic not found',
            });
        }

        if (!pageOrder || !Array.isArray(pageOrder)) {
            return res.status(400).json({
                success: false,
                message: 'Please provide page order array',
            });
        }

        comic.pages = pageOrder;
        await comic.save();

        res.status(200).json({
            success: true,
            message: 'Pages reordered successfully',
            data: { comic },
        });
    } catch (error) {
        console.error('Reorder pages error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error reordering pages',
        });
    }
};

module.exports = {
    createComic,
    uploadPages,
    getAllComics,
    getComicById,
    readComic,
    updateComic,
    deleteComic,
    getAdminComics,
    reorderPages,
};
