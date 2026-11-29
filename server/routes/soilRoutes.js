import express from 'express';
import {
  uploadAndProcessSoilReport,
  getLatestSoilReport,
  getSoilReport,
  updateSoilParameters,
  confirmSoilData
} from '../controllers/soilController.js';
import { protect } from '../middleware/authMiddleware.js';
import { uploadSoilReport } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.post('/upload', protect, uploadSoilReport.single('soilReport'), uploadAndProcessSoilReport);
router.get('/latest', protect, getLatestSoilReport);
router.get('/:id', protect, getSoilReport);
router.put('/:id', protect, updateSoilParameters);
router.post('/:id/confirm', protect, confirmSoilData);

export default router;
