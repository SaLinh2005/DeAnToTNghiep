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

## Tài khoản mẫu (Giai đoạn 1 chọn nhanh trên header)

| Tài khoản | Quan hệ |
|---|---|
| Quản trị viên | Admin |
| Nguyễn Thị Lan | Dạy |
| Trần Văn Minh | Dạy + Phụ huynh |
| Lê Hoàng Nam | Dạy + Học + Phụ huynh |
| Trần Gia Bảo | Học (không có SĐT) |
| Phạm Thu Hà | Phụ huynh 2 con |
| Đỗ Anh Quân | Chưa có quan hệ, có 1 lời mời |
| Võ Thanh Tùng | Đã bị khóa |

Mật khẩu: `matkhau123` (Admin: `admin123`) – dùng từ Giai đoạn 2.
