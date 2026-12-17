import express from 'express';
import {
  createShowtime,
  deleteShowtime,
  getShowtimeById,
  getShowtimes
} from '../controllers/showtimeController.js';
import { protect, requireAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getShowtimes);
router.get('/:id', getShowtimeById);
router.post('/', protect, requireAdmin, createShowtime);
router.delete('/:id', protect, requireAdmin, deleteShowtime);

export default router;
