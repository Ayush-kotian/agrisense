import express from 'express';
import {
  detectDisease,
  getDiseaseHistory,
  getDiseaseDiagnosisById
} from '../controllers/diseaseController.js';
import { protect, optionalProtect } from '../middleware/authMiddleware.js';
import { uploadDiseaseImage } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.post('/detect', optionalProtect, uploadDiseaseImage.single('image'), detectDisease);
router.post('/', optionalProtect, uploadDiseaseImage.single('image'), detectDisease);
router.get('/history', optionalProtect, getDiseaseHistory);
router.get('/', optionalProtect, getDiseaseHistory);
router.get('/:id', optionalProtect, getDiseaseDiagnosisById);

export default router;
