import { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiRequest } from '../api/client';
import AlertMessage from '../components/AlertMessage';
import BookingSummary from '../components/BookingSummary';
import CountdownTimer from '../components/CountdownTimer';
import LoadingSpinner from '../components/LoadingSpinner';
import SeatMap from '../components/SeatMap';
import useFetch from '../hooks/useFetch';
import {
  clearBookingError,
  clearSeats,
  removeSeats,
  setShowtime,
  toggleSeat
} from '../store/bookingSlice';
import { formatTimeDate } from '../utils/format';

const SeatSelectionPage = () => {
  const { showtimeId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { selectedSeats, error: seatLimitError } = useSelector((state) => state.booking);
  const { data, loading, error, refetch } = useFetch(`/showtimes/${showtimeId}`);

  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    dispatch(setShowtime(showtimeId));
    return () => {
      dispatch(clearSeats());
    };
  }, [dispatch, showtimeId]);

  const showtime = data?.showtime;
  const movieId = showtime?.movie?._id;

  const handleExpire = useCallback(() => {
    dispatch(clearSeats());
    if (movieId) {
      navigate(`/movies/${movieId}`, {
        replace: true,
        state: {
          message: 'Đã hết 5 phút giữ ghế. Vui lòng chọn lại suất chiếu.'
        }
      });
    } else {
      navigate('/', {
        replace: true,
        state: {
          message: 'Đã hết 5 phút giữ ghế. Vui lòng chọn lại phim.'
        }
      });
    }
  }, [dispatch, movieId, navigate]);

  const totalPrice = useMemo(() => {
    if (!showtime?.room) return 0;
    const vipRows = showtime.room.vipRows || [];
    return selectedSeats.reduce((sum, seat) => {
      const rowLetter = seat.charAt(0);
      const isVip = vipRows.includes(rowLetter);
      return sum + (isVip ? showtime.vipPrice : showtime.price);
    }, 0);
  }, [selectedSeats, showtime]);

  const handleToggleSeat = (seatLabel) => {
    setSubmitError('');
    dispatch(toggleSeat(seatLabel));
  };

  const handleConfirmBooking = async () => {
    if (selectedSeats.length === 0) return;
    setSubmitting(true);
    setSubmitError('');

    try {
      await apiRequest('/bookings', {
        method: 'POST',
        body: {
          showtimeId,
          seats: selectedSeats
        }
      });

      dispatch(clearSeats());
      navigate('/my-bookings', {
        state: { message: 'Đặt vé thành công' }
      });
    } catch (err) {
      if (err.status === 409 && Array.isArray(err.data?.conflictingSeats)) {
        dispatch(removeSeats(err.data.conflictingSeats));
        refetch();
      }
      setSubmitError(err.message || 'Không thể hoàn tất đặt vé');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container page-section">
        <LoadingSpinner text="Đang tải sơ đồ ghế..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container page-section">
        <AlertMessage type="error" message={error} />
        <Link to="/" className="btn btn-outline">
          Về lịch chiếu
        </Link>
      </div>
    );
  }

  if (!showtime) return null;

  return (
    <div className="container page-section">
      <div className="booking-top-bar">
        <div>
          <Link to={`/movies/${movieId}`} className="accent-link">
            Đổi suất chiếu
          </Link>
          <h1 className="booking-heading">Chọn ghế</h1>
          <p className="booking-subtitle">
            {showtime.movie?.title} · {showtime.room?.name} · {formatTimeDate(showtime.startTime)}
          </p>
        </div>

        <CountdownTimer initialSeconds={300} onExpire={handleExpire} />
      </div>

      <AlertMessage
        type="error"
        message={seatLimitError}
        onClose={() => dispatch(clearBookingError())}
      />
      <AlertMessage
        type="error"
        message={submitError}
        onClose={() => setSubmitError('')}
      />

      <div className="booking-layout">
        <SeatMap
          room={showtime.room}
          bookedSeats={showtime.bookedSeats || []}
          selectedSeats={selectedSeats}
          onToggleSeat={handleToggleSeat}
        />

        <BookingSummary
          showtime={showtime}
          selectedSeats={selectedSeats}
          totalPrice={totalPrice}
          submitting={submitting}
          onConfirm={handleConfirmBooking}
        />
      </div>
    </div>
  );
};

export default SeatSelectionPage;
