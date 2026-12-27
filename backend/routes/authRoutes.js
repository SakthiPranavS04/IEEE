import express from 'express';
import { authAdmin, registerAdmin } from '../controllers/authController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/login', authAdmin);
router.post('/register', protect, registerAdmin);

export default router;
