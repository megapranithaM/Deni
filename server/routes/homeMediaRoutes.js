import express from 'express';
import {
    getHomeMedia, getAllHomeMedia,
    uploadHomeMedia, toggleHomeMedia, deleteHomeMedia,
} from '../controllers/homeMediaController.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { uploadMedia } from '../config/cloudinary.js';

const router = express.Router();

// Public
router.get('/', getHomeMedia);

// Admin
router.get('/admin/all', protect, adminOnly, getAllHomeMedia);
router.post('/', protect, adminOnly, uploadMedia.single('media'), uploadHomeMedia);
router.patch('/:id/toggle', protect, adminOnly, toggleHomeMedia);
router.delete('/:id', protect, adminOnly, deleteHomeMedia);

export default router;
