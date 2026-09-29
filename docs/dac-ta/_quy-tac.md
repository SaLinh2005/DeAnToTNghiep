# Quy tắc viết đặc tả Use Case

Áp dụng cho mọi file đặc tả trong `docs/dac-ta/` (dùng lại cho các lần viết sau).
File mẫu cũ `_mau.md` (lần đặc tả UC1) vẫn giữ để tham khảo cấu trúc HTML; khi hai file khác nhau thì theo file này.

## 1. Nguồn

- Viết theo **nghiệp vụ đã chốt** trong `CLAUDE.md` và `docs/business-rules.md`. **Không chép theo code.**
- Code làm khác nghiệp vụ → **không sửa code**, ghi vào `docs/dac-ta/danh-sach-lech.md` với các cột:
  `Mã UC | Bước | Đặc tả ghi | Code đang làm | File code liên quan`.
- Nghiệp vụ chưa rõ → ghi vào mục **"Điểm cần xác nhận"** cuối file đặc tả, không tự quyết định.

## 2. Mẫu bảng (2 cột, đúng thứ tự các dòng)

| Dòng | Cách viết |
|---|---|
| Use case ID | Mã UC, vd `2.2`, `11.1-11.2` |
| Use case name | Tên UC |
| Description | "Là một `<actor>`, tôi muốn `<làm gì>` để `<mục đích>`." |
| Actors | Actor chính trước, hệ thống bên ngoài sau (Zalo, Dịch vụ SMS) |
| Priority | Cao / Trung bình / Thấp |
| Triggers | Actor bấm gì, ở đâu |
| Pre-conditions | Gạch đầu dòng (`<ul>`) |
| Post-conditions | Gạch đầu dòng (`<ul>`) |
| Main flow | Đánh số 1, 2, 3... (`<ol>`); mỗi bước bắt đầu bằng "`<Actor>` ..." hoặc "Hệ thống ..." |
| Alternative flows | Mã theo bước: "3a. ...", bước con "3a1. ..."; ghi rõ include / extend |
| Exception flows | Mã theo bước: "5b. Nếu ... thì hệ thống hiển thị thông báo “...” (MSG-xx-yy)." |
| Business rules | `BR-xx-yy: <nội dung ngắn>` |
| Non-functional requirement | Bảo mật, hiệu năng, khả dụng, giao diện (điện thoại ≥ 360px và máy tính)... |

## 3. Luồng

- Main flow đánh số 1, 2, 3...; mỗi bước bắt đầu bằng tên actor ("Gia sư ...", "Học sinh ...") hoặc "Hệ thống ...".
- Alternative / Exception flows đánh mã theo bước của Main flow (vd `3a`, `3a1`, `5b`).
- Include / extend ghi rõ, vd: "(extend UC16 Gửi thông báo qua Zalo)", "(include UC1.3 Đăng nhập)".

## 4. Thông báo và quy tắc

- Thông báo ghi **chính xác** nội dung theo `business-rules.md`, kèm mã MSG; phần thay đổi theo dữ liệu viết trong `<...>`.
- Dòng Business rules ghi mã BR + nội dung ngắn.

## 5. Mô tả hệ thống thật

- Đặc tả mô tả **hệ thống thật khi triển khai**, không mô tả bản chạy thử.
  **Không dùng các từ**: "mô phỏng", "mock", "demo", "LocalStorage". Không nêu thời gian chờ cố định của bản chạy thử.
- Thông báo trong business-rules có nhắc tới bản chạy thử thì không đưa vào đặc tả; ghi chỗ khác biệt vào danh sách lệch.
- **AI đề xuất bài tập** là thành phần BÊN TRONG hệ thống: viết "Hệ thống phân tích tài liệu và đề xuất...". **Không có actor AI.**
- **Zalo** là HỆ THỐNG BÊN NGOÀI (actor): "Hệ thống gửi yêu cầu tới Zalo; Zalo gửi thông báo tới SĐT ...".
  Có "Zalo" trong dòng Actors của mọi UC có gửi thông báo.
- **Dịch vụ SMS** là HỆ THỐNG BÊN NGOÀI (actor), gửi mã OTP khi quên mật khẩu:
  "Hệ thống gửi yêu cầu tới Dịch vụ SMS; Dịch vụ SMS gửi mã xác thực qua tin nhắn tới SĐT ...".

## 6. Định dạng HTML

- Bảng viền đen mảnh, cột trái rộng khoảng 25% (in đậm).
- Font Times New Roman 12pt, giãn dòng 1.15.
- Danh sách dùng `<ol>` / `<ul>` để dán sang Word giữ định dạng; luồng có mã dùng `<ul>` không dấu đầu dòng.
- Mỗi bảng có tiêu đề ngay phía trên: **"Bảng: Đặc tả UC `<mã>` `<tên>`"**.
- Cuối file: mục **"Điểm cần xác nhận"**.
