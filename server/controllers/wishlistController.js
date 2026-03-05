import User from '../models/User.js';
import { calculatePrice } from '../utils/priceCalculator.js';

// @desc    Get user wishlist
// @route   GET /api/wishlist
export const getWishlist = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).populate({
            path: 'wishlist',
            match: { isEnabled: true },
            select: 'name category metalType purity weight makingCharge images averageRating totalReviews stockQuantity priceInfo',
        });

        // Filter out nulls (caused by disabled products missing from populate)
        const validItems = (user.wishlist || []).filter(item => item != null);

        // Add dynamically calculated live prices
        const itemsWithPrices = await Promise.all(
            validItems.map(async (product) => {
                const priceInfo = await calculatePrice(product);
                return { ...product.toObject(), priceInfo };
            })
        );

        res.json({ success: true, data: itemsWithPrices });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Add to wishlist
// @route   POST /api/wishlist/:productId
export const addToWishlist = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        const productId = req.params.productId;

        // Use .some() to reliably check for existing ID (works with ObjectId types)
        if (user.wishlist.some(id => id.toString() === productId)) {
            return res.status(400).json({ success: false, message: 'Product already in wishlist' });
        }

        user.wishlist.push(productId);
        await user.save();

        res.json({ success: true, message: 'Added to wishlist', data: user.wishlist });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Remove from wishlist
// @route   DELETE /api/wishlist/:productId
export const removeFromWishlist = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        const productId = req.params.productId;

        user.wishlist.pull(productId);
        await user.save();

        res.json({ success: true, message: 'Removed from wishlist', data: user.wishlist });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Sync guest wishlist to user account
// @route   POST /api/wishlist/sync
export const syncWishlist = async (req, res) => {
    try {
        const { productIds } = req.body;
        if (!productIds || !Array.isArray(productIds)) {
            return res.status(400).json({ success: false, message: 'Invalid product IDs' });
        }

        const user = await User.findById(req.user._id);

        // Add only unique IDs that aren't already in the wishlist
        const currentIds = user.wishlist.map(id => id.toString());
        const newIds = productIds.filter(id => !currentIds.includes(id.toString()));

        if (newIds.length > 0) {
            user.wishlist.push(...newIds);
            await user.save();
        }

        res.json({ success: true, message: 'Wishlist synced successfully', data: user.wishlist });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Check if product is in wishlist
// @route   GET /api/wishlist/check/:productId
export const checkWishlist = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        const isInWishlist = user.wishlist.some(id => id.toString() === req.params.productId);
        res.json({ success: true, data: { isInWishlist } });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
