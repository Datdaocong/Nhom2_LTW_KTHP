import { formatCurrency, formatTimeDate } from '../utils/format';

const TicketCard = ({ booking, onCancel, cancelling }) => {
  const { movie, showtime, seats = [], totalPrice, status, createdAt } = booking;

  const twoHoursMs = 2 * 60 * 60 * 1000;
  const startTimeMs = showtime?.startTime ? new Date(showtime.startTime).getTime() : 0;
  const canCancel = status === 'confirmed' && startTimeMs - Date.now() >= twoHoursMs;

  return (
    <article className="ticket-card">
      <div className="ticket-header">
        <h3>{movie?.title || 'Phim đã bị xóa'}</h3>
        <span className={`badge ${status === 'confirmed' ? 'badge-success' : 'badge-danger'}`}>
          {status === 'confirmed' ? 'Đã xác nhận' : 'Đã hủy'}
        </span>
      </div>

      <div className="ticket-details">
        <div className="ticket-detail-col">
          <span className="ticket-label">Suất chiếu</span>
          <strong className="ticket-value">{formatTimeDate(showtime?.startTime)}</strong>
        </div>
        <div className="ticket-detail-col">
          <span className="ticket-label">Phòng</span>
          <strong className="ticket-value">{showtime?.room?.name || 'Không rõ'}</strong>
        </div>
        <div className="ticket-detail-col">
          <span className="ticket-label">Ghế</span>
          <strong className="ticket-value">{seats.join(', ')}</strong>
        </div>
        <div className="ticket-detail-col">
          <span className="ticket-label">Tổng tiền</span>
          <strong className="ticket-value">{formatCurrency(totalPrice)}</strong>
        </div>
      </div>

      <div className="ticket-footer">
        <span className="ticket-booked-at">Đặt lúc {formatTimeDate(createdAt)}</span>
        {status === 'confirmed' && (
          canCancel ? (
            <button
              type="button"
              className="btn btn-outline-danger btn-sm"
              disabled={cancelling}
              onClick={() => onCancel(booking)}
            >
              {cancelling ? 'Đang hủy...' : 'Hủy vé'}
            </button>
          ) : (
            <span className="ticket-note">Đã qua thời hạn hủy vé</span>
          )
        )}
      </div>
    </article>
  );
};

export default TicketCard;
