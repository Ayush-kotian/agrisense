import express from 'express';
import { recommendCrops, getXaiExplanation } from '../controllers/cropController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/recommend', protect, recommendCrops);
router.post('/explain', protect, getXaiExplanation);

export default router;
