import Movie from '../models/Movie.js';
import Room from '../models/Room.js';
import Showtime from '../models/Showtime.js';

export const getShowtimes = async (req, res, next) => {
  try {
    const { movieId, from, to } = req.query;
    const filter = {};

    if (movieId) {
      filter.movie = movieId;
    }
    if (from || to) {
      filter.startTime = {};
      if (from && !Number.isNaN(Date.parse(from))) {
        filter.startTime.$gte = new Date(from);
      }
      if (to && !Number.isNaN(Date.parse(to))) {
        filter.startTime.$lte = new Date(to);
      }
      if (Object.keys(filter.startTime).length === 0) {
        delete filter.startTime;
      }
    }

    const showtimes = await Showtime.find(filter)
      .populate('movie', 'title duration status posterUrl')
      .populate('room', 'name rows seatsPerRow vipRows')
      .sort({ startTime: 1 });

    res.status(200).json({ showtimes });
  } catch (error) {
    next(error);
  }
};

export const getShowtimeById = async (req, res, next) => {
  try {
    const showtime = await Showtime.findById(req.params.id)
      .populate('movie')
      .populate('room');

    if (!showtime) {
      return res.status(404).json({ message: 'Không tìm thấy suất chiếu' });
    }

    res.status(200).json({ showtime });
  } catch (error) {
    next(error);
  }
};

export const createShowtime = async (req, res, next) => {
  try {
    const { movie: movieId, room: roomId, startTime, price, vipPrice } = req.body;

    if (!movieId || !roomId || !startTime) {
      return res.status(400).json({ message: 'Vui lòng chọn phim, phòng chiếu và giờ bắt đầu' });
    }

    const start = new Date(startTime);
    if (Number.isNaN(start.getTime())) {
      return res.status(400).json({ message: 'Thời gian bắt đầu không hợp lệ' });
    }

    const normalPrice = Number(price);
    const vipSeatPrice = Number(vipPrice);
    if (!Number.isFinite(normalPrice) || normalPrice <= 0 || !Number.isFinite(vipSeatPrice) || vipSeatPrice <= 0) {
      return res.status(400).json({ message: 'Giá vé thường và giá vé VIP phải lớn hơn 0' });
    }

    const [movie, room] = await Promise.all([
      Movie.findById(movieId),
      Room.findById(roomId)
    ]);

    if (!movie) {
      return res.status(404).json({ message: 'Không tìm thấy phim đã chọn' });
    }
    if (!room) {
      return res.status(404).json({ message: 'Không tìm thấy phòng chiếu đã chọn' });
    }

    const endTime = new Date(start.getTime() + movie.duration * 60000);

    const overlapping = await Showtime.findOne({
      room: roomId,
      startTime: { $lt: endTime },
      endTime: { $gt: start }
    });

    if (overlapping) {
      return res.status(409).json({
        message: 'Phòng này đã có suất chiếu trùng giờ'
      });
    }

    const created = await Showtime.create({
      movie: movieId,
      room: roomId,
      startTime: start,
      endTime,
      price: normalPrice,
      vipPrice: vipSeatPrice,
      bookedSeats: []
    });

    const showtime = await Showtime.findById(created._id)
      .populate('movie', 'title duration status')
      .populate('room', 'name rows seatsPerRow vipRows');

    res.status(201).json({ showtime });
  } catch (error) {
    next(error);
  }
};

export const deleteShowtime = async (req, res, next) => {
  try {
    const showtime = await Showtime.findByIdAndDelete(req.params.id);
    if (!showtime) {
      return res.status(404).json({ message: 'Không tìm thấy suất chiếu để xóa' });
    }
    res.status(200).json({ message: 'Đã xóa suất chiếu thành công' });
  } catch (error) {
    next(error);
  }
};
