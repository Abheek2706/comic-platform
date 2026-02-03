/**
 * Utility Helper Functions
 */

/**
 * Generate a random string
 * @param {number} length - Length of the string
 * @returns {string} - Random string
 */
const generateRandomString = (length = 32) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
};

/**
 * Format currency to INR
 * @param {number} amount - Amount in rupees
 * @returns {string} - Formatted currency string
 */
const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
    }).format(amount);
};

/**
 * Calculate expiry date
 * @param {number} days - Number of days from now
 * @returns {Date} - Expiry date
 */
const calculateExpiry = (days) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date;
};

/**
 * Check if a date is expired
 * @param {Date} date - Date to check
 * @returns {boolean} - Whether the date is expired
 */
const isExpired = (date) => {
    if (!date) return true;
    return new Date() > new Date(date);
};

/**
 * Paginate array
 * @param {Array} array - Array to paginate
 * @param {number} page - Page number (1-indexed)
 * @param {number} limit - Items per page
 * @returns {Object} - Paginated result with data and pagination info
 */
const paginate = (array, page = 1, limit = 10) => {
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const total = array.length;

    return {
        data: array.slice(startIndex, endIndex),
        pagination: {
            page,
            limit,
            total,
            pages: Math.ceil(total / limit),
            hasNext: endIndex < total,
            hasPrev: startIndex > 0,
        },
    };
};

/**
 * Sanitize filename
 * @param {string} filename - Original filename
 * @returns {string} - Sanitized filename
 */
const sanitizeFilename = (filename) => {
    return filename
        .replace(/[^a-zA-Z0-9.-]/g, '_')
        .replace(/_{2,}/g, '_')
        .toLowerCase();
};

module.exports = {
    generateRandomString,
    formatCurrency,
    calculateExpiry,
    isExpired,
    paginate,
    sanitizeFilename,
};
