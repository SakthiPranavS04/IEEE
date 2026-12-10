import express from 'express';
import {
  getContactMessages,
  getContactMessageById,
  createContactMessage,
  updateContactMessage,
  deleteContactMessage,
} from '../controllers/contactController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.route('/').get(protect, getContactMessages).post(createContactMessage);
router.route('/:id').get(protect, getContactMessageById).put(protect, updateContactMessage).delete(protect, deleteContactMessage);

export default router;
