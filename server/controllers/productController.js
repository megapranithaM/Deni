import Product from '../models/Product.js';
import { deleteLocalFile } from '../config/cloudinary.js';
import { calculatePrice } from '../utils/priceCalculator.js';

// @desc    Get all products (public - enabled only)
// @route   GET /api/products
export const getProducts = async (req, res) => {
    try {
        const { category, metalType, search, sort, ids, page = 1, limit = 12 } = req.query;

        const query = { isEnabled: true };

        if (category) query.category = category;
        if (metalType) query.metalType = metalType;
        if (ids) {
            const idsArray = ids.split(',').filter(id => id.match(/^[0-9a-fA-F]{24}$/));
            if (idsArray.length > 0) {
                query._id = { $in: idsArray };
            }
        }
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
            ];
        }

        let sortOption = { createdAt: -1 };
        if (sort === 'rating') sortOption = { averageRating: -1 };
        if (sort === 'name') sortOption = { name: 1 };
        if (sort === 'newest') sortOption = { createdAt: -1 };

        const total = await Product.countDocuments(query);
        const products = await Product.find(query)
            .sort(sortOption)
            .skip((page - 1) * limit)
            .limit(parseInt(limit));

        // Calculate prices for each product
        const productsWithPrices = await Promise.all(
            products.map(async (product) => {
                const priceInfo = await calculatePrice(product);
                return { ...product.toObject(), priceInfo };
            })
        );

        res.json({
            success: true,
            data: productsWithPrices,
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

// @desc    Get single product
// @route   GET /api/products/:id
export const getProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id).populate({
            path: 'reviews',
            match: { isApproved: true },
            populate: { path: 'user', select: 'name avatar' },
            options: { sort: { createdAt: -1 } },
        });

        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        const priceInfo = await calculatePrice(product);

        res.json({
            success: true,
            data: { ...product.toObject(), priceInfo },
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Create product (admin)
// @route   POST /api/products
export const createProduct = async (req, res) => {
    try {
        const {
            name, description, category, metalType, purity,
            weight, caratWeight, makingCharge, gstPercentage,
            stockQuantity, tags,
        } = req.body;

        // Build image URLs from uploaded files
        const images = [];
        if (req.files && req.files.length > 0) {
            const baseUrl = `${req.protocol}://${req.get('host')}`;
            req.files.forEach((file) => {
                images.push({
                    url: `${baseUrl}/uploads/${file.filename}`,
                    publicId: file.filename,
                });
            });
        }

        const product = await Product.create({
            name, description, category, metalType, purity,
            weight: parseFloat(weight),
            caratWeight: caratWeight ? parseFloat(caratWeight) : null,
            makingCharge: parseFloat(makingCharge),
            gstPercentage: gstPercentage ? parseFloat(gstPercentage) : 3,
            stockQuantity: parseInt(stockQuantity),
            images,
            tags: tags ? (typeof tags === 'string' ? tags.split(',').map(t => t.trim()) : tags) : [],
        });

        const priceInfo = await calculatePrice(product);

        res.status(201).json({
            success: true,
            data: { ...product.toObject(), priceInfo },
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Update product (admin)
// @route   PUT /api/products/:id
export const updateProduct = async (req, res) => {
    try {
        let product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        const updateData = { ...req.body };

        // Handle numeric conversions
        if (updateData.weight) updateData.weight = parseFloat(updateData.weight);
        if (updateData.caratWeight) updateData.caratWeight = parseFloat(updateData.caratWeight);
        if (updateData.makingCharge) updateData.makingCharge = parseFloat(updateData.makingCharge);
        if (updateData.gstPercentage) updateData.gstPercentage = parseFloat(updateData.gstPercentage);
        if (updateData.stockQuantity) updateData.stockQuantity = parseInt(updateData.stockQuantity);
        if (updateData.tags && typeof updateData.tags === 'string') {
            updateData.tags = updateData.tags.split(',').map(t => t.trim());
        }

        // Handle new images
        if (req.files && req.files.length > 0) {
            const baseUrl = `${req.protocol}://${req.get('host')}`;
            const newImages = req.files.map((file) => ({
                url: `${baseUrl}/uploads/${file.filename}`,
                publicId: file.filename,
            }));
            updateData.images = [...(product.images || []), ...newImages];
        }

        product = await Product.findByIdAndUpdate(req.params.id, updateData, {
            new: true,
            runValidators: true,
        });

        const priceInfo = await calculatePrice(product);

        res.json({
            success: true,
            data: { ...product.toObject(), priceInfo },
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Delete product (admin)
// @route   DELETE /api/products/:id
export const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        // Delete local image files
        if (product.images && product.images.length > 0) {
            for (const img of product.images) {
                if (img.publicId) {
                    deleteLocalFile(img.publicId);
                }
            }
        }

        await Product.findByIdAndDelete(req.params.id);

        res.json({ success: true, message: 'Product deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Delete product image (admin)
// @route   DELETE /api/products/:id/images/:imageIndex
export const deleteProductImage = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        const imageIndex = parseInt(req.params.imageIndex);
        if (imageIndex < 0 || imageIndex >= product.images.length) {
            return res.status(400).json({ success: false, message: 'Invalid image index' });
        }

        const image = product.images[imageIndex];
        if (image.publicId) {
            deleteLocalFile(image.publicId);
        }

        product.images.splice(imageIndex, 1);
        await product.save();

        res.json({ success: true, data: product });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Toggle product enable/disable (admin)
// @route   PATCH /api/products/:id/toggle
export const toggleProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        product.isEnabled = !product.isEnabled;
        await product.save();

        res.json({ success: true, data: product });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get all products (admin - includes disabled)
// @route   GET /api/products/admin/all
export const getAllProductsAdmin = async (req, res) => {
    try {
        const { category, metalType, search, page = 1, limit = 20 } = req.query;

        const query = {};
        if (category) query.category = category;
        if (metalType) query.metalType = metalType;
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
            ];
        }

        const total = await Product.countDocuments(query);
        const products = await Product.find(query)
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(parseInt(limit));

        const productsWithPrices = await Promise.all(
            products.map(async (product) => {
                const priceInfo = await calculatePrice(product);
                return { ...product.toObject(), priceInfo };
            })
        );

        res.json({
            success: true,
            data: productsWithPrices,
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

// @desc    Get admin dashboard stats
// @route   GET /api/products/admin/stats
export const getAdminStats = async (req, res) => {
    try {
        const totalProducts = await Product.countDocuments();
        const enabledProducts = await Product.countDocuments({ isEnabled: true });
        const disabledProducts = await Product.countDocuments({ isEnabled: false });
        const lowStockProducts = await Product.countDocuments({ stockQuantity: { $lte: 5 } });
        const outOfStock = await Product.countDocuments({ stockQuantity: 0 });

        const categoryStats = await Product.aggregate([
            { $group: { _id: '$category', count: { $sum: 1 } } },
        ]);

        const metalTypeStats = await Product.aggregate([
            { $group: { _id: '$metalType', count: { $sum: 1 } } },
        ]);

        const lowStockItems = await Product.find({ stockQuantity: { $lte: 5 } })
            .select('name category stockQuantity')
            .sort({ stockQuantity: 1 })
            .limit(10);

        res.json({
            success: true,
            data: {
                totalProducts,
                enabledProducts,
                disabledProducts,
                lowStockProducts,
                outOfStock,
                categoryStats,
                metalTypeStats,
                lowStockItems,
            },
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
