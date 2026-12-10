import express from 'express';
import {
  getFeedback,
  getFeedbackById,
  createFeedback,
  deleteFeedback,
} from '../controllers/feedbackController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.route('/').get(protect, getFeedback).post(createFeedback);
router.route('/:id').get(protect, getFeedbackById).delete(protect, deleteFeedback);

export default router;
