import mongoose from 'mongoose';

const movieSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Vui lòng nhập tên phim'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Vui lòng nhập mô tả phim'],
      trim: true
    },
    genres: {
      type: [String],
      required: [true, 'Vui lòng chọn ít nhất một thể loại'],
      validate: {
        validator: (value) => Array.isArray(value) && value.length > 0,
        message: 'Phim phải có ít nhất 1 thể loại'
      }
    },
    duration: {
      type: Number,
      required: [true, 'Vui lòng nhập thời lượng phim'],
      min: [1, 'Thời lượng phải lớn hơn 0']
    },
    releaseDate: {
      type: Date,
      required: [true, 'Vui lòng nhập ngày khởi chiếu']
    },
    status: {
      type: String,
      enum: ['now_showing', 'coming_soon'],
      default: 'now_showing'
    },
    posterUrl: {
      type: String,
      default: '',
      trim: true
    },
    backdropUrl: {
      type: String,
      default: '',
      trim: true
    },
    trailerUrl: {
      type: String,
      default: '',
      trim: true
    }
  },
  { timestamps: true }
);

const Movie = mongoose.model('Movie', movieSchema);

export default Movie;
