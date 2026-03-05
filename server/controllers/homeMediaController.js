import HomeMedia from '../models/HomeMedia.js';
import { deleteLocalFile } from '../config/cloudinary.js';
import path from 'path';

// @desc    Get active home media (public)
// @route   GET /api/home-media
export const getHomeMedia = async (req, res) => {
    try {
        // Return the most recently uploaded active media
        const media = await HomeMedia.find({ isActive: true })
            .sort({ createdAt: -1 })
            .limit(1);

        res.json({ success: true, data: media[0] || null });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get all home media (admin)
// @route   GET /api/home-media/admin/all
export const getAllHomeMedia = async (req, res) => {
    try {
        const media = await HomeMedia.find().sort({ createdAt: -1 });
        res.json({ success: true, data: media });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Upload home media (admin)
// @route   POST /api/home-media
export const uploadHomeMedia = async (req, res) => {
    try {
        console.log('Upload check - req.file:', req.file);
        if (!req.file) {
            console.log('No file in request');
            return res.status(400).json({ success: false, message: 'No file uploaded' });
        }

        const { title } = req.body;
        const file = req.file;
        const isVideo = file.mimetype.startsWith('video/');
        const baseUrl = `${req.protocol}://${req.get('host')}`;

        console.log('Creating HomeMedia document...', { title, type: isVideo ? 'video' : 'image' });
        const media = await HomeMedia.create({
            title: title || (isVideo ? 'Home Page Video' : 'Home Page Image'),
            type: isVideo ? 'video' : 'image',
            url: `${baseUrl}/uploads/${file.filename}`,
            publicId: file.filename,
            isActive: true,
            uploadedBy: req.user._id,
        });
        console.log('HomeMedia created:', media._id);

        res.status(201).json({ success: true, data: media });
    } catch (error) {
        console.error('Upload Error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Toggle home media active/inactive (admin)
// @route   PATCH /api/home-media/:id/toggle
export const toggleHomeMedia = async (req, res) => {
    try {
        const media = await HomeMedia.findById(req.params.id);
        if (!media) return res.status(404).json({ success: false, message: 'Media not found' });

        media.isActive = !media.isActive;
        await media.save();

        res.json({ success: true, data: media });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Delete home media (admin)
// @route   DELETE /api/home-media/:id
export const deleteHomeMedia = async (req, res) => {
    try {
        const media = await HomeMedia.findById(req.params.id);
        if (!media) return res.status(404).json({ success: false, message: 'Media not found' });

        // Delete local file
        if (media.publicId) {
            deleteLocalFile(media.publicId);
        }

        await HomeMedia.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Media deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
