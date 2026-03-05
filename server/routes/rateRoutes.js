import express from 'express';
import { getRates, refreshRates } from '../controllers/rateController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getRates);
router.post('/refresh', protect, adminOnly, refreshRates);

export default router;
