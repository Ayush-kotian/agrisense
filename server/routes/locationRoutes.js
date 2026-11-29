import express from 'express';
import { getDistrictsList, getSoilProfileForLocation } from '../controllers/locationController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/districts', protect, getDistrictsList);
router.get('/soil-profile', protect, getSoilProfileForLocation);

export default router;
