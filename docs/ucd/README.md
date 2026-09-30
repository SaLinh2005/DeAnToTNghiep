# Sơ đồ Use Case – Sổ Gia Sư

Vẽ bằng PlantUML (tệp `.puml`), ảnh xuất sẵn trong thư mục `png/` để chèn vào báo cáo Word.
Sơ đồ theo nghiệp vụ đã chốt tới 30/09/2026 (đã bỏ Quên mật khẩu, Đổi mật khẩu; có extend 5.1 → 4.1).

| Tệp | Nội dung |
|---|---|
| `00-tong-quat.puml` | Sơ đồ tổng quát: 7 actor, 16 nhóm Use Case |
| `01-tai-khoan-lien-ket.puml` | UC1 Quản lý tài khoản cá nhân, UC2 Xác nhận liên kết |
| `02-quan-tri.puml` | UC3 Quản lý tài khoản người dùng (Admin) |
| `03-lop-hoc-hoc-sinh.puml` | UC4 Quản lý lớp học, UC5 Quản lý thông tin học sinh |
| `04-lich-buoi-diem-danh.puml` | UC6 Quản lý lịch dạy, UC7 Quản lý buổi học, UC8 Điểm danh |
| `05-bai-tap.puml` | UC9 Quản lý bài tập, UC10 Làm bài tập |
| `06-hoc-phi.puml` | UC11 Quản lý học phí, UC17 Theo dõi học phí |
| `07-nhan-xet-bao-cao.puml` | UC13 Đánh giá nhận xét, UC14 Xem nhận xét, UC12 Xem báo cáo thống kê |
| `08-zalo.puml` | UC16 Gửi thông báo qua Zalo |

`_style.iuml`: kiểu chung (đen trắng, Times New Roman).

## Actor

- **Khách**: người chưa đăng nhập (Đăng ký, Đăng nhập).
- **Người dùng**: tài khoản thường; **Gia sư, Học sinh, Phụ huynh** kế thừa Người dùng (1 tài khoản có thể là cả 3, menu tự hiện theo quan hệ).
- **Admin**: tài khoản quản trị do hệ thống tạo sẵn.
- **Zalo**: hệ thống bên ngoài, nhận yêu cầu gửi thông báo một chiều.
- AI đề xuất bài tập là thành phần bên trong hệ thống (9.2), không phải actor.

## Quy ước quan hệ

- `<<extend>>`: mũi tên từ UC mở rộng tới UC gốc. Vd: “UC16 Gửi thông báo qua Zalo” mở rộng “6.2 Dời buổi học” (sau khi dời có thể gửi hoặc “Không gửi”); “5.1 Thêm hồ sơ học sinh” mở rộng “4.1 Tạo lớp học” và “4.5 Thêm học sinh vào lớp”.
- `<<include>>`: “2.2 Chấp nhận lời mời liên kết” bắt buộc “1.3 Đăng nhập”; “Nhắc học phí” luôn gửi qua UC16.
- Mọi UC của Người dùng / Admin đều cần đăng nhập; không vẽ include tới 1.3 ở từng UC cho đỡ rối.

## Xuất lại ảnh

Sửa tệp `.puml` rồi chạy (cần Java và plantuml.jar):

```
java -jar plantuml.jar -charset UTF-8 -tpng -o png *.puml
```

Hoặc dán nội dung tệp (thay dòng `!include _style.iuml` bằng nội dung `_style.iuml`) vào https://www.plantuml.com/plantuml hoặc draw.io (Sắp xếp > Chèn > Nâng cao > PlantUML).

## Điểm cần xác nhận

1. **Tên UC8, UC14**: CLAUDE.md ghi “chưa có tên UC”. Sơ đồ tạm ghi “UC8 Điểm danh”, “UC14 Xem nhận xét”.
2. **UC15**: chưa có tên, chưa đưa vào sơ đồ. Các màn hình xem của học sinh / phụ huynh (Lớp tôi học, Lịch học, Lịch học của con, Quá trình học tập) chưa thuộc UC nào – có thể là UC15.
3. **Số thứ tự UC con chưa có**: UC10 (chỉ có 10.3 Làm và nộp bài), UC11 (chỉ có 11.1, 11.2), UC12, UC16, UC17 – sơ đồ ghi tên không kèm số.
4. **UC14** chỉ có 14.4; chưa rõ 14.1–14.3 là gì.
