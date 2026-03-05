import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Product from '../models/Product.js';
import MetalRate from '../models/MetalRate.js';

dotenv.config();

const seedDatabase = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        // Clear existing data
        await User.deleteMany({});
        await Product.deleteMany({});
        await MetalRate.deleteMany({});

        // Create admin user
        const admin = await User.create({
            name: 'Admin',
            email: process.env.ADMIN_EMAIL || 'admin@jewellery.com',
            password: process.env.ADMIN_PASSWORD || 'Admin@123456',
            role: 'admin',
            phone: '+91 9876543210',
        });
        console.log('Admin user created:', admin.email);

        // Create test user
        const testUser = await User.create({
            name: 'Priya Sharma',
            email: 'priya@example.com',
            password: 'User@123456',
            role: 'user',
            phone: '+91 9876543211',
        });
        console.log('Test user created:', testUser.email);

        // Seed metal rates
        const rates = [
            { metalType: 'gold_22k', ratePerUnit: 5850, unit: 'gram', source: 'Fallback' },
            { metalType: 'gold_24k', ratePerUnit: 6350, unit: 'gram', source: 'Fallback' },
            { metalType: 'silver', ratePerUnit: 78, unit: 'gram', source: 'Fallback' },
            { metalType: 'platinum', ratePerUnit: 3100, unit: 'gram', source: 'Fallback' },
            { metalType: 'diamond', ratePerUnit: 45000, unit: 'carat', source: 'Fallback' },
        ];

        await MetalRate.insertMany(rates);
        console.log('Metal rates seeded');

        // Seed sample products
        const products = [
            {
                name: 'Royal Heritage Necklace',
                description: 'A masterfully crafted 22K gold necklace featuring intricate temple-inspired designs. This heritage piece showcases traditional Indian craftsmanship with modern elegance, adorned with delicate filigree work and precious stones.',
                category: 'Necklaces',
                metalType: 'gold',
                purity: '22K',
                weight: 35.5,
                makingCharge: 12000,
                stockQuantity: 8,
                images: [{ url: 'https://images.unsplash.com/photo-1599643478518-a92f81789bcb?w=800', publicId: '' }],
                tags: ['heritage', 'bridal', 'temple', 'traditional'],
            },
            {
                name: 'Celestial Diamond Ring',
                description: 'An exquisite diamond ring featuring a brilliant-cut VVS1 clarity diamond set in 18K white gold. The celestial design captures the beauty of starlight, making it a perfect symbol of eternal love.',
                category: 'Rings',
                metalType: 'diamond',
                purity: 'VVS1',
                weight: 5.2,
                caratWeight: 1.5,
                makingCharge: 8000,
                stockQuantity: 5,
                images: [{ url: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800', publicId: '' }],
                tags: ['diamond', 'engagement', 'luxury'],
            },
            {
                name: 'Maharani Bridal Set',
                description: 'A breathtaking bridal jewellery set in 22K gold featuring a grand necklace, matching earrings, and bangles. Crafted with kundan and polki work, this set embodies the grandeur of Indian royalty.',
                category: 'Bridal',
                metalType: 'gold',
                purity: '22K',
                weight: 85.0,
                makingCharge: 28000,
                stockQuantity: 3,
                images: [{ url: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800', publicId: '' }],
                tags: ['bridal', 'kundan', 'set', 'wedding'],
            },
            {
                name: 'Lotus Silver Bangles',
                description: 'A pair of pure 925 silver bangles featuring an embossed lotus motif. These elegant bangles combine traditional symbolism with contemporary design, perfect for everyday luxury.',
                category: 'Bangles',
                metalType: 'silver',
                purity: '925',
                weight: 45.0,
                makingCharge: 2500,
                stockQuantity: 15,
                images: [{ url: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800', publicId: '' }],
                tags: ['silver', 'everyday', 'lotus'],
            },
            {
                name: 'Chandelier Gold Earrings',
                description: 'Stunning 22K gold chandelier earrings with intricate jali work and pearl drops. These statement earrings add a touch of royal elegance to any ensemble.',
                category: 'Earrings',
                metalType: 'gold',
                purity: '22K',
                weight: 12.8,
                makingCharge: 4500,
                stockQuantity: 10,
                images: [{ url: 'https://images.unsplash.com/photo-1588444837495-c6cfeb53f32d?w=800', publicId: '' }],
                tags: ['chandelier', 'pearl', 'statement'],
            },
            {
                name: 'Platinum Eternity Band',
                description: 'A sleek 950 platinum eternity band with channel-set diamonds. This contemporary piece represents timeless commitment with its modern, minimalist design.',
                category: 'Rings',
                metalType: 'platinum',
                purity: '950',
                weight: 8.5,
                makingCharge: 6000,
                stockQuantity: 7,
                images: [{ url: 'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?w=800', publicId: '' }],
                tags: ['platinum', 'eternity', 'modern'],
            },
            {
                name: 'Peacock Gold Necklace',
                description: 'An artistic 22K gold necklace featuring a majestic peacock pendant with enamel work and gemstone accents. A fusion of tradition and artistic expression.',
                category: 'Necklaces',
                metalType: 'gold',
                purity: '22K',
                weight: 28.0,
                makingCharge: 9500,
                stockQuantity: 6,
                images: [{ url: 'https://images.unsplash.com/photo-1515562141589-67f0d64d4866?w=800', publicId: '' }],
                tags: ['peacock', 'enamel', 'artistic'],
            },
            {
                name: 'Diamond Cluster Earrings',
                description: 'Elegant cluster earrings featuring multiple brilliant-cut diamonds set in 18K white gold. Each earring creates a dazzling flower pattern that catches light beautifully.',
                category: 'Earrings',
                metalType: 'diamond',
                purity: 'VS1',
                weight: 6.0,
                caratWeight: 2.0,
                makingCharge: 12000,
                stockQuantity: 4,
                images: [{ url: 'https://images.unsplash.com/photo-1535632787350-4e68ef0ac584?w=800', publicId: '' }],
                tags: ['diamond', 'cluster', 'elegant'],
            },
        ];

        await Product.insertMany(products);
        console.log(`${products.length} products seeded`);

        console.log('\n=== Seed Complete ===');
        console.log(`Admin Login: ${admin.email} / ${process.env.ADMIN_PASSWORD || 'Admin@123456'}`);
        console.log(`User Login: ${testUser.email} / User@123456`);
        process.exit(0);
    } catch (error) {
        console.error('Seed Error:', error);
        process.exit(1);
    }
};

seedDatabase();
