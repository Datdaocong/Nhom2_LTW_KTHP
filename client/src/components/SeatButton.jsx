const SeatButton = ({ label, isVip, isBooked, isSelected, onToggle }) => {
  let seatClass = 'seat-btn seat-normal';
  if (isBooked) {
    seatClass = 'seat-btn seat-booked';
  } else if (isSelected) {
    seatClass = 'seat-btn seat-selected';
  } else if (isVip) {
    seatClass = 'seat-btn seat-vip';
  }

  return (
    <button
      type="button"
      className={seatClass}
      disabled={isBooked}
      onClick={() => onToggle(label)}
      title={isBooked ? `${label} (Đã đặt)` : `${label}${isVip ? ' (VIP)' : ' (Thường)'}`}
    >
      {label}
    </button>
  );
};

export default SeatButton;
