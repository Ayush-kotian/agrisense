import express from 'express';
import { getMarketPrices, getMarketTrends } from '../controllers/marketController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/prices', protect, getMarketPrices);
router.get('/trends', protect, getMarketTrends);

export default router;
