import express from 'express';
import {
  saveAnalysisSession,
  getHistoryList,
  getSingleHistoryRecord,
  deleteHistoryRecord
} from '../controllers/historyController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, saveAnalysisSession);
router.get('/', protect, getHistoryList);
router.get('/:id', protect, getSingleHistoryRecord);
router.delete('/:id', protect, deleteHistoryRecord);

export default router;
