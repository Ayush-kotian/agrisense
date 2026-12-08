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

const handleSoilUpload = (req, res, next) => {
  uploadSoilReport.single('soilReport')(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message || 'Invalid soil report upload.'
      });
    }
    next();
  });
};

router.post('/upload', protect, handleSoilUpload, uploadAndProcessSoilReport);
router.get('/latest', protect, getLatestSoilReport);
router.get('/:id', protect, getSoilReport);
router.put('/:id', protect, updateSoilParameters);
router.post('/:id/confirm', protect, confirmSoilData);

export default router;
