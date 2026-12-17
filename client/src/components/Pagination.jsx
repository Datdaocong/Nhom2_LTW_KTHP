const Pagination = ({ page, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <nav className="pagination" aria-label="Phân trang">
      <button
        type="button"
        className="btn btn-outline btn-sm"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Trước
      </button>

      {pages.map((item) => (
        <button
          key={item}
          type="button"
          className={`btn btn-sm ${item === page ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => onPageChange(item)}
        >
          {item}
        </button>
      ))}

      <button
        type="button"
        className="btn btn-outline btn-sm"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Sau
      </button>
    </nav>
  );
};

export default Pagination;
