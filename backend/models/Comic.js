/**
 * Comic Model
 * Defines the schema for comic books with pages and preview settings
 */

const mongoose = require('mongoose');

const comicSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Please provide a comic title'],
        trim: true,
        maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
        type: String,
        required: [true, 'Please provide a description'],
        maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    coverImage: {
        type: String,
        required: [true, 'Please provide a cover image'],
    },
    // Array of page URLs (stored in Cloudinary)
    pages: [{
        type: String,
        required: true,
    }],
    // Number of pages available for free preview
    previewPageCount: {
        type: Number,
        default: 3,
        min: [1, 'At least 1 preview page required'],
        max: [5, 'Maximum 5 preview pages allowed'],
    },
    // Rental price in INR
    price: {
        type: Number,
        default: 100,
        min: [0, 'Price cannot be negative'],
    },
    genre: {
        type: String,
        required: [true, 'Please provide a genre'],
        enum: [
            'Action',
            'Adventure',
            'Comedy',
            'Drama',
            'Fantasy',
            'Horror',
            'Mystery',
            'Romance',
            'Sci-Fi',
            'Superhero',
            'Thriller',
            'Other',
        ],
    },
    author: {
        type: String,
        required: [true, 'Please provide author name'],
        trim: true,
    },
    publisher: {
        type: String,
        trim: true,
        default: '',
    },
    // Total page count
    totalPages: {
        type: Number,
        default: 0,
    },
    // View statistics
    views: {
        type: Number,
        default: 0,
    },
    // Rating (1-5)
    rating: {
        average: {
            type: Number,
            default: 0,
            min: 0,
            max: 5,
        },
        count: {
            type: Number,
            default: 0,
        },
    },
    // Publication status
    isPublished: {
        type: Boolean,
        default: true,
    },
    // Who created this comic entry
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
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

// Update totalPages when pages array changes
comicSchema.pre('save', function (next) {
    if (this.isModified('pages')) {
        this.totalPages = this.pages.length;
    }
    this.updatedAt = new Date();
    next();
});

// Virtual for preview pages
comicSchema.virtual('previewPages').get(function () {
    return this.pages.slice(0, this.previewPageCount);
});

// Instance method to check if user has access
comicSchema.methods.getAccessiblePages = function (hasFullAccess) {
    if (hasFullAccess) {
        return this.pages;
    }
    return this.pages.slice(0, this.previewPageCount);
};

// Static method to get published comics
comicSchema.statics.getPublishedComics = function () {
    return this.find({ isPublished: true }).select('-pages');
};

// Index for search
comicSchema.index({ title: 'text', description: 'text', author: 'text' });

const Comic = mongoose.model('Comic', comicSchema);

module.exports = Comic;
