import express from 'express';
import {
  getSubscribers,
  getSubscriberById,
  subscribeNewsletter,
  updateSubscriberStatus,
  deleteSubscriber,
} from '../controllers/newsletterController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.route('/').get(protect, getSubscribers).post(subscribeNewsletter);
router.route('/:id').get(protect, getSubscriberById).put(protect, updateSubscriberStatus).delete(protect, deleteSubscriber);

export default router;
