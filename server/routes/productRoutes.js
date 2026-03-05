import express from 'express';
import {
    getProducts, getProduct, createProduct, updateProduct,
    deleteProduct, deleteProductImage, toggleProduct,
    getAllProductsAdmin, getAdminStats,
} from '../controllers/productController.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { upload } from '../config/cloudinary.js';

const router = express.Router();

// Public routes
router.get('/', getProducts);
router.get('/:id', getProduct);

// Admin routes
router.get('/admin/all', protect, adminOnly, getAllProductsAdmin);
router.get('/admin/stats', protect, adminOnly, getAdminStats);
router.post('/', protect, adminOnly, upload.array('images', 10), createProduct);
router.put('/:id', protect, adminOnly, upload.array('images', 10), updateProduct);
router.delete('/:id', protect, adminOnly, deleteProduct);
router.delete('/:id/images/:imageIndex', protect, adminOnly, deleteProductImage);
router.patch('/:id/toggle', protect, adminOnly, toggleProduct);

export default router;
