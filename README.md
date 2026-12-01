# Sổ Gia Sư – Front-end prototype

Website hỗ trợ gia sư tự do quản lý công việc. Chỉ có Front-end, dữ liệu mẫu lưu trong LocalStorage.

## Cách chạy

1. Cài Node.js bản LTS (https://nodejs.org)
2. Mở terminal tại thư mục này, chạy:

```
npm install
npm run dev
```

3. Mở trình duyệt: http://localhost:5173

## Cấu trúc thư mục

```
src/
  data/mockData.js          Dữ liệu mẫu gốc
  utils/storage.js          Đọc/ghi LocalStorage
  utils/relations.js        Xác định quan hệ: dạy / học / phụ huynh
  context/                  Dữ liệu chung, người dùng hiện tại, thông báo
  components/common/        Nút, hộp thoại, trạng thái trống/lỗi/tải...
  components/layout/        Sidebar, Header, cấu hình menu
  routes/guards.jsx         Kiểm tra quyền vào trang
  pages/                    Các trang
  App.jsx                   Khai báo đường dẫn
```

## Cách thử

Mở http://localhost:5173 → hệ thống tự chuyển về trang **Đăng nhập**. Đăng nhập bằng **tên đăng nhập hoặc số điện thoại** + mật khẩu.

- Mật khẩu mọi tài khoản mẫu: `matkhau123`
- Admin: `admin` / `admin123`
- **Muốn thử đủ chức năng bằng 1 tài khoản: đăng nhập `nam.le` / `matkhau123`** – menu có cả 3 nhóm Dạy học, Học tập, Con của tôi:
  - Dạy học (lớp Hóa 10): lịch dạy, điểm danh buổi 27/09 còn thiếu, chấm bài tự luận Kiệt vừa nộp, bài trắc nghiệm "✨ AI đề xuất",
    học phí tháng 9 (chốt / ghi nhận thanh toán), nhận xét giai đoạn, Gửi qua Zalo, Báo cáo thống kê.
  - Học tập (lớp IELTS của thầy Minh): làm bài trắc nghiệm còn hạn, sửa bài tự luận đã nộp, flashcard đã làm, học phí khóa, nhận xét.
  - Con của tôi (Na – lớp Toán 6 của cô Lan): lịch học, quá trình học tập, bài tập, học phí (tháng 8 đã đóng đủ).

| Tên đăng nhập | SĐT | Họ tên | Quan hệ / tình huống thử |
|---|---|---|---|
| admin | – | Quản trị viên | Admin (mật khẩu `admin123`) |
| lan.nguyen | 0905123456 | Nguyễn Thị Lan | Dạy |
| minh.tran | 0935222333 | Trần Văn Minh | Dạy + Phụ huynh |
| **nam.le** | 0914555666 | Lê Hoàng Nam | **Tài khoản đủ 3 vai trò** – Dạy (lớp Hóa 10) + Học (lớp IELTS) + Phụ huynh (con: Na) |
| giabao2011 | – | Trần Gia Bảo | Học, không có SĐT |
| thuha.pham | 0987111222 | Phạm Thu Hà | Phụ huynh 2 con |
| tuankiet | – | Hoàng Tuấn Kiệt | Học lớp Hóa của thầy Nam (đã liên kết hồ sơ) |
| anhquan | 0903777888 | Đỗ Anh Quân | Chưa có quan hệ; hồ sơ của Quân ở lớp IELTS có link hồ sơ chờ liên kết |
| tung.vo | 0911000111 | Võ Thanh Tùng | Đã bị khóa → không đăng nhập được |

Gợi ý thử:

1. **Đăng nhập** sai mật khẩu, đăng nhập `tung.vo` (bị khóa), đăng nhập bằng SĐT `0905123456`.
2. **Đăng ký** tài khoản mới (SĐT không bắt buộc, thử trùng `lan.nguyen`) → tự về Đăng nhập, điền sẵn tên đăng nhập.
4. **Đăng xuất**: bấm avatar góc trên bên phải → Đăng xuất.
5. **Thông tin cá nhân**: menu bên trái mục "Tài khoản" hoặc menu avatar (Admin cũng có). Hệ thống không có Quên mật khẩu, Đổi mật khẩu.
6. **Lớp học / Hồ sơ học sinh** (GĐ5b): đăng nhập `lan.nguyen` → "Lớp tôi dạy", "Học sinh". Thử tạo lớp Thứ 3 lúc 19:00 → báo trùng lịch với lớp Toán 9.
7. **Liên kết bằng link** (GĐ5b): dán link vào thanh địa chỉ (cùng trình duyệt). Chưa đăng nhập thì đăng nhập xong sẽ quay lại đúng link.

| Link | Loại | Thử với tài khoản | Kết quả mong đợi |
|---|---|---|---|
| `/lien-ket/w3e6r9tb` | Link hồ sơ Đỗ Anh Quân (thầy Minh) | `anhquan` | Xác nhận → menu "Học tập" hiện, thấy lớp IELTS |
| `/lien-ket/k7m2q9ta` | Link lớp Toán 9 (cô Lan) | `anhquan` | Xác nhận → tạo hồ sơ mới với cô Lan, vào lớp |
| `/lien-ket/ph3dag5z` | Link phụ huynh của Nguyễn Hải Đăng | `thuha.pham` | Xác nhận → thêm 1 con |
| `/lien-ket/k7m2q9ta` | Link lớp Toán 9 | `lan.nguyen` / `giabao2011` / `admin` | Bị chặn: gia sư của lớp / đã là học sinh / Admin |
| `/lien-ket/z2n7c5mf` | Link lớp đã kết thúc | bất kỳ | "Link không hợp lệ hoặc đã hết hiệu lực." |

Link thật của từng lớp / hồ sơ xem ở trang chi tiết lớp ("Link tham gia lớp"), tab Học sinh ("Link liên kết tài khoản") và trang chi tiết hồ sơ ("Link cho phụ huynh"). Dữ liệu lưu trong trình duyệt nên link chỉ mở được trên cùng máy, cùng trình duyệt.

8.
14. **Trang chủ** (GĐ4):
   - `lan.nguyen` → khối **Dạy học**: lịch dạy hôm nay, **Việc cần làm** (buổi 26/09 lớp Toán 6 chưa điểm danh, 1 bài chờ chấm, Bảo còn nợ 1.060.000đ), tóm tắt tháng này (khớp trang Báo cáo / Học phí).
   - `nam.le` → 3 khối: Dạy học (lớp Hóa), Học tập (lớp IELTS), Con của tôi (Na). `thuha.pham` → 2 thẻ con Khang, Vy với link đã chọn sẵn đúng con.
   - `anhquan` (chưa có quan hệ) → hướng dẫn Tạo lớp hoặc mở link gia sư gửi.
   - **Tạo lớp**: chỉ cần Tên lớp (mức phí trống = "Chưa thiết lập học phí", lịch cố định được để trống); phần **Học sinh** cuối form chọn hồ sơ có sẵn hoặc tạo hồ sơ mới, bấm Tạo lớp thì thêm luôn vào lớp.
   - `admin` → Tổng quan: thêm thẻ "Đăng ký mới trong 30 ngày" và bảng "Tài khoản mới nhất".
