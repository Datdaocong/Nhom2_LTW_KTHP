import { useState } from 'react';
import { apiRequest } from '../api/client';
import AlertMessage from '../components/AlertMessage';
import FormField from '../components/FormField';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import useFetch from '../hooks/useFetch';
import { formatCurrency, formatTimeDate } from '../utils/format';

const EMPTY_FORM = {
  movie: '',
  room: '',
  startTime: '',
  price: '75000',
  vipPrice: '95000'
};

function getShowtimeFieldErrors({ movie, room, startTime, price, vipPrice }) {
  const errors = {};

  if (!movie) errors.movie = 'Vui lòng chọn phim';
  if (!room) errors.room = 'Vui lòng chọn phòng chiếu';
  if (!startTime) errors.startTime = 'Vui lòng chọn giờ bắt đầu';
  if (Number(price) < 1000) errors.price = 'Giá vé thường tối thiểu 1.000 đ';
  if (Number(vipPrice) < 1000) errors.vipPrice = 'Giá vé VIP tối thiểu 1.000 đ';

  return errors;
}

const AdminShowtimesPage = () => {
  const { data: showtimesData, loading, error, refetch } = useFetch('/showtimes');
  const { data: moviesData } = useFetch('/movies?limit=50');
  const { data: roomsData } = useFetch('/rooms');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [actionError, setActionError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const updateField = ({ target: { name, value } }) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFormErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const resetCreateForm = () => {
    setFormData(EMPTY_FORM);
    setFormErrors({});
    setFormError('');
  };

  const openCreateModal = () => {
    resetCreateForm();
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    setIsFormOpen(false);
    resetCreateForm();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = getShowtimeFieldErrors(formData);
    if (Object.keys(nextErrors).length > 0) {
      setFormErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    setFormError('');
    setActionError('');
    setSuccessMsg('');

    try {
      await apiRequest('/showtimes', {
        method: 'POST',
        body: {
          movie: formData.movie,
          room: formData.room,
          startTime: new Date(`${formData.startTime}+07:00`).toISOString(),
          price: Number(formData.price),
          vipPrice: Number(formData.vipPrice)
        }
      });
      setSuccessMsg('Tạo suất chiếu thành công');
      closeFormModal();
      refetch();
    } catch (err) {
      setFormError(err.message || 'Không thể tạo suất chiếu');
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
      await apiRequest(`/showtimes/${deleteTarget._id}`, { method: 'DELETE' });
      setSuccessMsg('Đã xóa suất chiếu');
      setDeleteTarget(null);
      refetch();
    } catch (err) {
      setActionError(err.message || 'Không thể xóa suất chiếu');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const showtimes = showtimesData?.showtimes || [];
  const movies = moviesData?.movies || [];
  const rooms = roomsData?.rooms || [];

  return (
    <section className="admin-section">
      <div className="section-header-row">
        <h1>Quản lý suất chiếu</h1>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          Thêm suất chiếu
        </button>
      </div>

      <AlertMessage type="success" message={successMsg} onClose={() => setSuccessMsg('')} />
      <AlertMessage type="error" message={actionError} onClose={() => setActionError('')} />

      {loading && <LoadingSpinner text="Đang tải danh sách suất chiếu..." />}
      {error && <AlertMessage type="error" message={error} />}

      {!loading && !error && (
        <div className="table-card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Phim</th>
                  <th>Phòng</th>
                  <th>Bắt đầu</th>
                  <th>Kết thúc</th>
                  <th>Giá thường / VIP</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {showtimes.map((item) => (
                  <tr key={item._id}>
                    <td className="cell-strong">{item.movie?.title || 'Không rõ'}</td>
                    <td>{item.room?.name || 'Không rõ'}</td>
                    <td>{formatTimeDate(item.startTime)}</td>
                    <td>{formatTimeDate(item.endTime)}</td>
                    <td>
                      {formatCurrency(item.price)} / {formatCurrency(item.vipPrice)}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => setDeleteTarget(item)}
                      >
                        Xóa
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal isOpen={isFormOpen} title="Thêm suất chiếu" onClose={closeFormModal}>
        <AlertMessage type="error" message={formError} onClose={() => setFormError('')} />
        <form onSubmit={handleSubmit} className="modal-form-grid" noValidate>
          <FormField id="st-movie" label="Phim" error={formErrors.movie}>
            <select
              id="st-movie"
              name="movie"
              className="form-select"
              value={formData.movie}
              onChange={updateField}
            >
              <option value="">Chọn phim</option>
              {movies.map((movie) => (
                <option key={movie._id} value={movie._id}>
                  {movie.title} ({movie.duration} phút)
                </option>
              ))}
            </select>
          </FormField>

          <FormField id="st-room" label="Phòng" error={formErrors.room}>
            <select
              id="st-room"
              name="room"
              className="form-select"
              value={formData.room}
              onChange={updateField}
            >
              <option value="">Chọn phòng</option>
              {rooms.map((room) => (
                <option key={room._id} value={room._id}>
                  {room.name} ({room.rows * room.seatsPerRow} ghế)
                </option>
              ))}
            </select>
          </FormField>

          <div className="form-span-full">
            <FormField id="st-start" label="Bắt đầu (giờ Việt Nam)" error={formErrors.startTime}>
              <input
                id="st-start"
                name="startTime"
                type="datetime-local"
                className="form-input"
                value={formData.startTime}
                onChange={updateField}
              />
            </FormField>
          </div>

          <FormField id="st-price" label="Giá ghế thường (đồng)" error={formErrors.price}>
            <input
              id="st-price"
              name="price"
              type="number"
              min="1000"
              step="1000"
              className="form-input"
              value={formData.price}
              onChange={updateField}
            />
          </FormField>

          <FormField id="st-vip-price" label="Giá ghế VIP (đồng)" error={formErrors.vipPrice}>
            <input
              id="st-vip-price"
              name="vipPrice"
              type="number"
              min="1000"
              step="1000"
              className="form-input"
              value={formData.vipPrice}
              onChange={updateField}
            />
          </FormField>

          <div className="form-span-full modal-submit-row">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Đang lưu...' : 'Lưu'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(deleteTarget)}
        title="Xóa suất chiếu"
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
          Xóa suất chiếu phim <strong>{deleteTarget?.movie?.title}</strong> lúc{' '}
          <strong>{formatTimeDate(deleteTarget?.startTime)}</strong>?
        </p>
      </Modal>
    </section>
  );
};

export default AdminShowtimesPage;
