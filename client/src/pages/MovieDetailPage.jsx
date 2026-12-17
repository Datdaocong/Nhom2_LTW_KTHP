import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import AlertMessage from '../components/AlertMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import useFetch from '../hooks/useFetch';
import {
  formatCurrency,
  formatShortDate,
  formatTime,
  getLocalDateValue,
  getPosterTone,
  getYouTubeEmbedUrl,
  toLocalDateKey
} from '../utils/format';

const MovieDetailPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const [flashMessage, setFlashMessage] = useState(location.state?.message || '');
  const [imgError, setImgError] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');

  useEffect(() => {
    if (location.state?.message) {
      setFlashMessage(location.state.message);
    }
  }, [location.state]);

  const {
    data: movieData,
    loading: movieLoading,
    error: movieError
  } = useFetch(`/movies/${id}`);

  const {
    data: showtimesData,
    loading: showtimesLoading,
    error: showtimesError
  } = useFetch(`/showtimes?movieId=${id}`);

  if (movieLoading) {
    return (
      <div className="container page-section">
        <LoadingSpinner text="Đang tải thông tin phim..." />
      </div>
    );
  }

  if (movieError) {
    return (
      <div className="container page-section">
        <AlertMessage type="error" message={movieError} />
        <Link to="/" className="btn btn-outline">
          Về lịch chiếu
        </Link>
      </div>
    );
  }

  const movie = movieData?.movie;
  if (!movie) return null;

  const embedUrl = getYouTubeEmbedUrl(movie.trailerUrl);
  const showImage = Boolean(movie.posterUrl) && !imgError;
  const toneClass = getPosterTone(movie.title);

  const todayKey = getLocalDateValue(0);
  const tomorrowKey = getLocalDateValue(1);

  const nowMs = Date.now();
  const upcomingShowtimes = (showtimesData?.showtimes || []).filter((item) => {
    const isUpcoming = new Date(item.startTime).getTime() > nowMs;
    if (!isUpcoming) return false;
    if (!selectedDate) return true;
    return toLocalDateKey(item.startTime) === selectedDate;
  });

  return (
    <div className="container page-section">
      <div className="breadcrumb">
        <Link to="/" className="accent-link">
          Lịch chiếu
        </Link>
      </div>

      <AlertMessage
        type="info"
        message={flashMessage}
        onClose={() => setFlashMessage('')}
      />

      <article className="movie-detail-hero">
        <div className="movie-detail-poster">
          {showImage ? (
            <img
              src={movie.posterUrl}
              alt={movie.title}
              className="movie-poster"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className={`movie-poster-fallback ${toneClass}`}>
              <span className="poster-fallback-genres">{movie.genres?.slice(0, 2).join(' · ')}</span>
              <strong className="poster-fallback-title">{movie.title}</strong>
              <span className="poster-fallback-duration">{movie.duration} phút</span>
            </div>
          )}
        </div>

        <div className="movie-detail-info">
          <span
            className={`badge ${
              movie.status === 'now_showing' ? 'badge-success' : 'badge-muted'
            }`}
          >
            {movie.status === 'now_showing' ? 'Đang chiếu' : 'Sắp chiếu'}
          </span>

          <h1 className="detail-title">{movie.title}</h1>

          <p className="detail-meta">
            {movie.genres?.join(' · ')} / {movie.duration} phút
          </p>
          <p className="detail-release">Khởi chiếu {formatShortDate(movie.releaseDate)}</p>

          <p className="detail-description">{movie.description}</p>
        </div>
      </article>

      <section className="detail-section">
        <div className="showtimes-header">
          <h2>Suất chiếu</h2>

          <div className="showtimes-filters">
            <div className="segmented-control">
              <button
                type="button"
                className={`segmented-btn ${selectedDate === '' ? 'active' : ''}`}
                onClick={() => setSelectedDate('')}
              >
                Tất cả
              </button>
              <button
                type="button"
                className={`segmented-btn ${selectedDate === todayKey ? 'active' : ''}`}
                onClick={() => setSelectedDate(todayKey)}
              >
                Hôm nay
              </button>
              <button
                type="button"
                className={`segmented-btn ${selectedDate === tomorrowKey ? 'active' : ''}`}
                onClick={() => setSelectedDate(tomorrowKey)}
              >
                Ngày mai
              </button>
            </div>

            <div className="inline-date-field">
              <label htmlFor="detail-showtime-date" className="form-label">
                Ngày chiếu
              </label>
              <input
                id="detail-showtime-date"
                type="date"
                className="form-input"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
            </div>
          </div>
        </div>

        {showtimesLoading && <LoadingSpinner text="Đang tải suất chiếu..." />}
        {showtimesError && <AlertMessage type="error" message={showtimesError} />}

        {!showtimesLoading && !showtimesError && upcomingShowtimes.length === 0 && (
          <div className="empty-state">
            <p>Không có suất chiếu nào phù hợp.</p>
          </div>
        )}

        {!showtimesLoading && !showtimesError && upcomingShowtimes.length > 0 && (
          <div className="showtime-grid">
            {upcomingShowtimes.map((item) => (
              <Link key={item._id} to={`/booking/${item._id}`} className="showtime-card">
                <strong className="showtime-time">{formatTime(item.startTime)}</strong>
                <span className="showtime-room">
                  {item.room?.name} · {formatShortDate(item.startTime)}
                </span>
                <span className="showtime-price">Từ {formatCurrency(item.price)}</span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {embedUrl && (
        <section className="detail-section detail-section-last">
          <div className="trailer-header">
            <h2>Trailer</h2>
            {movie.trailerUrl && (
              <a
                href={movie.trailerUrl}
                target="_blank"
                rel="noreferrer"
                className="accent-link"
              >
                Xem trên YouTube
              </a>
            )}
          </div>
          <div className="trailer-wrapper">
            <iframe
              src={embedUrl}
              title={`Trailer ${movie.title}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </section>
      )}
    </div>
  );
};

export default MovieDetailPage;
