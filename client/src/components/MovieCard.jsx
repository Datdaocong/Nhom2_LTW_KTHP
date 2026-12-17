import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatShortDate, getPosterTone } from '../utils/format';

const MovieCard = ({ movie }) => {
  const { _id, title, genres = [], duration, releaseDate, status, posterUrl } = movie;
  const [imgError, setImgError] = useState(false);

  const showImage = Boolean(posterUrl) && !imgError;
  const toneClass = getPosterTone(title);

  return (
    <article className="movie-card">
      <Link to={`/movies/${_id}`} className="movie-poster-wrap">
        {showImage ? (
          <img
            src={posterUrl}
            alt={title}
            className="movie-poster"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className={`movie-poster-fallback ${toneClass}`}>
            <span className="poster-fallback-genres">{genres.slice(0, 2).join(' · ')}</span>
            <strong className="poster-fallback-title">{title}</strong>
            <span className="poster-fallback-duration">{duration} phút</span>
          </div>
        )}
      </Link>

      <div className="movie-card-body">
        <h3 className="movie-card-title">
          <Link to={`/movies/${_id}`}>{title}</Link>
        </h3>
        <p className="movie-card-meta">
          {genres.join(' · ')} / {duration} phút
        </p>
        <Link to={`/movies/${_id}`} className="movie-card-link">
          {status === 'now_showing' ? 'Xem suất chiếu' : 'Xem chi tiết'}
        </Link>
        {status === 'coming_soon' && (
          <p className="movie-card-release">Chiếu từ {formatShortDate(releaseDate)}</p>
        )}
      </div>
    </article>
  );
};

export default MovieCard;
