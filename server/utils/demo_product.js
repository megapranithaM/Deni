import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'dotenv';

dotenv.config();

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

        const newProduct = new Product({
            name: 'Royal Emerald Gold Necklace (Demo)',
            description: 'A masterpiece of 22K gold with exquisite emerald embellishments, perfect for royal occasions and premium collections.',
            category: 'Necklaces',
            metalType: 'gold',
            purity: '22K',
            weight: 45.5,
            makingCharge: 15000,
            gstPercentage: 3,
            stockQuantity: 5,
            images: [{
                url: 'https://images.unsplash.com/photo-1599643478518-a92f81789bcb?w=800&q=80',
                publicId: 'demo-123'
            }],
            tags: ['royal', 'emerald', 'gold', 'necklace'],
            sku: 'RGN-DEMO-' + Date.now()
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
