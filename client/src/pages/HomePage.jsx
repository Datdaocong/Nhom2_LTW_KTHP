import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import AlertMessage from '../components/AlertMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import MovieCard from '../components/MovieCard';
import MovieFilter from '../components/MovieFilter';
import Pagination from '../components/Pagination';
import useDebounce from '../hooks/useDebounce';
import useFetch from '../hooks/useFetch';

const HomePage = () => {
  const location = useLocation();
  const [flashMessage, setFlashMessage] = useState(location.state?.message || '');
  const [status, setStatus] = useState('now_showing');
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('');
  const [date, setDate] = useState('');
  const [page, setPage] = useState(1);

  const searchInputRef = useRef(null);
  const debouncedSearch = useDebounce(search, 400);

  useEffect(() => {
    if (location.state?.message) {
      setFlashMessage(location.state.message);
    }
  }, [location.state]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status, genre, date]);

  const { data: featuredData } = useFetch('/movies?status=now_showing&limit=1');
  const featuredMovie = featuredData?.movies?.[0] || null;
  const featuredMedia = featuredMovie?.backdropUrl || featuredMovie?.posterUrl || '';

  const queryParams = new URLSearchParams();
  queryParams.set('page', String(page));
  queryParams.set('limit', '6');
  queryParams.set('status', status);
  if (debouncedSearch.trim()) {
    queryParams.set('search', debouncedSearch.trim());
  }
  if (genre) {
    queryParams.set('genre', genre);
  }
  if (date) {
    queryParams.set('date', date);
  }

  const { data, loading, error } = useFetch(`/movies?${queryParams.toString()}`);

  const handleReset = () => {
    setSearch('');
    setGenre('');
    setDate('');
    setPage(1);
    searchInputRef.current?.focus();
  };

  const movies = data?.movies || [];
  const pagination = data?.pagination || { page: 1, totalPages: 1 };

  return (
    <div className="home-page">
      {featuredMovie && (
        <section className="hero-banner">
          {featuredMedia && (
            <div
              className="hero-backdrop"
              style={{ backgroundImage: `url("${featuredMedia}")` }}
            />
          )}
          <div className="hero-overlay" />
          <div className="container hero-content">
            <div className="hero-text-box">
              <h1 className="hero-title">{featuredMovie.title}</h1>
              <p className="hero-meta">
                {featuredMovie.genres?.join(' · ')} / {featuredMovie.duration} phút
              </p>
              <p className="hero-description">{featuredMovie.description}</p>
              <Link to={`/movies/${featuredMovie._id}`} className="btn btn-gold">
                Xem suất chiếu
              </Link>
            </div>
          </div>
        </section>
      )}

      <div className="container home-catalog">
        <AlertMessage
          type="info"
          message={flashMessage}
          onClose={() => setFlashMessage('')}
        />

        <div className="catalog-header">
          <h2>Phim tại rạp</h2>
          <div className="segmented-control" role="tablist" aria-label="Trạng thái phim">
            <button
              type="button"
              role="tab"
              aria-selected={status === 'now_showing'}
              className={`segmented-btn ${status === 'now_showing' ? 'active' : ''}`}
              onClick={() => setStatus('now_showing')}
            >
              Đang chiếu
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={status === 'coming_soon'}
              className={`segmented-btn ${status === 'coming_soon' ? 'active' : ''}`}
              onClick={() => setStatus('coming_soon')}
            >
              Sắp chiếu
            </button>
          </div>
        </div>

        <MovieFilter
          search={search}
          onSearchChange={setSearch}
          genre={genre}
          onGenreChange={setGenre}
          date={date}
          onDateChange={setDate}
          searchInputRef={searchInputRef}
        />

        {loading && <LoadingSpinner text="Đang tải danh sách phim..." />}
        {error && <AlertMessage type="error" message={error} />}

        {!loading && !error && movies.length === 0 && (
          <div className="empty-state">
            <p>Không tìm thấy phim phù hợp với bộ lọc hiện tại.</p>
            {(search || genre || date) && (
              <button type="button" className="btn btn-outline btn-sm" onClick={handleReset}>
                Xóa bộ lọc
              </button>
            )}
          </div>
        )}

        {!loading && !error && movies.length > 0 && (
          <>
            <div className="movie-grid">
              {movies.map((movie) => (
                <MovieCard key={movie._id} movie={movie} />
              ))}
            </div>

            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              onPageChange={setPage}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default HomePage;
