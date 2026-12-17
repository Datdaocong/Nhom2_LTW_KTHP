import { formatCurrency } from '../utils/format';

const BookingSummary = ({
  showtime,
  selectedSeats = [],
  totalPrice,
  submitting,
  onConfirm
}) => {
  return (
    <aside className="booking-summary">
      <h2>Đơn đặt vé</h2>

      <div className="summary-list">
        <div className="summary-row">
          <span>Ghế thường</span>
          <strong>{formatCurrency(showtime?.price)}</strong>
        </div>
        <div className="summary-row">
          <span>Ghế VIP</span>
          <strong>{formatCurrency(showtime?.vipPrice)}</strong>
        </div>
        <div className="summary-row">
          <span>Ghế đã chọn ({selectedSeats.length}/8)</span>
          <strong>
            {selectedSeats.length > 0 ? selectedSeats.join(', ') : 'Chưa chọn'}
          </strong>
        </div>
      </div>

      <div className="summary-total">
        <span>Tổng cộng</span>
        <strong className="summary-total-price">{formatCurrency(totalPrice)}</strong>
      </div>

      <button
        type="button"
        className="btn btn-primary btn-block"
        disabled={selectedSeats.length === 0 || submitting}
        onClick={onConfirm}
      >
        {submitting ? 'Đang xử lý đặt vé...' : 'Xác nhận đặt vé'}
      </button>
    </aside>
  );
};

export default BookingSummary;
