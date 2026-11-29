import express from 'express';
import { calculateProfitability } from '../controllers/profitController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/calculate', protect, calculateProfitability);

export default router;
