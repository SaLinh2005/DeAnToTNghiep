# Quy tắc nghiệp vụ (Business Rules) và Thông điệp (MSG)

Tài liệu ghi lại các quy tắc đã cài đặt trong prototype, cập nhật theo từng giai đoạn.
Mã quy tắc: `BR-<nhóm>-<số>`. Mã thông điệp: `MSG-<nhóm>-<số>`.

| Nhóm | Ý nghĩa | Giai đoạn |
|---|---|---|
| TK | Tài khoản: đăng ký, đăng nhập, quên mật khẩu, thông tin cá nhân, đổi mật khẩu | GĐ2, GĐ3 |
| QT | Quản trị: Admin quản lý tài khoản người dùng (UC3) | GĐ5a |

---

## 1. BR-TK – Tài khoản (GĐ2, GĐ3)

| Mã | Quy tắc |
|---|---|
| BR-TK-01 | Họ tên bắt buộc, tối đa 50 ký tự. |
| BR-TK-02 | Tên đăng nhập bắt buộc, 4–30 ký tự, chỉ gồm chữ thường không dấu, số, dấu chấm, gạch dưới; không trùng. Không được sửa sau khi tạo. |
| BR-TK-03 | Mật khẩu ≥ 8 ký tự, có cả chữ và số. Nhập lại mật khẩu phải khớp. |
| BR-TK-04 | SĐT không bắt buộc; nếu nhập: 10 số, bắt đầu bằng 0, không trùng tài khoản khác. |
| BR-TK-05 | Email không bắt buộc; nếu nhập: đúng định dạng, không trùng tài khoản khác (không phân biệt hoa thường). |
| BR-TK-06 | Bỏ trống SĐT → hiện cảnh báo (MSG-TK-06). |
| BR-TK-07 | Đăng nhập bằng tên đăng nhập HOẶC SĐT + mật khẩu. Admin vào `/admin`, người dùng thường vào `/`. |
| BR-TK-08 | Tài khoản bị khóa không đăng nhập được và không khôi phục mật khẩu được. |
| BR-TK-09 | Quên mật khẩu: mã gửi về SĐT tài khoản; không có → SĐT phụ huynh đã liên kết; không có cả hai → không thể khôi phục. |
| BR-TK-10 | Mã OTP mô phỏng KHÔNG hiện trên giao diện; chỉ hiện SĐT đã che (vd `0935***333`). Mã demo: `123456`. |
| BR-TK-11 | Sửa thông tin cá nhân dùng cùng quy tắc BR-TK-01, 04, 05; kiểm tra trùng bỏ qua chính tài khoản đang sửa. Đổi SĐT không cần OTP. |
| BR-TK-12 | Đổi mật khẩu: mật khẩu hiện tại phải đúng; mật khẩu mới theo BR-TK-03 và khác mật khẩu hiện tại. Đổi xong vẫn giữ đăng nhập. |
| BR-TK-13 | Chưa đăng nhập → không vào được trang bên trong. Đã đăng nhập → không vào lại trang đăng nhập/đăng ký/quên mật khẩu. |
| BR-TK-14 | Tài khoản bị khóa trong lúc đang đăng nhập → coi như đã đăng xuất. |

## 2. BR-QT – Quản trị tài khoản (GĐ5a, UC3)

| Mã | Quy tắc |
|---|---|
| BR-QT-01 | Chỉ Admin truy cập được chức năng quản lý tài khoản. Tài khoản Admin do hệ thống tạo sẵn. |
| BR-QT-02 | Danh sách hiện mọi tài khoản trừ Admin. Cột: Họ tên, Tên đăng nhập, SĐT, Email, Ngày tạo, Trạng thái, Thao tác. SĐT/Email trống hiện "Chưa cập nhật". |
| BR-QT-03 | Tìm kiếm theo họ tên, tên đăng nhập, SĐT, email; không phân biệt hoa thường, bỏ dấu tiếng Việt khi so sánh. |
| BR-QT-04 | Lọc trạng thái: Tất cả / Đang hoạt động / Đã khóa. Phân trang 10 tài khoản/trang. |
| BR-QT-05 | Chi tiết tài khoản chỉ hiện thông tin tài khoản (Họ tên, Tên đăng nhập, SĐT, Email, Ngày tạo, Trạng thái). Admin KHÔNG xem dữ liệu nghiệp vụ (lớp học, học sinh, học phí...). |
| BR-QT-06 | Mã tài khoản không tồn tại hoặc là tài khoản Admin → hiện "không tìm thấy". |
| BR-QT-07 | Khóa/Mở khóa phải qua hộp xác nhận. Làm được ở cả danh sách và trang chi tiết. |
| BR-QT-08 | Khóa là khóa toàn bộ tài khoản (mọi quan hệ dạy/học/phụ huynh). Chỉ đổi trạng thái, KHÔNG xóa dữ liệu lớp học, học sinh... |
| BR-QT-09 | Tài khoản bị khóa đang đăng nhập → bị đăng xuất (xem BR-TK-14). Mở khóa → đăng nhập lại được bằng mật khẩu cũ. |
| BR-QT-10 | Trang Tổng quan Admin hiện 3 số: Tổng tài khoản, Đang hoạt động, Đã khóa; bấm vào số → mở danh sách đã lọc sẵn trạng thái đó. |

---

## 3. MSG – Thông điệp

### MSG-TK – Tài khoản

| Mã | Loại | Nội dung |
|---|---|---|
| MSG-TK-01 | Lỗi | Tên đăng nhập/SĐT hoặc mật khẩu không đúng. |
| MSG-TK-02 | Lỗi | Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên. |
| MSG-TK-03 | Lỗi | Tên đăng nhập đã được sử dụng. |
| MSG-TK-04 | Lỗi | Số điện thoại đã được sử dụng bởi tài khoản khác. |
| MSG-TK-05 | Lỗi | Email đã được sử dụng bởi tài khoản khác. |
| MSG-TK-06 | Cảnh báo | Nếu không nhập số điện thoại, sau này bạn chỉ khôi phục được mật khẩu qua số điện thoại của phụ huynh đã liên kết. |
| MSG-TK-07 | Thành công | Đăng ký thành công! Vui lòng đăng nhập để bắt đầu sử dụng. |
| MSG-TK-08 | Thông tin | Mã xác thực đã được gửi tới số `<SĐT che>` (số của phụ huynh `<tên>`). |
| MSG-TK-09 | Lỗi | Mã xác thực không đúng. |
| MSG-TK-10 | Lỗi | Không thể khôi phục mật khẩu: tài khoản chưa có số điện thoại và chưa liên kết với phụ huynh nào có số điện thoại. |
| MSG-TK-11 | Thành công | Đặt lại mật khẩu thành công. Vui lòng đăng nhập bằng mật khẩu mới. |
| MSG-TK-12 | Toast | Đã lưu thông tin cá nhân |
| MSG-TK-13 | Lỗi | Mật khẩu hiện tại không đúng. |
| MSG-TK-14 | Lỗi | Mật khẩu mới phải khác mật khẩu hiện tại. |
| MSG-TK-15 | Toast | Đã đổi mật khẩu |

### MSG-QT – Quản trị

| Mã | Loại | Nội dung |
|---|---|---|
| MSG-QT-01 | Xác nhận | Khóa tài khoản `<tên>`? Người dùng sẽ không đăng nhập được cho tới khi được mở khóa. |
| MSG-QT-02 | Xác nhận | Mở khóa tài khoản `<tên>`? Người dùng sẽ đăng nhập lại được. |
| MSG-QT-03 | Toast | Đã khóa tài khoản |
| MSG-QT-04 | Toast | Đã mở khóa tài khoản |
| MSG-QT-05 | Trống | Không tìm thấy tài khoản phù hợp |
| MSG-QT-06 | Trống | Không tìm thấy tài khoản (mã không tồn tại hoặc là Admin) |
