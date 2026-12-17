import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Vui lòng nhập tên phòng'],
      unique: true,
      trim: true
    },
    rows: {
      type: Number,
      required: [true, 'Vui lòng nhập số hàng ghế'],
      min: [1, 'Số hàng phải lớn hơn 0']
    },
    seatsPerRow: {
      type: Number,
      required: [true, 'Vui lòng nhập số ghế mỗi hàng'],
      min: [1, 'Số ghế mỗi hàng phải lớn hơn 0']
    },
    vipRows: {
      type: [String],
      default: []
    }
  },
  { timestamps: true }
);

const Room = mongoose.model('Room', roomSchema);

export default Room;
