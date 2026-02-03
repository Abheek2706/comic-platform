/**
 * Cloudinary Configuration
 * Used for storing comic book pages and cover images
 */

const cloudinary = require('cloudinary').v2;

// Configure Cloudinary with environment variables
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Upload a file to Cloudinary
 * @param {string} filePath - Path to the file or base64 string
 * @param {string} folder - Folder name in Cloudinary
 * @param {string} resourceType - Type of resource ('image', 'raw', 'auto')
 * @returns {Promise<object>} - Upload result with URL and public_id
 */
const uploadToCloudinary = async (filePath, folder = 'comics', resourceType = 'auto') => {
    try {
        const result = await cloudinary.uploader.upload(filePath, {
            folder: `comic-platform/${folder}`,
            resource_type: resourceType,
            // For PDFs and large images
            use_filename: true,
            unique_filename: true,
        });

        return {
            url: result.secure_url,
            publicId: result.public_id,
        };
    } catch (error) {
        console.error('Cloudinary upload error:', error);
        throw new Error('Failed to upload file to cloud storage');
    }
};

/**
 * Delete a file from Cloudinary
 * @param {string} publicId - The public ID of the file to delete
 * @param {string} resourceType - Type of resource
 * @returns {Promise<object>} - Deletion result
 */
const deleteFromCloudinary = async (publicId, resourceType = 'image') => {
    try {
        const result = await cloudinary.uploader.destroy(publicId, {
            resource_type: resourceType,
        });
        return result;
    } catch (error) {
        console.error('Cloudinary delete error:', error);
        throw new Error('Failed to delete file from cloud storage');
    }
};

/**
 * Upload multiple files to Cloudinary
 * @param {Array} files - Array of file objects with tempFilePath
 * @param {string} folder - Folder name in Cloudinary
 * @returns {Promise<Array>} - Array of upload results
 */
const uploadMultipleToCloudinary = async (files, folder = 'comic-pages') => {
    try {
        const uploadPromises = files.map((file) =>
            uploadToCloudinary(file.tempFilePath || file, folder)
        );
        return await Promise.all(uploadPromises);
    } catch (error) {
        console.error('Multiple upload error:', error);
        throw new Error('Failed to upload multiple files');
    }
};

module.exports = {
    cloudinary,
    uploadToCloudinary,
    deleteFromCloudinary,
    uploadMultipleToCloudinary,
};
