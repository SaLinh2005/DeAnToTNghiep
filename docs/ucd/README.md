# Sơ đồ Use Case – Sổ Gia Sư

Vẽ bằng PlantUML (tệp `.puml`), ảnh xuất sẵn trong thư mục `png/` để chèn vào báo cáo Word.
Theo danh sách use case con rút gọn (01/10/2026): mỗi UC con là 1 mục tiêu trọn vẹn của actor.
Mô tả chi tiết từng sơ đồ (elip, actor, extend) + code PlantUML: `docs/dac-ta/ucd-can-sua.md`.

| Tệp | Nội dung |
|---|---|
| `00-tong-quat.puml` | Sơ đồ tổng quát: UC1 – UC17 |
| `01-uc1-tai-khoan.puml` | UC1 Quản lý tài khoản cá nhân (1.1 extend UC2, UC2 include 1.2) |
| `03-uc3-quan-tri.puml` | UC3 Quản lý tài khoản người dùng |
| `04-uc4-lop-hoc.puml` | UC4 Quản lý lớp học |
| `05-uc5-hoc-sinh.puml` | UC5 Quản lý thông tin học sinh |
| `06-uc6-lich-day.puml` | UC6 Quản lý lịch dạy |
| `07-uc7-buoi-hoc.puml` | UC7 Quản lý buổi học |
| `09-uc9-bai-tap.puml` | UC9 Quản lý bài tập |
| `10-uc10-lam-bai.puml` | UC10 Làm bài tập |
| `11-uc11-hoc-phi.puml` | UC11 Quản lý học phí |
| `16-uc16-zalo.puml` | UC16 Gửi thông báo qua Zalo (extend tới 10 UC; 2 kiểu kích hoạt) |

Không có UCD chi tiết (chỉ 1 UC, đã có trên sơ đồ tổng quát): UC2, UC8, UC12, UC13, UC14, UC15, UC17.

`_style.iuml`: kiểu chung (đen trắng, Times New Roman).

## Actor

- **Khách**: người chưa đăng nhập (Đăng ký, Đăng nhập).
- **Người dùng**: tài khoản thường; **Gia sư, Học sinh, Phụ huynh** kế thừa Người dùng (1 tài khoản có thể là cả 3, menu tự hiện theo quan hệ).
- **Admin**: tài khoản quản trị do hệ thống tạo sẵn.
- **Zalo**: hệ thống bên ngoài, nhận yêu cầu gửi thông báo một chiều.
- AI đề xuất bài tập là thành phần bên trong hệ thống (9.2), không phải actor.

## Quy ước quan hệ

- Mỗi UCD chi tiết (02/10/2026): 1 UC lớn (vd “UC11 Quản lý học phí”), actor nối thẳng vào UC lớn; mỗi UC con vẽ mũi tên nét đứt `<<extend>>` từ UC con tới UC lớn.
- `<<extend>>`: mũi tên từ UC mở rộng tới UC gốc. Vd: “UC16 Gửi thông báo qua Zalo” mở rộng “6.1 Thay đổi buổi học”; “5.1 Thêm hồ sơ học sinh” mở rộng “4.1 Tạo lớp học” và “4.5 Thêm học sinh vào lớp”; “9.3 Giao bài tập” mở rộng “9.1 Tạo bài tập” và “9.4 Cập nhật bài tập”.
- `<<include>>`: “UC2 Xác nhận liên kết” bắt buộc “1.2 Đăng nhập”.
- Mọi UC của Người dùng / Admin đều cần đăng nhập; không vẽ include tới 1.2 ở từng UC cho đỡ rối.

## Xuất lại ảnh

Sửa tệp `.puml` rồi chạy (cần Java và plantuml.jar):

```
java -jar plantuml.jar -charset UTF-8 -tpng -o png *.puml
```

Hoặc dán code trong `docs/dac-ta/ucd-can-sua.md` (đã gộp sẵn kiểu chung) vào https://www.plantuml.com/plantuml hoặc draw.io (Sắp xếp > Chèn > Nâng cao > PlantUML).
