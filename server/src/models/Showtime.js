import mongoose from 'mongoose';

const showtimeSchema = new mongoose.Schema(
  {
    movie: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Movie',
      required: [true, 'Vui lòng chọn phim']
    },
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: [true, 'Vui lòng chọn phòng chiếu']
    },
    startTime: {
      type: Date,
      required: [true, 'Vui lòng chọn giờ bắt đầu']
    },
    endTime: {
      type: Date,
      required: [true, 'Thiếu giờ kết thúc']
    },
    price: {
      type: Number,
      required: [true, 'Vui lòng nhập giá vé thường'],
      min: [1000, 'Giá vé phải từ 1.000đ trở lên']
    },
    vipPrice: {
      type: Number,
      required: [true, 'Vui lòng nhập giá vé VIP'],
      min: [1000, 'Giá vé VIP phải từ 1.000đ trở lên']
    },
    bookedSeats: {
      type: [String],
      default: []
    }
  },
  { timestamps: true }
);

const Showtime = mongoose.model('Showtime', showtimeSchema);

export default Showtime;
