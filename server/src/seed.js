import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import Booking from './models/Booking.js';
import Movie from './models/Movie.js';
import Room from './models/Room.js';
import Showtime from './models/Showtime.js';
import User from './models/User.js';

dotenv.config();

const addMinutes = (date, minutes) => new Date(date.getTime() + minutes * 60000);

const seedData = async () => {
  await connectDB();

  await Promise.all([
    Booking.deleteMany({}),
    Showtime.deleteMany({}),
    Room.deleteMany({}),
    Movie.deleteMany({}),
    User.deleteMany({})
  ]);

  const [adminPassword, userPassword] = await Promise.all([
    bcrypt.hash('admin123', 10),
    bcrypt.hash('user123', 10)
  ]);

  const [adminUser, normalUser] = await User.insertMany([
    {
      name: 'Quản trị viên',
      email: 'admin@cinema.local',
      password: adminPassword,
      role: 'admin'
    },
    {
      name: 'Nguyễn Văn An',
      email: 'user@cinema.local',
      password: userPassword,
      role: 'user'
    }
  ]);

  const rooms = await Room.insertMany([
    {
      name: 'Phòng 1',
      rows: 6,
      seatsPerRow: 8,
      vipRows: ['D', 'E']
    },
    {
      name: 'Phòng 2',
      rows: 5,
      seatsPerRow: 8,
      vipRows: ['C', 'D']
    },
    {
      name: 'Phòng 3',
      rows: 7,
      seatsPerRow: 10,
      vipRows: ['E', 'F']
    }
  ]);

  const movies = await Movie.insertMany([
    {
      title: 'Dune: Hành Tinh Cát - Phần 2',
      description: 'Paul Atreides hợp nhất với Chani và người Fremen để trả thù những kẻ đã hủy diệt gia đình anh.',
      genres: ['Hành động', 'Khoa học viễn tưởng'],
      duration: 166,
      releaseDate: new Date('2026-12-12'),
      status: 'now_showing',
      posterUrl: '/posters/dune.jpg',
      backdropUrl: '/backdrops/dune.jpg',
      trailerUrl: 'https://www.youtube.com/watch?v=Way9Dexny3w'
    },
    {
      title: 'Mai',
      description: 'Câu chuyện tình cảm gia đình đầy xúc động xoay quanh cuộc đời của người phụ nữ tên Mai.',
      genres: ['Tình cảm', 'Tâm lý'],
      duration: 131,
      releaseDate: new Date('2026-11-20'),
      status: 'now_showing',
      posterUrl: '/posters/mai.jpg',
      backdropUrl: '/backdrops/mai.jpg',
      trailerUrl: 'https://www.youtube.com/watch?v=EX6clvId19s'
    },
    {
      title: 'Kung Fu Panda 4',
      description: 'Gấu trúc Po phải tìm kiếm và huấn luyện một Chiến binh Rồng mới trước khi đối đầu với Tắc kè hoa.',
      genres: ['Hoạt hình', 'Hài'],
      duration: 94,
      releaseDate: new Date('2026-12-01'),
      status: 'now_showing',
      posterUrl: '/posters/kungfu-panda-4.jpg',
      backdropUrl: '/backdrops/kungfu-panda-4.jpg',
      trailerUrl: 'https://www.youtube.com/watch?v=_inKs4eeHiI'
    },
    {
      title: 'Lật Mặt 7: Một Điều Ước',
      description: 'Bà Hai sống một mình và nuôi năm người con trưởng thành, nhưng khi gặp biến cố lại không biết nương tựa ai.',
      genres: ['Gia đình', 'Tâm lý'],
      duration: 138,
      releaseDate: new Date('2026-12-05'),
      status: 'now_showing',
      posterUrl: '/posters/lat-mat-7.jpg',
      backdropUrl: '/backdrops/lat-mat-7.jpg',
      trailerUrl: 'https://www.youtube.com/watch?v=QdtPQ0wV53M'
    },
    {
      title: 'Godzilla x Kong: Đế Chế Mới',
      description: 'Hai quái vật khổng lồ phải hợp sức chống lại một mối đe dọa ẩn sâu trong lòng Trái Đất.',
      genres: ['Hành động', 'Phiêu lưu'],
      duration: 115,
      releaseDate: new Date('2026-12-08'),
      status: 'now_showing',
      posterUrl: '/posters/godzilla-x-kong.jpg',
      backdropUrl: '/backdrops/godzilla-x-kong.jpg',
      trailerUrl: 'https://www.youtube.com/watch?v=lV1OOlGwExM'
    },
    {
      title: 'Exhuma: Quật Mộ Trùng Ma',
      description: 'Một gia đình giàu có tìm đến pháp sư để giải quyết lời nguyền bí ẩn liên quan đến phần mộ tổ tiên.',
      genres: ['Kinh dị', 'Bí ẩn'],
      duration: 134,
      releaseDate: new Date('2026-12-10'),
      status: 'now_showing',
      posterUrl: '/posters/exhuma.jpg',
      backdropUrl: '',
      trailerUrl: 'https://www.youtube.com/watch?v=7f0jY8k3r0o'
    },
    {
      title: 'Mufasa: Vua Sư Tử',
      description: 'Hành trình từ chú sư tử con mồ côi đến khi trở thành vị vua vĩ đại của vùng đất Pride Lands.',
      genres: ['Hoạt hình', 'Phiêu lưu'],
      duration: 118,
      releaseDate: new Date('2027-01-10'),
      status: 'coming_soon',
      posterUrl: '/posters/mufasa.jpg',
      backdropUrl: '/backdrops/mufasa.jpg',
      trailerUrl: 'https://www.youtube.com/watch?v=o17MF9vnabg'
    },
    {
      title: 'Captain America: Thế Giới Mới',
      description: 'Sam Wilson đối mặt với một sự cố quốc tế phức tạp ngay sau khi gặp Tổng thống Thaddeus Ross.',
      genres: ['Hành động', 'Khoa học viễn tưởng'],
      duration: 125,
      releaseDate: new Date('2027-02-14'),
      status: 'coming_soon',
      posterUrl: '/posters/captain-america-4.jpg',
      backdropUrl: '/backdrops/captain-america-4.jpg',
      trailerUrl: 'https://www.youtube.com/watch?v=1pHDWnXmK7Y'
    }
  ]);

  const now = new Date();
  const buildShowtimeDoc = (movie, room, offsetMinutes, price, vipPrice, bookedSeats = []) => {
    const startTime = addMinutes(now, offsetMinutes);
    const endTime = addMinutes(startTime, movie.duration);
    return {
      movie: movie._id,
      room: room._id,
      startTime,
      endTime,
      price,
      vipPrice,
      bookedSeats
    };
  };

  const showtimes = await Showtime.insertMany([
    buildShowtimeDoc(movies[0], rooms[0], 60, 75000, 95000, ['D4', 'D5']),
    buildShowtimeDoc(movies[1], rooms[0], 300, 70000, 90000, ['C3', 'C4']),
    buildShowtimeDoc(movies[2], rooms[0], 600, 65000, 85000, []),
    buildShowtimeDoc(movies[3], rooms[0], 1440, 70000, 90000, []),
    buildShowtimeDoc(movies[1], rooms[1], 240, 70000, 90000, []),
    buildShowtimeDoc(movies[4], rooms[1], 480, 75000, 95000, []),
    buildShowtimeDoc(movies[5], rooms[1], 1500, 80000, 100000, []),
    buildShowtimeDoc(movies[0], rooms[1], 2880, 75000, 95000, []),
    buildShowtimeDoc(movies[2], rooms[2], 320, 70000, 95000, []),
    buildShowtimeDoc(movies[3], rooms[2], 540, 75000, 100000, []),
    buildShowtimeDoc(movies[4], rooms[2], 1620, 75000, 100000, []),
    buildShowtimeDoc(movies[5], rooms[2], 2940, 80000, 105000, [])
  ]);

  await Booking.insertMany([
    {
      user: normalUser._id,
      showtime: showtimes[0]._id,
      movie: movies[0]._id,
      seats: ['D4', 'D5'],
      totalPrice: 190000,
      status: 'confirmed'
    },
    {
      user: normalUser._id,
      showtime: showtimes[1]._id,
      movie: movies[1]._id,
      seats: ['C3', 'C4'],
      totalPrice: 140000,
      status: 'confirmed'
    }
  ]);

  console.log(`Đã seed thành công: 2 tài khoản (admin: ${adminUser.email}, user: ${normalUser.email}), 3 phòng, 8 phim, 12 suất chiếu, 2 vé mẫu.`);
  await mongoose.connection.close();
};

seedData().catch((error) => {
  console.error(`Lỗi seed dữ liệu: ${error.message}`);
  process.exit(1);
});
