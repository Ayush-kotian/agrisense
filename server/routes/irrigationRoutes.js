import express from 'express';
import { getIrrigationAdvice } from '../controllers/irrigationController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/recommend', protect, getIrrigationAdvice);

export default router;
