import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: 'c:/Users/megam/OneDrive/Desktop/denii/jewellery-website/server/.env' });

async function checkProduct() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const Product = mongoose.model('Product', new mongoose.Schema({ name: String }));
        const product = await Product.findOne({ name: /Royal Emerald/i });
        if (product) {
            console.log('FOUND: ' + product.name);
        } else {
            console.log('NOT_FOUND');
        }
        await mongoose.disconnect();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

checkProduct();
