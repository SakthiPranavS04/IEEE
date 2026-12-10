import express from 'express';
import {
  getRegistrations,
  getRegistrationById,
  createRegistration,
  updateRegistration,
  deleteRegistration,
} from '../controllers/joinController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.route('/').get(protect, getRegistrations).post(createRegistration);
router.route('/:id').get(protect, getRegistrationById).put(protect, updateRegistration).delete(protect, deleteRegistration);

export default router;
