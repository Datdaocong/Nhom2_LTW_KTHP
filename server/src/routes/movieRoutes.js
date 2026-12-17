import express from 'express';
import {
  createMovie,
  deleteMovie,
  getMovieById,
  getMovies,
  updateMovie
} from '../controllers/movieController.js';
import { protect, requireAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getMovies);
router.get('/:id', getMovieById);
router.post('/', protect, requireAdmin, createMovie);
router.put('/:id', protect, requireAdmin, updateMovie);
router.delete('/:id', protect, requireAdmin, deleteMovie);

export default router;
