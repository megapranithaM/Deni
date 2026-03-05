import mongoose from 'mongoose';

const metalRateSchema = new mongoose.Schema({
    metalType: {
        type: String,
        required: true,
        enum: ['gold_22k', 'gold_24k', 'silver', 'platinum', 'diamond'],
    },
    ratePerUnit: {
        type: Number,
        required: true,
    },
    unit: {
        type: String,
        required: true,
        enum: ['gram', 'carat'],
        default: 'gram',
    },
    currency: {
        type: String,
        default: 'INR',
    },
    source: {
        type: String,
        default: 'API',
    },
    lastUpdated: {
        type: Date,
        default: Date.now,
    },
}, {
    timestamps: true,
});

metalRateSchema.index({ metalType: 1 }, { unique: true });

const MetalRate = mongoose.model('MetalRate', metalRateSchema);
export default MetalRate;
