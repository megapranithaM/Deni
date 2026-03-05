import express from 'express';
import {
    createReview, getProductReviews, getAllReviews,
    approveReview, deleteReview, getReviewStats,
} from '../controllers/reviewController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

// Public/User routes
router.post('/', protect, createReview);
router.get('/product/:productId', getProductReviews);

// Admin routes
router.get('/admin/all', protect, adminOnly, getAllReviews);
router.get('/admin/stats', protect, adminOnly, getReviewStats);
router.patch('/:id/approve', protect, adminOnly, approveReview);
router.delete('/:id', protect, adminOnly, deleteReview);

export default router;
