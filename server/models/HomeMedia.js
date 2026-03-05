import mongoose from 'mongoose';

const homeMediaSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            default: 'Home Page Media',
        },
        type: {
            type: String,
            enum: ['image', 'video'],
            required: true,
        },
        url: {
            type: String,
            required: true,
        },
        publicId: {
            type: String,
            default: '',
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },
    },
    { timestamps: true }
);

export default mongoose.model('HomeMedia', homeMediaSchema);
