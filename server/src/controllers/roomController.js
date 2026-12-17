import Room from '../models/Room.js';

export const getRooms = async (req, res, next) => {
  try {
    const rooms = await Room.find().sort({ name: 1 });
    res.status(200).json({ rooms });
  } catch (error) {
    next(error);
  }
};

export const getRoomById = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ message: 'Không tìm thấy phòng chiếu' });
    }
    res.status(200).json({ room });
  } catch (error) {
    next(error);
  }
};
