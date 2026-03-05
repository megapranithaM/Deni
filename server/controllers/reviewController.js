import Review from '../models/Review.js';
import Product from '../models/Product.js';

// @desc    Create review
// @route   POST /api/reviews
export const createReview = async (req, res) => {
    try {
        const { productId, rating, comment } = req.body;

        // Check if product exists
        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        // Check if user already reviewed
        const existingReview = await Review.findOne({ user: req.user._id, product: productId });
        if (existingReview) {
            return res.status(400).json({ success: false, message: 'You have already reviewed this product' });
        }

        const review = await Review.create({
            user: req.user._id,
            product: productId,
            rating: parseInt(rating),
            comment,
        });

        await review.populate('user', 'name avatar');

        res.status(201).json({
            success: true,
            data: review,
            message: 'Review submitted successfully. It will be visible after admin approval.',
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get reviews for a product (approved only)
// @route   GET /api/reviews/product/:productId
export const getProductReviews = async (req, res) => {
    try {
        const reviews = await Review.find({
            product: req.params.productId,
            isApproved: true,
        })
            .populate('user', 'name avatar')
            .sort({ createdAt: -1 });

        res.json({ success: true, data: reviews });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get all reviews (admin)
// @route   GET /api/reviews/admin/all
export const getAllReviews = async (req, res) => {
    try {
        const { status, page = 1, limit = 20 } = req.query;

        const query = {};
        if (status === 'pending') query.isApproved = false;
        if (status === 'approved') query.isApproved = true;

        const total = await Review.countDocuments(query);
        const reviews = await Review.find(query)
            .populate('user', 'name email avatar')
            .populate('product', 'name category images')
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(parseInt(limit));

        res.json({
            success: true,
            data: reviews,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Approve review (admin)
// @route   PATCH /api/reviews/:id/approve
export const approveReview = async (req, res) => {
    try {
        const review = await Review.findByIdAndUpdate(
            req.params.id,
            { isApproved: true },
            { new: true }
        ).populate('user', 'name avatar');

        if (!review) {
            return res.status(404).json({ success: false, message: 'Review not found' });
        }

        // Recalculate average rating
        await Review.calculateAverageRating(review.product);

        res.json({ success: true, data: review });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Delete review (admin)
// @route   DELETE /api/reviews/:id
export const deleteReview = async (req, res) => {
    try {
        const review = await Review.findByIdAndDelete(req.params.id);

        if (!review) {
            return res.status(404).json({ success: false, message: 'Review not found' });
        }

        // Recalculate average rating
        await Review.calculateAverageRating(review.product);

        res.json({ success: true, message: 'Review deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get review stats (admin)
// @route   GET /api/reviews/admin/stats
export const getReviewStats = async (req, res) => {
    try {
        const totalReviews = await Review.countDocuments();
        const pendingReviews = await Review.countDocuments({ isApproved: false });
        const approvedReviews = await Review.countDocuments({ isApproved: true });

        res.json({
            success: true,
            data: { totalReviews, pendingReviews, approvedReviews },
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
