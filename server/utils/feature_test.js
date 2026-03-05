import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { v2 as cloudinary } from 'cloudinary';
import path from 'path';

dotenv.config();

// Configure Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    metalType: { type: String, required: true },
    purity: { type: String, required: true },
    weight: { type: Number, required: true },
    makingCharge: { type: Number, required: true },
    gstPercentage: { type: Number, default: 3 },
    stockQuantity: { type: Number, default: 1 },
    isEnabled: { type: Boolean, default: true },
    images: [{ url: String, publicId: String }],
    video: { url: String, publicId: String },
    tags: [String],
    sku: String
}, { timestamps: true });

const Product = mongoose.models.Product || mongoose.model('Product', productSchema);

async function run() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to DB');

        const imagePath = 'C:/Users/megam/.gemini/antigravity/brain/59049d50-8fe1-4f0b-9112-0dc7c14220ac/royal_gold_necklace_1772543711331.png';

        console.log('Uploading image to Cloudinary...');
        const result = await cloudinary.uploader.upload(imagePath, {
            folder: 'jewellery-showroom'
        });

        console.log('Image uploaded:', result.secure_url);

        const newProduct = new Product({
            name: 'Royal Emerald Gold Necklace',
            description: 'A masterpiece of 22K gold with exquisite emerald embellishments, perfect for royal occasions and premium collections.',
            category: 'Necklaces',
            metalType: 'gold',
            purity: '22K',
            weight: 45.5,
            makingCharge: 15000,
            gstPercentage: 3,
            stockQuantity: 5,
            images: [{
                url: result.secure_url,
                publicId: result.public_id
            }],
            tags: ['royal', 'emerald', 'gold', 'necklace'],
            sku: 'RGN-' + Date.now()
        });

        await newProduct.save();
        console.log('Product created successfully: ' + newProduct.name);

        await mongoose.disconnect();
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
}

run();
