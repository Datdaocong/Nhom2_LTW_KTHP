import Booking from '../models/Booking.js';
import Showtime from '../models/Showtime.js';

const buildValidSeatSet = (room) => {
  const validSeats = new Set();
  for (let r = 0; r < room.rows; r += 1) {
    const rowLetter = String.fromCharCode(65 + r);
    for (let c = 1; c <= room.seatsPerRow; c += 1) {
      validSeats.add(`${rowLetter}${c}`);
    }
  }
  return validSeats;
};

export const createBooking = async (req, res, next) => {
  try {
    const { showtimeId, seats } = req.body;

    if (!showtimeId) {
      return res.status(400).json({ message: 'Thiếu thông tin suất chiếu' });
    }
    if (!Array.isArray(seats) || seats.length === 0) {
      return res.status(400).json({ message: 'Vui lòng chọn ít nhất 1 ghế' });
    }

    const uniqueSeats = [...new Set(seats.map((s) => String(s).trim().toUpperCase()).filter(Boolean))];
    if (uniqueSeats.length === 0 || uniqueSeats.length > 8) {
      return res.status(400).json({ message: 'Chỉ được đặt từ 1 đến 8 ghế mỗi lần' });
    }

    const showtime = await Showtime.findById(showtimeId).populate('room');
    if (!showtime) {
      return res.status(404).json({ message: 'Không tìm thấy suất chiếu' });
    }
    if (new Date(showtime.startTime).getTime() <= Date.now()) {
      return res.status(400).json({ message: 'Suất chiếu đã bắt đầu hoặc đã kết thúc' });
    }

    const validSeats = buildValidSeatSet(showtime.room);
    const invalidSeats = uniqueSeats.filter((seat) => !validSeats.has(seat));
    if (invalidSeats.length > 0) {
      return res.status(400).json({
        message: `Ghế không hợp lệ: ${invalidSeats.join(', ')}`
      });
    }

    const updatedShowtime = await Showtime.findOneAndUpdate(
      {
        _id: showtimeId,
        bookedSeats: { $nin: uniqueSeats }
      },
      {
        $push: { bookedSeats: { $each: uniqueSeats } }
      },
      { new: true }
    );

    if (!updatedShowtime) {
      const current = await Showtime.findById(showtimeId);
      const conflictingSeats = current
        ? uniqueSeats.filter((seat) => current.bookedSeats.includes(seat))
        : uniqueSeats;

      return res.status(409).json({
        message: `Ghế đã có người đặt: ${conflictingSeats.join(', ')}`,
        conflictingSeats
      });
    }

    const vipRows = showtime.room.vipRows || [];
    const totalPrice = uniqueSeats.reduce((sum, seat) => {
      const rowLetter = seat.charAt(0);
      const isVip = vipRows.includes(rowLetter);
      return sum + (isVip ? showtime.vipPrice : showtime.price);
    }, 0);

    let booking;
    try {
      booking = await Booking.create({
        user: req.user._id,
        showtime: showtime._id,
        movie: showtime.movie,
        seats: uniqueSeats,
        totalPrice,
        status: 'confirmed'
      });
    } catch (createError) {
      await Showtime.findByIdAndUpdate(showtimeId, {
        $pull: { bookedSeats: { $in: uniqueSeats } }
      });
      throw createError;
    }

    const populatedBooking = await Booking.findById(booking._id)
      .populate('movie', 'title duration posterUrl')
      .populate({
        path: 'showtime',
        select: 'startTime endTime price vipPrice room',
        populate: { path: 'room', select: 'name' }
      });

    res.status(201).json({ booking: populatedBooking });
  } catch (error) {
    next(error);
  }
};

export const getMyBookings = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, Math.min(50, parseInt(req.query.limit, 10) || 6));

    const filter = { user: req.user._id };
    const total = await Booking.countDocuments(filter);
    const totalPages = Math.max(1, Math.ceil(total / limit));

    const bookings = await Booking.find(filter)
      .populate('movie', 'title duration posterUrl')
      .populate({
        path: 'showtime',
        select: 'startTime endTime price vipPrice room',
        populate: { path: 'room', select: 'name' }
      })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.status(200).json({
      bookings,
      pagination: {
        page,
        limit,
        total,
        totalPages
      }
    });
  } catch (error) {
    next(error);
  }
};

export const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Không tìm thấy vé cần hủy' });
    }

    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Bạn không có quyền hủy vé của người khác' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'Vé này đã được hủy trước đó' });
    }

    const showtime = await Showtime.findById(booking.showtime);
    if (!showtime) {
      return res.status(404).json({ message: 'Không tìm thấy suất chiếu tương ứng' });
    }

    const twoHoursMs = 2 * 60 * 60 * 1000;
    const diffMs = new Date(showtime.startTime).getTime() - Date.now();
    if (diffMs < twoHoursMs) {
      return res.status(400).json({
        message: 'Chỉ được hủy vé trước giờ chiếu ít nhất 2 tiếng'
      });
    }

    booking.status = 'cancelled';
    await booking.save();

    await Showtime.findByIdAndUpdate(booking.showtime, {
      $pull: { bookedSeats: { $in: booking.seats } }
    });

    res.status(200).json({
      message: 'Hủy vé thành công',
      booking
    });
  } catch (error) {
    next(error);
  }
};
