import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Product name is required'],
        trim: true,
        maxlength: [100, 'Product name cannot exceed 100 characters'],
    },
    description: {
        type: String,
        required: [true, 'Description is required'],
        maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    category: {
        type: String,
        required: [true, 'Category is required'],
        enum: ['Rings', 'Necklaces', 'Bangles', 'Earrings', 'Bridal'],
    },
    metalType: {
        type: String,
        required: [true, 'Metal type is required'],
        enum: ['gold', 'silver', 'platinum', 'diamond'],
    },
    purity: {
        type: String,
        required: [true, 'Purity is required'],
        enum: ['22K', '24K', '18K', '14K', '925', '950', '999', 'VVS1', 'VVS2', 'VS1', 'VS2', 'SI1', 'SI2'],
    },
    weight: {
        type: Number,
        required: [true, 'Weight is required'],
        min: [0.01, 'Weight must be positive'],
    },
    caratWeight: {
        type: Number,
        min: [0.01, 'Carat weight must be positive'],
        default: null,
    },
    makingCharge: {
        type: Number,
        required: [true, 'Making charge is required'],
        min: [0, 'Making charge cannot be negative'],
    },
    gstPercentage: {
        type: Number,
        default: 3,
        min: 0,
    },
    stockQuantity: {
        type: Number,
        required: [true, 'Stock quantity is required'],
        min: [0, 'Stock cannot be negative'],
        default: 1,
    },
    images: [{
        url: { type: String, required: true },
        publicId: { type: String },
    }],
    video: {
        url: { type: String },
        publicId: { type: String },
    },
    isEnabled: {
        type: Boolean,
        default: true,
    },
    averageRating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5,
    },
    totalReviews: {
        type: Number,
        default: 0,
    },
    tags: [String],
    sku: {
        type: String,
        unique: true,
        sparse: true,
    },
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
});

// Virtual for reviews
productSchema.virtual('reviews', {
    ref: 'Review',
    localField: '_id',
    foreignField: 'product',
});

// Generate SKU before saving
productSchema.pre('save', function (next) {
    if (!this.sku) {
        const prefix = this.category.substring(0, 3).toUpperCase();
        const metal = this.metalType.substring(0, 2).toUpperCase();
        const random = Math.random().toString(36).substring(2, 7).toUpperCase();
        this.sku = `${prefix}-${metal}-${random}`;
    }
    next();
});

// Index for search
productSchema.index({ name: 'text', description: 'text', category: 'text' });
productSchema.index({ category: 1, metalType: 1, isEnabled: 1 });

const Product = mongoose.model('Product', productSchema);
export default Product;
