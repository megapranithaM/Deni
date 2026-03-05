import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import cron from 'node-cron';

import connectDB from './config/db.js';
import errorHandler from './middleware/errorHandler.js';
import { updateMetalRates } from './utils/rateFetcher.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import wishlistRoutes from './routes/wishlistRoutes.js';
import rateRoutes from './routes/rateRoutes.js';
import homeMediaRoutes from './routes/homeMediaRoutes.js';

// Load environment variables
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Security middleware
app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
}));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100,
    message: 'Too many requests from this IP, please try again later.',
});
app.use('/api/', limiter);

// CORS
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
}));

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging
if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}

// Serve uploaded files statically
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/rates', rateRoutes);
app.use('/api/home-media', homeMediaRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ success: true, message: 'Jewellery Showroom API is running', timestamp: new Date() });
});

// Error handler
app.use(errorHandler);

// Schedule metal rate updates every 30 minutes
cron.schedule('*/30 * * * *', async () => {
    console.log('Running scheduled metal rate update...');
    await updateMetalRates();
});

// Initial rate fetch on server start
(async () => {
    try {
        await updateMetalRates();
        console.log('Initial metal rates loaded');
    } catch (error) {
        console.log('Initial rate fetch failed, will use fallback rates');
    }
})();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`\n✨ Jewellery Showroom Server running on port ${PORT}`);
    console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`   API: http://localhost:${PORT}/api`);
    console.log(`   Health: http://localhost:${PORT}/api/health\n`);
});

export default app;
