import { useState } from 'react';
import { apiRequest } from '../api/client';
import AlertMessage from '../components/AlertMessage';
import FormField from '../components/FormField';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import useFetch from '../hooks/useFetch';
import { formatShortDate } from '../utils/format';

const EMPTY_FORM = {
  title: '',
  description: '',
  genres: '',
  duration: '',
  releaseDate: '',
  status: 'now_showing',
  posterUrl: '',
  backdropUrl: '',
  trailerUrl: ''
};

const AdminMoviesPage = () => {
  const { data, loading, error, refetch } = useFetch('/movies?limit=50');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState('');
  const [formErrors, setFormErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [actionError, setActionError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const validate = () => {
    const nextErrors = {};
    if (!formData.title.trim()) nextErrors.title = 'Vui lòng nhập tên phim';
    if (!formData.description.trim()) nextErrors.description = 'Vui lòng nhập mô tả';
    if (!formData.genres.trim()) nextErrors.genres = 'Vui lòng nhập ít nhất 1 thể loại';
    const durationNum = Number(formData.duration);
    if (!Number.isFinite(durationNum) || durationNum <= 0) {
      nextErrors.duration = 'Thời lượng phải lớn hơn 0';
    }
    if (!formData.releaseDate) {
      nextErrors.releaseDate = 'Vui lòng chọn ngày khởi chiếu';
    }
    return nextErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFormErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const openCreateModal = () => {
    setEditingId('');
    setFormData(EMPTY_FORM);
    setFormErrors({});
    setFormError('');
    setIsFormOpen(true);
  };

  const openEditModal = (movie) => {
    setEditingId(movie._id);
    setFormData({
      title: movie.title || '',
      description: movie.description || '',
      genres: Array.isArray(movie.genres) ? movie.genres.join(', ') : '',
      duration: String(movie.duration || ''),
      releaseDate: movie.releaseDate ? movie.releaseDate.slice(0, 10) : '',
      status: movie.status || 'now_showing',
      posterUrl: movie.posterUrl || '',
      backdropUrl: movie.backdropUrl || '',
      trailerUrl: movie.trailerUrl || ''
    });
    setFormErrors({});
    setFormError('');
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    setIsFormOpen(false);
    setEditingId('');
    setFormData(EMPTY_FORM);
    setFormErrors({});
    setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setFormErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    setFormError('');
    setActionError('');
    setSuccessMsg('');

    const payload = {
      ...formData,
      duration: Number(formData.duration)
    };

    try {
      if (editingId) {
        await apiRequest(`/movies/${editingId}`, {
          method: 'PUT',
          body: payload
        });
        setSuccessMsg('Cập nhật phim thành công');
      } else {
        await apiRequest('/movies', {
          method: 'POST',
          body: payload
        });
        setSuccessMsg('Thêm phim mới thành công');
      }
      closeFormModal();
      refetch();
    } catch (err) {
      setFormError(err.message || 'Không thể lưu thông tin phim');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setActionError('');
    setSuccessMsg('');

    try {
      await apiRequest(`/movies/${deleteTarget._id}`, { method: 'DELETE' });
      setSuccessMsg('Đã xóa phim thành công');
      setDeleteTarget(null);
      refetch();
    } catch (err) {
      setActionError(err.message || 'Không thể xóa phim');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const movies = data?.movies || [];

  return (
    <section className="admin-section">
      <div className="section-header-row">
        <h1>Quản lý phim</h1>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          Thêm phim
        </button>
      </div>

      <AlertMessage type="success" message={successMsg} onClose={() => setSuccessMsg('')} />
      <AlertMessage type="error" message={actionError} onClose={() => setActionError('')} />

      {loading && <LoadingSpinner text="Đang tải danh sách phim..." />}
      {error && <AlertMessage type="error" message={error} />}

      {!loading && !error && (
        <div className="table-card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tên phim</th>
                  <th>Thể loại</th>
                  <th>Thời lượng</th>
                  <th>Khởi chiếu</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {movies.map((movie) => (
                  <tr key={movie._id}>
                    <td className="cell-strong">{movie.title}</td>
                    <td>{movie.genres?.join(', ')}</td>
                    <td>{movie.duration} phút</td>
                    <td>{formatShortDate(movie.releaseDate)}</td>
                    <td>
                      <span
                        className={`badge ${
                          movie.status === 'now_showing' ? 'badge-success' : 'badge-muted'
                        }`}
                      >
                        {movie.status === 'now_showing' ? 'Đang chiếu' : 'Sắp chiếu'}
                      </span>
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => openEditModal(movie)}
                        >
                          Sửa
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => setDeleteTarget(movie)}
                        >
                          Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        isOpen={isFormOpen}
        title={editingId ? 'Cập nhật phim' : 'Thêm phim'}
        onClose={closeFormModal}
      >
        <AlertMessage type="error" message={formError} onClose={() => setFormError('')} />
        <form onSubmit={handleSubmit} className="modal-form-grid" noValidate>
          <div className="form-span-full">
            <FormField id="movie-title" label="Tên phim" error={formErrors.title}>
              <input
                id="movie-title"
                name="title"
                type="text"
                className="form-input"
                value={formData.title}
                onChange={handleChange}
              />
            </FormField>
          </div>

          <div className="form-span-full">
            <FormField id="movie-desc" label="Mô tả" error={formErrors.description}>
              <textarea
                id="movie-desc"
                name="description"
                rows="3"
                className="form-textarea"
                value={formData.description}
                onChange={handleChange}
              />
            </FormField>
          </div>

          <FormField
            id="movie-genres"
            label="Thể loại"
            hint="Phân cách thể loại bằng dấu phẩy"
            error={formErrors.genres}
          >
            <input
              id="movie-genres"
              name="genres"
              type="text"
              className="form-input"
              value={formData.genres}
              onChange={handleChange}
            />
          </FormField>

          <FormField id="movie-duration" label="Thời lượng (phút)" error={formErrors.duration}>
            <input
              id="movie-duration"
              name="duration"
              type="number"
              min="1"
              className="form-input"
              value={formData.duration}
              onChange={handleChange}
            />
          </FormField>

          <FormField id="movie-release" label="Ngày khởi chiếu" error={formErrors.releaseDate}>
            <input
              id="movie-release"
              name="releaseDate"
              type="date"
              className="form-input"
              value={formData.releaseDate}
              onChange={handleChange}
            />
          </FormField>

          <FormField id="movie-status" label="Trạng thái">
            <select
              id="movie-status"
              name="status"
              className="form-select"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="now_showing">Đang chiếu</option>
              <option value="coming_soon">Sắp chiếu</option>
            </select>
          </FormField>

          <div className="form-span-full">
            <FormField id="movie-poster" label="Liên kết poster">
              <input
                id="movie-poster"
                name="posterUrl"
                type="text"
                className="form-input"
                value={formData.posterUrl}
                onChange={handleChange}
              />
            </FormField>
          </div>

          <div className="form-span-full">
            <FormField id="movie-backdrop" label="Liên kết ảnh bìa">
              <input
                id="movie-backdrop"
                name="backdropUrl"
                type="text"
                className="form-input"
                value={formData.backdropUrl}
                onChange={handleChange}
              />
            </FormField>
          </div>

          <div className="form-span-full">
            <FormField
              id="movie-trailer"
              label="Liên kết trailer YouTube"
              hint="Hỗ trợ link YouTube hoặc dạng embed"
            >
              <input
                id="movie-trailer"
                name="trailerUrl"
                type="url"
                className="form-input"
                value={formData.trailerUrl}
                onChange={handleChange}
              />
            </FormField>
          </div>

          <div className="form-span-full modal-submit-row">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Đang lưu...' : 'Lưu'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(deleteTarget)}
        title="Xóa phim"
        onClose={() => setDeleteTarget(null)}
        footer={
          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
            >
              Quay lại
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={handleConfirmDelete}
              disabled={deleting}
            >
              {deleting ? 'Đang xóa...' : 'Xác nhận xóa'}
            </button>
          </div>
        }
      >
        <p>
          Bạn có chắc chắn muốn xóa phim <strong>{deleteTarget?.title}</strong>?
        </p>
      </Modal>
    </section>
  );
};

export default AdminMoviesPage;
