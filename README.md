# Nhom2_LTW_KTHP - Hệ thống Đặt vé xem phim (Đề tài 1)

Bài tập lớn cuối kỳ môn **Lập trình Web** — Đề tài 1: **Đặt vé xem phim** (phiên bản rút gọn cho nhóm 2 thành viên, chạy trên môi trường local).

## Giao diện minh họa

**Trang chủ**

![Trang chủ Rạp Việt với danh sách phim đang chiếu và bộ lọc](trang-chu.png)

**Chi tiết phim và suất chiếu**

![Trang chi tiết phim với danh sách suất chiếu](chi-tiet-phim.png)

## 1. Công nghệ sử dụng

- **Frontend:** React 18 (Vite), React Router v6, Redux Toolkit, Context API, CSS thuần (hỗ trợ Dark/Light mode & Responsive).
- **Backend:** Node.js, Express 4, JWT (`jsonwebtoken`), `bcryptjs`, CORS, `dotenv`.
- **Cơ sở dữ liệu:** MongoDB (Mongoose), gồm 5 collection liên kết: `User`, `Movie`, `Room`, `Showtime`, `Booking`.

## 2. Phạm vi rút gọn 

- **Giữ nguyên các yêu cầu cốt lõi:**
  - Phân quyền 3 vai trò: Khách (chưa đăng nhập), Thành viên (`user`), Quản trị (`admin`).
  - Tìm kiếm phim (`$regex` + `useDebounce`), lọc thể loại/trạng thái/ngày chiếu, phân trang ở server, xem chi tiết phim và trailer YouTube nhúng.
  - Sơ đồ ghế sinh động từ dữ liệu phòng (`Room`), quản lý chọn tối đa 8 ghế bằng Redux Toolkit, tính tổng tiền bằng `useMemo`, đếm ngược giữ ghế 5 phút (`setInterval` + cleanup).
  - Chặn đặt trùng ghế trên server (trả mã `409` kèm danh sách ghế bị trùng).
  - Lịch sử đặt vé và chức năng **hủy vé trước giờ chiếu ít nhất 2 tiếng**.
  - Chuyển đổi giao diện **Sáng / Tối** (`ThemeContext` + `useLocalStorage`).
  - Trang quản trị: CRUD Phim, Quản lý Suất chiếu (chặn chồng giờ trong cùng phòng), Thống kê doanh thu theo phim và theo ngày (có lọc khoảng ngày `from`/`to`) bằng MongoDB Aggregation Pipeline.
- **Lược bỏ để phù hợp nhóm 2 thành viên:**
  - Seed sẵn 3 phòng chiếu trong CSDL thay vì làm giao diện CRUD phòng chiếu.
  - Không làm chức năng nâng cao (mã QR, mã giảm giá, Socket.IO realtime).
  - Không deploy lên cloud (chạy trực tiếp trên localhost).

## 3. Cấu trúc thư mục

```text
Nhom2_LTW_KTHP/
├── client/                 # Mã nguồn Frontend (React + Vite)
│   ├── public/             # Ảnh phim (posters/ và backdrops/)
│   └── src/
│       ├── api/            # Hàm gọi API (fetch wrapper)
│       ├── components/     # 20 component tái sử dụng & layout
│       ├── context/        # AuthContext, ThemeContext
│       ├── hooks/          # useDebounce, useFetch, useLocalStorage
│       ├── pages/          # Các trang người dùng & quản trị
│       ├── store/          # Redux Toolkit store & bookingSlice
│       ├── styles/         # CSS thuần (global, layout, components, pages)
│       └── utils/          # Hàm định dạng ngày, giờ, tiền, YouTube URL
├── server/                 # Mã nguồn Backend (Express + Mongoose)
│   └── src/
│       ├── config/         # Kết nối MongoDB
│       ├── controllers/    # Xử lý nghiệp vụ theo tài nguyên
│       ├── middleware/     # Xác thực JWT, phân quyền Admin, xử lý lỗi tập trung
│       ├── models/         # 5 Mongoose models
│       ├── routes/         # Định tuyến REST API
│       ├── index.js        # Khởi tạo Express server
│       └── seed.js         # Script tạo dữ liệu mẫu
└── README.md
```

## 4. Hướng dẫn cài đặt và chạy

### Bước 1: Chuẩn bị MongoDB và cấu hình biến môi trường

1. Cài đặt MongoDB Community Server chạy tại `127.0.0.1:27017`, dùng MongoDB Atlas lấy chuỗi kết nối, **hoặc** chạy MongoDB bằng Docker:

```bash
docker run -d --name nhom2-mongo -p 27017:27017 -v nhom2_mongo_data:/data/db --restart unless-stopped mongo:7
```

2. Mở file `server/.env` (hoặc tạo từ `server/.env.example`) và cập nhật `MONGODB_URI` cho đúng với máy của bạn:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/nhom2_ltw_kthp
JWT_SECRET=nhom2_ltw_kthp_secret_key_change_me
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### Bước 2: Cài đặt thư viện và chạy Backend

```bash
cd server
npm install
npm run seed
npm run dev
```

Backend chạy tại: `http://localhost:5000`

### Bước 3: Cài đặt thư viện và chạy Frontend

Mở terminal mới:

```bash
cd client
npm install
npm run dev
```

Frontend chạy tại: `http://localhost:5173` (đã cấu hình proxy `/api` sang `http://localhost:5000`).

## 5. Tài khoản mẫu (sau khi chạy `npm run seed`)

| Vai trò | Email | Mật khẩu |
| :--- | :--- | :--- |
| **Admin** | `admin@cinema.local` | `admin123` |
| **Thành viên** | `user@cinema.local` | `user123` |


