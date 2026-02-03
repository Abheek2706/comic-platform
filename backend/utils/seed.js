/**
 * Database Seeder
 * Creates initial admin user and sample data
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Comic = require('../models/Comic');

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ MongoDB Connected');
    } catch (error) {
        console.error('❌ MongoDB connection error:', error.message);
        process.exit(1);
    }
};

const seedAdmin = async () => {
    try {
        // Check if admin already exists
        const existingAdmin = await User.findOne({ role: 'admin' });

        if (existingAdmin) {
            console.log('ℹ️ Admin user already exists:', existingAdmin.email);
            return existingAdmin;
        }

        // Create admin user
        const admin = await User.create({
            name: process.env.ADMIN_NAME || 'Super Admin',
            email: process.env.ADMIN_EMAIL || 'admin@comicplatform.com',
            password: process.env.ADMIN_PASSWORD || 'Admin@123',
            role: 'admin',
        });

        console.log('✅ Admin user created:', admin.email);
        return admin;
    } catch (error) {
        console.error('❌ Error creating admin:', error.message);
        throw error;
    }
};

const seedSampleComics = async (adminId) => {
    try {
        // Check if comics already exist
        const existingComics = await Comic.countDocuments();

        if (existingComics > 0) {
            console.log(`ℹ️ ${existingComics} comics already exist`);
            return;
        }

        // Sample comic data (using placeholder images)
        const sampleComics = [
            {
                title: 'The Amazing Hero',
                description: 'An epic tale of a superhero saving the city from evil villains. Follow the journey of our hero as they discover their powers and fight for justice.',
                coverImage: 'https://via.placeholder.com/300x450/FF5733/FFFFFF?text=Amazing+Hero',
                genre: 'Superhero',
                author: 'John Smith',
                publisher: 'Hero Comics',
                price: 100,
                previewPageCount: 3,
                pages: [
                    'https://via.placeholder.com/800x1200/FF5733/FFFFFF?text=Page+1',
                    'https://via.placeholder.com/800x1200/FF5733/FFFFFF?text=Page+2',
                    'https://via.placeholder.com/800x1200/FF5733/FFFFFF?text=Page+3',
                    'https://via.placeholder.com/800x1200/FF5733/FFFFFF?text=Page+4',
                    'https://via.placeholder.com/800x1200/FF5733/FFFFFF?text=Page+5',
                ],
                createdBy: adminId,
            },
            {
                title: 'Mystery of the Lost City',
                description: 'An adventure into the unknown as explorers discover an ancient civilization hidden beneath the earth. Secrets await those brave enough to seek them.',
                coverImage: 'https://via.placeholder.com/300x450/3498DB/FFFFFF?text=Lost+City',
                genre: 'Adventure',
                author: 'Jane Doe',
                publisher: 'Adventure Press',
                price: 100,
                previewPageCount: 3,
                pages: [
                    'https://via.placeholder.com/800x1200/3498DB/FFFFFF?text=Page+1',
                    'https://via.placeholder.com/800x1200/3498DB/FFFFFF?text=Page+2',
                    'https://via.placeholder.com/800x1200/3498DB/FFFFFF?text=Page+3',
                    'https://via.placeholder.com/800x1200/3498DB/FFFFFF?text=Page+4',
                    'https://via.placeholder.com/800x1200/3498DB/FFFFFF?text=Page+5',
                    'https://via.placeholder.com/800x1200/3498DB/FFFFFF?text=Page+6',
                ],
                createdBy: adminId,
            },
            {
                title: 'Galaxy Warriors',
                description: 'In a distant galaxy, warriors fight to protect their home planets from an alien invasion. Epic space battles and futuristic technology await.',
                coverImage: 'https://via.placeholder.com/300x450/9B59B6/FFFFFF?text=Galaxy+Warriors',
                genre: 'Sci-Fi',
                author: 'Mike Johnson',
                publisher: 'Space Comics',
                price: 100,
                previewPageCount: 3,
                pages: [
                    'https://via.placeholder.com/800x1200/9B59B6/FFFFFF?text=Page+1',
                    'https://via.placeholder.com/800x1200/9B59B6/FFFFFF?text=Page+2',
                    'https://via.placeholder.com/800x1200/9B59B6/FFFFFF?text=Page+3',
                    'https://via.placeholder.com/800x1200/9B59B6/FFFFFF?text=Page+4',
                ],
                createdBy: adminId,
            },
        ];

        await Comic.insertMany(sampleComics);
        console.log(`✅ ${sampleComics.length} sample comics created`);
    } catch (error) {
        console.error('❌ Error creating sample comics:', error.message);
        throw error;
    }
};

const runSeed = async () => {
    try {
        await connectDB();
        const admin = await seedAdmin();
        await seedSampleComics(admin._id);
        console.log('\n✅ Seeding completed successfully!');
        console.log('\n📋 Admin Credentials:');
        console.log(`   Email: ${process.env.ADMIN_EMAIL || 'admin@comicplatform.com'}`);
        console.log(`   Password: ${process.env.ADMIN_PASSWORD || 'Admin@123'}`);
        process.exit(0);
    } catch (error) {
        console.error('❌ Seeding failed:', error.message);
        process.exit(1);
    }
};

runSeed();
