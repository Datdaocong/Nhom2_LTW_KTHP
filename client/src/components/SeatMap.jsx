import { getRowLabel } from '../utils/format';
import SeatButton from './SeatButton';

const SeatMap = ({ room, bookedSeats = [], selectedSeats = [], onToggleSeat }) => {
  if (!room) return null;

  const { rows, seatsPerRow, vipRows = [] } = room;

  return (
    <section className="seat-map-section">
      <h2 className="seat-map-title">Sơ đồ ghế</h2>

      <div className="cinema-screen-wrap">
        <div className="cinema-screen-arc" />
        <span className="cinema-screen-label">Màn hình</span>
      </div>

      <div className="seat-grid-scroll">
        <div className="seat-grid-wrap">
          {Array.from({ length: rows }, (_, rowIndex) => {
            const rowLetter = getRowLabel(rowIndex);
            const isVipRow = vipRows.includes(rowLetter);

            return (
              <div key={rowLetter} className="seat-row">
                <span className="row-label">{rowLetter}</span>
                <div className="seat-row-buttons">
                  {Array.from({ length: seatsPerRow }, (_, colIndex) => {
                    const seatLabel = `${rowLetter}${colIndex + 1}`;
                    return (
                      <SeatButton
                        key={seatLabel}
                        label={seatLabel}
                        isVip={isVipRow}
                        isBooked={bookedSeats.includes(seatLabel)}
                        isSelected={selectedSeats.includes(seatLabel)}
                        onToggle={onToggleSeat}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="seat-legend">
        <div className="legend-item">
          <span className="legend-box seat-normal" />
          <span>Ghế thường</span>
        </div>
        <div className="legend-item">
          <span className="legend-box seat-vip" />
          <span>Ghế VIP</span>
        </div>
        <div className="legend-item">
          <span className="legend-box seat-booked" />
          <span>Đã đặt</span>
        </div>
        <div className="legend-item">
          <span className="legend-box seat-selected" />
          <span>Đang chọn</span>
        </div>
      </div>
    </section>
  );
};

export default SeatMap;
