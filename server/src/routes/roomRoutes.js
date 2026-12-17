import express from 'express';
import { getRoomById, getRooms } from '../controllers/roomController.js';

const router = express.Router();

router.get('/', getRooms);
router.get('/:id', getRoomById);

export default router;
