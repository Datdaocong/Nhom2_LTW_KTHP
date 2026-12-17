import Movie from '../models/Movie.js';
import Showtime from '../models/Showtime.js';

export const getMovies = async (req, res, next) => {
  try {
    const { search, genre, status, date } = req.query;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, Math.min(50, parseInt(req.query.limit, 10) || 8));

    const filter = {};
    if (search && search.trim()) {
      filter.title = { $regex: search.trim(), $options: 'i' };
    }
    if (genre && genre.trim()) {
      const genreList = genre
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);
      if (genreList.length > 0) {
        filter.genres = { $in: genreList };
      }
    }
    if (status && ['now_showing', 'coming_soon'].includes(status)) {
      filter.status = status;
    }
    if (date && /^\d{4}-\d{2}-\d{2}$/.test(date.trim())) {
      const startOfDay = new Date(`${date.trim()}T00:00:00+07:00`);
      const endOfDay = new Date(`${date.trim()}T23:59:59.999+07:00`);
      const movieIds = await Showtime.distinct('movie', {
        startTime: { $gte: startOfDay, $lte: endOfDay }
      });
      filter._id = { $in: movieIds };
    }

    const total = await Movie.countDocuments(filter);
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const movies = await Movie.find(filter)
      .sort({ releaseDate: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.status(200).json({
      movies,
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

export const getMovieById = async (req, res, next) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) {
      return res.status(404).json({ message: 'Không tìm thấy phim' });
    }
    res.status(200).json({ movie });
  } catch (error) {
    next(error);
  }
};

const normalizeGenres = (genres) => {
  if (Array.isArray(genres)) {
    return genres.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof genres === 'string') {
    return genres
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
};

export const createMovie = async (req, res, next) => {
  try {
    const {
      title,
      description,
      genres,
      duration,
      releaseDate,
      status,
      posterUrl,
      backdropUrl,
      trailerUrl
    } = req.body;

    const parsedGenres = normalizeGenres(genres);
    const parsedDuration = Number(duration);

    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Tên phim không được để trống' });
    }
    if (!description || !description.trim()) {
      return res.status(400).json({ message: 'Mô tả phim không được để trống' });
    }
    if (parsedGenres.length === 0) {
      return res.status(400).json({ message: 'Phim phải có ít nhất một thể loại' });
    }
    if (!Number.isFinite(parsedDuration) || parsedDuration <= 0) {
      return res.status(400).json({ message: 'Thời lượng phim phải lớn hơn 0' });
    }
    if (!releaseDate || Number.isNaN(Date.parse(releaseDate))) {
      return res.status(400).json({ message: 'Ngày khởi chiếu không hợp lệ' });
    }

    const movie = await Movie.create({
      title: title.trim(),
      description: description.trim(),
      genres: parsedGenres,
      duration: parsedDuration,
      releaseDate: new Date(releaseDate),
      status: status === 'coming_soon' ? 'coming_soon' : 'now_showing',
      posterUrl: posterUrl ? posterUrl.trim() : '',
      backdropUrl: backdropUrl ? backdropUrl.trim() : '',
      trailerUrl: trailerUrl ? trailerUrl.trim() : ''
    });

    res.status(201).json({ movie });
  } catch (error) {
    next(error);
  }
};

export const updateMovie = async (req, res, next) => {
  try {
    const {
      title,
      description,
      genres,
      duration,
      releaseDate,
      status,
      posterUrl,
      backdropUrl,
      trailerUrl
    } = req.body;

    const parsedGenres = normalizeGenres(genres);
    const parsedDuration = Number(duration);

    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Tên phim không được để trống' });
    }
    if (!description || !description.trim()) {
      return res.status(400).json({ message: 'Mô tả phim không được để trống' });
    }
    if (parsedGenres.length === 0) {
      return res.status(400).json({ message: 'Phim phải có ít nhất một thể loại' });
    }
    if (!Number.isFinite(parsedDuration) || parsedDuration <= 0) {
      return res.status(400).json({ message: 'Thời lượng phim phải lớn hơn 0' });
    }
    if (!releaseDate || Number.isNaN(Date.parse(releaseDate))) {
      return res.status(400).json({ message: 'Ngày khởi chiếu không hợp lệ' });
    }

    const movie = await Movie.findByIdAndUpdate(
      req.params.id,
      {
        title: title.trim(),
        description: description.trim(),
        genres: parsedGenres,
        duration: parsedDuration,
        releaseDate: new Date(releaseDate),
        status: status === 'coming_soon' ? 'coming_soon' : 'now_showing',
        posterUrl: posterUrl ? posterUrl.trim() : '',
        backdropUrl: backdropUrl ? backdropUrl.trim() : '',
        trailerUrl: trailerUrl ? trailerUrl.trim() : ''
      },
      { new: true, runValidators: true }
    );

    if (!movie) {
      return res.status(404).json({ message: 'Không tìm thấy phim để cập nhật' });
    }

    res.status(200).json({ movie });
  } catch (error) {
    next(error);
  }
};

export const deleteMovie = async (req, res, next) => {
  try {
    const movie = await Movie.findByIdAndDelete(req.params.id);
    if (!movie) {
      return res.status(404).json({ message: 'Không tìm thấy phim để xóa' });
    }
    res.status(200).json({ message: 'Đã xóa phim thành công' });
  } catch (error) {
    next(error);
  }
};
