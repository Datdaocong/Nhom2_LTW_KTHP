import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { apiRequest } from '../api/client';
import AlertMessage from '../components/AlertMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import Pagination from '../components/Pagination';
import TicketCard from '../components/TicketCard';
import useFetch from '../hooks/useFetch';

const MyBookingsPage = () => {
  const location = useLocation();
  const [page, setPage] = useState(1);
  const [successMessage, setSuccessMessage] = useState(location.state?.message || '');
  const [actionError, setActionError] = useState('');
  const [cancellingId, setCancellingId] = useState('');
  const [cancelTarget, setCancelTarget] = useState(null);

  useEffect(() => {
    if (location.state?.message) {
      setSuccessMessage(location.state.message);
    }
  }, [location.state]);

  const { data, loading, error, refetch } = useFetch(`/bookings/my?page=${page}&limit=6`);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    const bookingId = cancelTarget._id;

    setCancellingId(bookingId);
    setActionError('');
    setSuccessMessage('');

    try {
      const result = await apiRequest(`/bookings/${bookingId}/cancel`, {
        method: 'PATCH'
      });
      setSuccessMessage(result.message || 'Hủy vé thành công');
      setCancelTarget(null);
      refetch();
    } catch (err) {
      setActionError(err.message || 'Không thể hủy vé');
      setCancelTarget(null);
    } finally {
      setCancellingId('');
    }
  };

  const bookings = data?.bookings || [];
  const pagination = data?.pagination || { page: 1, totalPages: 1 };

  return (
    <div className="container page-section">
      <div className="section-header-row">
        <h1>Vé của tôi</h1>
        <Link to="/" className="btn btn-outline btn-sm">
          Xem lịch chiếu
        </Link>
      </div>

      <AlertMessage
        type="success"
        message={successMessage}
        onClose={() => setSuccessMessage('')}
      />
      <AlertMessage
        type="error"
        message={actionError}
        onClose={() => setActionError('')}
      />

      {loading && <LoadingSpinner text="Đang tải lịch sử đặt vé..." />}
      {error && <AlertMessage type="error" message={error} />}

      {!loading && !error && bookings.length === 0 && (
        <div className="empty-state">
          <p>Bạn chưa đặt vé nào.</p>
          <Link to="/" className="btn btn-primary btn-sm">
            Xem lịch chiếu
          </Link>
        </div>
      )}

      {!loading && !error && bookings.length > 0 && (
        <>
          <div className="ticket-list">
            {bookings.map((booking) => (
              <TicketCard
                key={booking._id}
                booking={booking}
                onCancel={(item) => setCancelTarget(item)}
                cancelling={cancellingId === booking._id}
              />
            ))}
          </div>

          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={setPage}
          />
        </>
      )}

      <Modal
        isOpen={Boolean(cancelTarget)}
        title="Hủy vé"
        onClose={() => setCancelTarget(null)}
        footer={
          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setCancelTarget(null)}
              disabled={Boolean(cancellingId)}
            >
              Quay lại
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={handleConfirmCancel}
              disabled={Boolean(cancellingId)}
            >
              {cancellingId ? 'Đang hủy...' : 'Xác nhận hủy'}
            </button>
          </div>
        }
      >
        <p>
          Hủy vé phim <strong>{cancelTarget?.movie?.title}</strong> cho ghế{' '}
          <strong>{cancelTarget?.seats?.join(', ')}</strong>?
        </p>
      </Modal>
    </div>
  );
};

export default MyBookingsPage;
