const mongoose = require('mongoose');
require('dotenv').config({ path: 'c:/Users/megam/OneDrive/Desktop/denii/jewellery-website/server/.env' });

async function checkProduct() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const Schema = mongoose.Schema;
        const Product = mongoose.models.Product || mongoose.model('Product', new Schema({ name: String }, { strict: false }));
        const product = await mongoose.model('Product').findOne({ name: /Royal Emerald/i });
        if (product) {
            console.log('---CHECK_RESULT: FOUND: ' + product.name);
        } else {
            console.log('---CHECK_RESULT: NOT_FOUND');
        }
        await mongoose.disconnect();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

checkProduct();
