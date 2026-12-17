import express from 'express';
import { getRevenueStats } from '../controllers/statsController.js';
import { protect, requireAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/revenue', protect, requireAdmin, getRevenueStats);

export default router;
