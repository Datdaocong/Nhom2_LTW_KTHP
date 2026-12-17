const GENRE_OPTIONS = [
  'Hành động',
  'Phiêu lưu',
  'Khoa học viễn tưởng',
  'Tình cảm',
  'Tâm lý',
  'Gia đình',
  'Hoạt hình',
  'Hài',
  'Kinh dị',
  'Bí ẩn'
];

const MovieFilter = ({
  search,
  onSearchChange,
  genre,
  onGenreChange,
  date,
  onDateChange,
  searchInputRef
}) => {
  return (
    <section className="filter-bar" aria-label="Bộ lọc phim">
      <div className="filter-group filter-search">
        <label htmlFor="movie-search" className="form-label">
          Tìm phim
        </label>
        <input
          ref={searchInputRef}
          id="movie-search"
          type="text"
          className="form-input"
          placeholder="Nhập tên phim"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <div className="filter-group">
        <label htmlFor="movie-genre" className="form-label">
          Thể loại
        </label>
        <select
          id="movie-genre"
          className="form-select"
          value={genre}
          onChange={(e) => onGenreChange(e.target.value)}
        >
          <option value="">Tất cả thể loại</option>
          {GENRE_OPTIONS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label htmlFor="movie-date" className="form-label">
          Ngày chiếu
        </label>
        <input
          id="movie-date"
          type="date"
          className="form-input"
          value={date}
          onChange={(e) => onDateChange(e.target.value)}
        />
      </div>
    </section>
  );
};

export default MovieFilter;
