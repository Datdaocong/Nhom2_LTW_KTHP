import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  showtimeId: '',
  selectedSeats: [],
  error: ''
};

const bookingSlice = createSlice({
  name: 'booking',
  initialState,
  reducers: {
    setShowtime: (state, action) => {
      if (state.showtimeId !== action.payload) {
        state.showtimeId = action.payload;
        state.selectedSeats = [];
        state.error = '';
      }
    },
    toggleSeat: (state, action) => {
      const seat = action.payload;
      const exists = state.selectedSeats.includes(seat);
      if (exists) {
        state.selectedSeats = state.selectedSeats.filter((item) => item !== seat);
        state.error = '';
        return;
      }
      if (state.selectedSeats.length >= 8) {
        state.error = 'Chỉ được chọn tối đa 8 ghế cho mỗi lần đặt';
        return;
      }
      state.selectedSeats = [...state.selectedSeats, seat];
      state.error = '';
    },
    removeSeats: (state, action) => {
      const seatsToRemove = action.payload || [];
      state.selectedSeats = state.selectedSeats.filter(
        (seat) => !seatsToRemove.includes(seat)
      );
    },
    clearSeats: (state) => {
      state.selectedSeats = [];
      state.error = '';
    },
    clearBookingError: (state) => {
      state.error = '';
    }
  }
});

export const {
  setShowtime,
  toggleSeat,
  removeSeats,
  clearSeats,
  clearBookingError
} = bookingSlice.actions;

export default bookingSlice.reducer;
