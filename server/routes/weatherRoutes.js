import express from 'express';
import { getWeather } from '../controllers/weatherController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/current', protect, getWeather);
router.get('/forecast', protect, getWeather);

export default router;
