# Quy tắc nghiệp vụ (Business Rules) và Thông điệp (MSG)

Tài liệu ghi lại các quy tắc đã cài đặt trong prototype, cập nhật theo từng giai đoạn.

- Mã quy tắc: `BR-<nhóm>-<số>`. Mã thông điệp: `MSG-<nhóm>-<số>`.
- Bảng BR gồm 4 cột: **Mã | Use Case | Quy tắc | Màn hình áp dụng**.
- Bảng MSG gồm 4 cột: **Mã | Loại | Nội dung | Khi nào hiển thị**. Nội dung MSG phải khớp CHÍNH XÁC chữ trên giao diện
  (phần trong `<...>` là giá trị thay đổi theo dữ liệu).
- Mục 3 "Trường dữ liệu các form" liệt kê trường bắt buộc / không bắt buộc của từng form.

| Nhóm | Ý nghĩa | Giai đoạn |
|---|---|---|
| CHUNG | Quy tắc toàn hệ thống | GĐ1 |
| TK | Tài khoản: đăng nhập, đăng ký, quên mật khẩu, đăng xuất, thông tin cá nhân, đổi mật khẩu | GĐ2, GĐ3 |
| QT | Quản trị: Admin quản lý tài khoản người dùng | GĐ5a |
| LH | Lớp học: tạo, xem, sửa, kết thúc, mở lại lớp; thêm/gỡ học sinh | GĐ5b |
| HS | Hồ sơ học sinh của gia sư | GĐ5b |
| LK | Liên kết bằng link: link lớp, link hồ sơ, link phụ huynh; mở link và xác nhận | GĐ5b |
| ZL | Gửi qua Zalo (mô phỏng, một chiều) | GĐ5b |
| LD | Lịch dạy: xem lịch tổng hợp, dời, hủy, thêm buổi học bù | GĐ5c |
| BH | Buổi học: chi tiết buổi, nội dung đã dạy, tài liệu, nhận xét theo buổi | GĐ5c |
| DD | Điểm danh | GĐ5c |
| HT | Học tập (học sinh) và Con của tôi (phụ huynh): lớp, lịch, quá trình học – chỉ xem | GĐ5c |

---

## 1. Quy tắc nghiệp vụ (BR)

### 1.1. BR-CHUNG – Quy tắc toàn hệ thống

| Mã | Use Case | Quy tắc | Màn hình áp dụng |
|---|---|---|---|
| BR-CHUNG-01 | Tất cả | Mọi người dùng thường dùng MỘT tài khoản chung và MỘT giao diện; KHÔNG có nút chuyển vai trò. Menu tự hiện theo quan hệ suy ra từ dữ liệu: "Dạy học" khi đã tạo ≥ 1 lớp; "Học tập" khi tài khoản đã liên kết với hồ sơ học sinh đang ở trong ≥ 1 lớp; "Con của tôi" khi đã xác nhận liên kết ≥ 1 học sinh. "Trang chủ" và "Tài khoản" luôn hiện. | Menu bên trái (Sidebar) của người dùng thường |
| BR-CHUNG-02 | Tất cả | Nút "Tạo lớp" luôn hiện với mọi người dùng thường (không hiện với Admin). | Sidebar, Trang chủ (`/`) |
| BR-CHUNG-03 | Tất cả | Vào trang của nhóm menu mà tài khoản không có quan hệ tương ứng (Dạy học / Học tập / Con của tôi) → hiện trang 403 (MSG-CHUNG-01). Người dùng thường vào trang Admin → trang 403. | Trang 403 |
| BR-CHUNG-04 | Tất cả | Admin có giao diện riêng (`/admin/...`), chỉ có menu quản trị và tài khoản cá nhân; không có nút "Tạo lớp". Admin vào trang của người dùng thường → tự chuyển về `/admin`. | Toàn bộ khu vực `/admin` |
| BR-CHUNG-05 | Tất cả | Trường không bắt buộc bỏ trống → lưu `null` và hiển thị "Chưa cập nhật". | Thông tin cá nhân, Quản lý tài khoản (danh sách, chi tiết), Chi tiết lớp, Danh sách / Chi tiết hồ sơ học sinh |
| BR-CHUNG-06 | Tất cả | Trường không bắt buộc nếu có nhập vẫn phải đúng định dạng (vd SĐT, Năm sinh, Link học online). | Mọi form có trường không bắt buộc |
| BR-CHUNG-07 | Tất cả | Đường dẫn không tồn tại → trang không tìm thấy (MSG-CHUNG-02). | Trang 404 |
| BR-CHUNG-08 | Tất cả | Không có chức năng xóa lớp, xóa hồ sơ học sinh. "Gỡ" / "Kết thúc" chỉ đổi trạng thái, không xóa dữ liệu. | Lớp học, Hồ sơ học sinh, Link liên kết |
| BR-CHUNG-09 | Tất cả | Truy cập bản ghi (lớp, hồ sơ học sinh) của người khác qua đường dẫn → hiện "không tìm thấy" ngay trong giao diện (không lộ dữ liệu). | Chi tiết / Sửa lớp, Chi tiết / Sửa hồ sơ học sinh |

### 1.2. BR-TK – Tài khoản

| Mã | Use Case | Quy tắc | Màn hình áp dụng |
|---|---|---|---|
| BR-TK-01 | UC1 Quản lý tài khoản cá nhân | Họ tên bắt buộc, tối đa 50 ký tự. | Đăng ký, Thông tin cá nhân |
| BR-TK-02 | UC1 Quản lý tài khoản cá nhân | Tên đăng nhập bắt buộc, 4–30 ký tự, chỉ gồm chữ thường không dấu, số, dấu chấm, gạch dưới; không trùng. Không được sửa sau khi tạo. | Đăng ký, Thông tin cá nhân (chỉ hiển thị) |
| BR-TK-03 | UC1 Quản lý tài khoản cá nhân | Mật khẩu ≥ 8 ký tự, có cả chữ và số. Nhập lại mật khẩu phải khớp. | Đăng ký, Quên mật khẩu (bước 3), Đổi mật khẩu |
| BR-TK-04 | UC1 Quản lý tài khoản cá nhân | SĐT không bắt buộc; nếu nhập: 10 số, bắt đầu bằng 0, không trùng tài khoản khác. | Đăng ký, Thông tin cá nhân |
| BR-TK-05 | UC1 Quản lý tài khoản cá nhân | Tài khoản KHÔNG có Email (đã bỏ). Thông tin tài khoản gồm: Họ tên, Tên đăng nhập, SĐT, Mật khẩu. | Đăng ký, Thông tin cá nhân, Quản lý tài khoản (Admin) |
| BR-TK-06 | UC1 Quản lý tài khoản cá nhân | Bỏ trống SĐT → hiện cảnh báo vàng MSG-TK-06. | Đăng ký, Thông tin cá nhân (chế độ sửa) |
| BR-TK-07 | UC1 Quản lý tài khoản cá nhân | Đăng nhập bằng tên đăng nhập HOẶC SĐT + mật khẩu. Đang mở link liên kết `/lien-ket/<mã>` → đăng nhập (hoặc đăng ký rồi đăng nhập) xong quay lại ĐÚNG link đó (mọi tài khoản). Đang mở 1 trang bên trong khác → quay lại trang đó nếu thuộc đúng khu vực của tài khoản. Còn lại: Admin vào `/admin`, người dùng thường vào `/`. | Đăng nhập (`/dang-nhap`), Đăng ký (`/dang-ky`) |
| BR-TK-08 | UC1 Quản lý tài khoản cá nhân | Tài khoản bị khóa không đăng nhập được và không khôi phục mật khẩu được (MSG-TK-02). | Đăng nhập, Quên mật khẩu |
| BR-TK-09 | UC1 Quản lý tài khoản cá nhân | Quên mật khẩu: mã gửi về SĐT tài khoản; không có → SĐT phụ huynh đã liên kết; không có cả hai → không thể khôi phục (MSG-TK-10). | Quên mật khẩu (`/quen-mat-khau`) |
| BR-TK-10 | UC1 Quản lý tài khoản cá nhân | Mã OTP mô phỏng KHÔNG hiện trên giao diện; chỉ hiện SĐT đã che (vd `0935***333`). Mã demo cố định `123456`. "Gửi lại mã" chỉ hiện thông báo. | Quên mật khẩu (bước 2) |
| BR-TK-11 | UC1 Quản lý tài khoản cá nhân | Áp dụng cho MỌI tài khoản, kể cả Admin. Sửa Họ tên, SĐT theo BR-TK-01, 04; kiểm tra trùng bỏ qua chính tài khoản đang sửa. Đổi SĐT không cần OTP. "Hủy" trả lại giá trị cũ. | Thông tin cá nhân: `/tai-khoan` (người dùng thường), `/admin/tai-khoan-ca-nhan` (Admin) |
| BR-TK-12 | UC1 Quản lý tài khoản cá nhân | Áp dụng cho MỌI tài khoản, kể cả Admin. Mật khẩu hiện tại phải đúng; mật khẩu mới theo BR-TK-03 và khác mật khẩu hiện tại. Đổi xong vẫn giữ đăng nhập, xóa trắng form. | Đổi mật khẩu: `/doi-mat-khau` (người dùng thường), `/admin/doi-mat-khau` (Admin) |
| BR-TK-13 | UC1 Quản lý tài khoản cá nhân | Chưa đăng nhập → không vào được trang bên trong (chuyển về `/dang-nhap`, hiện MSG-TK-32 và ghi nhớ trang đang mở – BR-TK-07). Đã đăng nhập → không vào lại trang Đăng nhập/Đăng ký/Quên mật khẩu (chuyển vào trong). | Mọi trang |
| BR-TK-14 | UC1 Quản lý tài khoản cá nhân | Tài khoản bị khóa trong lúc đang đăng nhập → coi như đã đăng xuất (kể cả ở tab trình duyệt khác). | Mọi trang bên trong |
| BR-TK-15 | UC1 Quản lý tài khoản cá nhân | Đăng xuất nằm trong menu khi bấm avatar trên header. | Header |

### 1.3. BR-QT – Quản trị tài khoản

| Mã | Use Case | Quy tắc | Màn hình áp dụng |
|---|---|---|---|
| BR-QT-01 | UC3 Quản lý tài khoản người dùng | Chỉ Admin truy cập được. Tài khoản Admin do hệ thống tạo sẵn, không đăng ký được. | Khu vực `/admin` |
| BR-QT-02 | UC3 Quản lý tài khoản người dùng | Danh sách hiện mọi tài khoản trừ Admin, mới tạo xếp trước. Cột: Họ tên, Tên đăng nhập, SĐT, Ngày tạo, Trạng thái, Thao tác. SĐT trống hiện "Chưa cập nhật". Máy tính: bảng; điện thoại (< 768px): thẻ. | Quản lý tài khoản (`/admin/tai-khoan`) |
| BR-QT-03 | UC3 Quản lý tài khoản người dùng | Tìm kiếm theo họ tên, tên đăng nhập, SĐT; không phân biệt hoa thường, bỏ dấu tiếng Việt khi so sánh. | Quản lý tài khoản |
| BR-QT-04 | UC3 Quản lý tài khoản người dùng | Lọc trạng thái: Tất cả / Đang hoạt động / Đã khóa. Phân trang 10 tài khoản/trang. | Quản lý tài khoản |
| BR-QT-05 | UC3 Quản lý tài khoản người dùng | Chi tiết chỉ hiện thông tin tài khoản (Họ tên, Tên đăng nhập, SĐT, Ngày tạo, Trạng thái). Admin KHÔNG xem dữ liệu nghiệp vụ (lớp học, học sinh, học phí...). | Chi tiết tài khoản (`/admin/tai-khoan/:id`) |
| BR-QT-06 | UC3 Quản lý tài khoản người dùng | Mã tài khoản không tồn tại hoặc là tài khoản Admin → hiện "không tìm thấy" (MSG-QT-06). | Chi tiết tài khoản |
| BR-QT-07 | UC3 Quản lý tài khoản người dùng | Khóa/Mở khóa phải qua hộp xác nhận. Làm được ở cả danh sách và trang chi tiết. | Quản lý tài khoản, Chi tiết tài khoản |
| BR-QT-08 | UC3 Quản lý tài khoản người dùng | Khóa là khóa toàn bộ tài khoản (mọi quan hệ dạy/học/phụ huynh). Chỉ đổi trạng thái, KHÔNG xóa dữ liệu lớp học, học sinh... | Quản lý tài khoản, Chi tiết tài khoản |
| BR-QT-09 | UC3 Quản lý tài khoản người dùng | Tài khoản bị khóa đang đăng nhập → bị đăng xuất (BR-TK-14). Mở khóa → đăng nhập lại được bằng mật khẩu cũ. | Mọi trang bên trong |
| BR-QT-10 | UC3 Quản lý tài khoản người dùng | Tổng quan Admin hiện 3 số: Tổng tài khoản, Đang hoạt động, Đã khóa; bấm vào số → mở danh sách đã lọc sẵn trạng thái đó. | Tổng quan Admin (`/admin`) |

### 1.4. BR-LH – Lớp học

| Mã | Use Case | Quy tắc | Màn hình áp dụng |
|---|---|---|---|
| BR-LH-01 | UC4 Quản lý lớp học | Mọi người dùng thường tạo được lớp (nút "Tạo lớp" luôn hiện). Tạo lớp đầu tiên → menu "Dạy học" tự hiện. Tạo lớp xong tự tạo "Link tham gia lớp". | Tạo lớp (`/tao-lop`) |
| BR-LH-02 | UC4 Quản lý lớp học | Gia sư chỉ xem/sửa lớp do mình tạo. Lớp của gia sư khác → "không tìm thấy" (MSG-LH-12). | Danh sách, Chi tiết, Sửa lớp |
| BR-LH-03 | UC4 Quản lý lớp học | KHÔNG có loại lớp 1-1 / lớp ghép; lớp thêm bao nhiêu học sinh cũng được. | Tạo / Sửa lớp |
| BR-LH-04 | UC4 Quản lý lớp học | Bắt buộc: Tên lớp (tối đa 100 ký tự), Môn, Hình thức học phí, Mức phí, Ngày bắt đầu, Lịch cố định. Không bắt buộc: Ngày kết thúc dự kiến, Link học online, Ghi chú. | Tạo / Sửa lớp |
| BR-LH-05 | UC4 Quản lý lớp học | Hình thức học phí: Theo buổi / Theo tháng / Theo khóa. Mức phí là số nguyên ≥ 0, hiển thị dạng `150.000đ`. | Tạo / Sửa lớp, Danh sách lớp, Chi tiết lớp |
| BR-LH-06 | UC4 Quản lý lớp học | Ngày kết thúc dự kiến (nếu nhập) phải ≥ ngày bắt đầu. | Tạo / Sửa lớp |
| BR-LH-17 | UC4 Quản lý lớp học | Link học online (Google Meet, Zoom...) dành cho học sinh học online: không bắt buộc, chỉ cần dán đường link; nếu nhập phải bắt đầu bằng `http://` hoặc `https://`, không có khoảng trắng. Hiện ở chi tiết lớp dạng link bấm được (mở tab mới). | Tạo / Sửa lớp, Chi tiết lớp |
| BR-LH-07 | UC4 Quản lý lớp học | Lịch cố định: ít nhất 1 dòng; mỗi dòng gồm Thứ (Thứ 2 … Chủ nhật) + Giờ bắt đầu + Giờ kết thúc; giờ kết thúc phải sau giờ bắt đầu; các dòng trong cùng lớp không trùng giờ. | Tạo / Sửa lớp |
| BR-LH-08 | UC4 Quản lý lớp học | Lịch cố định của các lớp ĐANG HOẠT ĐỘNG của cùng 1 gia sư không được trùng giờ (cùng thứ và khoảng giờ giao nhau; giờ kết thúc lớp này = giờ bắt đầu lớp kia thì không tính là trùng). Trùng → báo lỗi MSG-LH-09, không lưu. | Tạo / Sửa lớp, Mở lại lớp |
| BR-LH-09 | UC4 Quản lý lớp học | Quy tắc tính phí khi vắng CHỈ hiện và CHỈ lưu khi hình thức là "Theo buổi". Vắng có phép và Vắng không phép, mỗi loại chọn: Không tính / Luôn tính / Chỉ tính khi vượt N buổi trong tháng (N nguyên 1–31, ô N chỉ hiện khi chọn lựa chọn này). Mặc định: Vắng có phép = Không tính, Vắng không phép = Luôn tính. | Tạo / Sửa lớp, Chi tiết lớp |
| BR-LH-10 | UC4 Quản lý lớp học | Danh sách lớp có 2 tab Đang dạy / Đã kết thúc; tìm theo tên lớp, môn. Mỗi lớp hiện: Tên, Môn, Lịch cố định (vd "Thứ 3, Thứ 5 &#124; 18:00-19:30"), Số học sinh đang trong lớp, Hình thức + mức học phí (vd "150.000đ/buổi"). | Lớp tôi dạy (`/day-hoc/lop`) |
| BR-LH-11 | UC4 Quản lý lớp học | Kết thúc lớp phải qua hộp xác nhận → trạng thái "Đã kết thúc", ngày kết thúc = hôm nay. Lớp đã kết thúc chỉ xem được: ẩn nút Sửa, Thêm học sinh, Gỡ, Thêm lại, khu vực link; link lớp không dùng được. | Chi tiết lớp (`/day-hoc/lop/:id`) |
| BR-LH-12 | UC4 Quản lý lớp học | Lớp đã kết thúc được MỞ LẠI (qua hộp xác nhận), vẫn kiểm tra trùng lịch theo BR-LH-08; hợp lệ → "Đang dạy", ngày kết thúc = trống, link lớp dùng lại được. | Chi tiết lớp |
| BR-LH-13 | UC4 Quản lý lớp học | "Thêm học sinh" (dành cho học sinh chưa có tài khoản): chọn nhiều hồ sơ có sẵn của gia sư (ẩn hồ sơ đã từng ở trong lớp) hoặc tạo hồ sơ mới ngay (chỉ bắt buộc Họ tên). Học sinh vào lớp NGAY. Học sinh có tài khoản tự vào lớp bằng link lớp (BR-LK-05). | Chi tiết lớp – tab Học sinh (hộp thoại Thêm học sinh) |
| BR-LH-14 | UC4 Quản lý lớp học | Mỗi học sinh trong lớp hiện Badge tài khoản: "Đã liên kết" (hồ sơ đã gắn tài khoản) / "Chưa liên kết tài khoản". Học sinh chưa liên kết có nút "Link liên kết tài khoản" (link hồ sơ – BR-LK-06). | Chi tiết lớp – tab Học sinh |
| BR-LH-15 | UC4 Quản lý lớp học | Gỡ khỏi lớp phải qua hộp xác nhận; chỉ đổi trạng thái thành "đã gỡ", không xóa dữ liệu. Học sinh đã gỡ hiện ở mục "Đã gỡ khỏi lớp" (thu gọn được) với nút "Thêm lại". | Chi tiết lớp – tab Học sinh |
| BR-LH-16 | UC4 Quản lý lớp học | Hồ sơ học sinh vẫn điểm danh, tính học phí được dù chưa có / chưa liên kết tài khoản. | Chi tiết lớp (các tab của GĐ5c, 5f) |

### 1.5. BR-HS – Hồ sơ học sinh

| Mã | Use Case | Quy tắc | Màn hình áp dụng |
|---|---|---|---|
| BR-HS-01 | UC5 Quản lý thông tin học sinh | Hồ sơ học sinh thuộc riêng gia sư tạo ra nó. Gia sư chỉ thấy hồ sơ của mình; hồ sơ của gia sư khác → "không tìm thấy" (MSG-HS-05). | Học sinh (`/day-hoc/hoc-sinh`), Chi tiết, Sửa hồ sơ |
| BR-HS-02 | UC5 Quản lý thông tin học sinh | Bắt buộc: Họ tên (tối đa 50 ký tự). Không bắt buộc: Năm sinh (1950 đến năm hiện tại), Trường, Lớp/khối, SĐT học sinh, Tên phụ huynh, SĐT phụ huynh, Ghi chú. Thêm hồ sơ xong tự tạo link hồ sơ + link phụ huynh. | Thêm / Sửa hồ sơ, Thêm học sinh (tạo hồ sơ mới) |
| BR-HS-03 | UC5 Quản lý thông tin học sinh | SĐT học sinh, SĐT phụ huynh nếu nhập phải đúng định dạng (10 số, bắt đầu bằng 0); KHÔNG kiểm tra trùng. | Thêm / Sửa hồ sơ, Thêm học sinh |
| BR-HS-04 | UC5 Quản lý thông tin học sinh | Danh sách: tìm theo họ tên, SĐT (học sinh hoặc phụ huynh; không phân biệt hoa thường, bỏ dấu); lọc theo lớp. Cột: Họ tên, Lớp/khối, Các lớp đang học (lớp đang dạy của gia sư này mà học sinh chưa bị gỡ), Tài khoản, Số phụ huynh đã liên kết. Máy tính: bảng; điện thoại: thẻ. | Học sinh (`/day-hoc/hoc-sinh`) |
| BR-HS-05 | UC5 Quản lý thông tin học sinh | Chi tiết hồ sơ hiện: thông tin hồ sơ; các lớp đang học và đã gỡ; tài khoản học sinh (tên đăng nhập đã liên kết, hoặc "Chưa liên kết" + nút xem link liên kết tài khoản); phụ huynh đã liên kết (họ tên, tên đăng nhập); khu vực "Link cho phụ huynh". | Chi tiết hồ sơ (`/day-hoc/hoc-sinh/:id`) |
| BR-HS-06 | UC5 Quản lý thông tin học sinh | Một hồ sơ liên kết được với nhiều phụ huynh; một phụ huynh liên kết được nhiều con. Mỗi tài khoản chỉ gắn với tối đa 1 hồ sơ của mỗi gia sư. | Chi tiết hồ sơ, Mở link |
| BR-HS-07 | UC5 Quản lý thông tin học sinh | Tên phụ huynh / SĐT phụ huynh trong hồ sơ chỉ là thông tin gia sư ghi lại (dùng để gợi ý SĐT khi gửi Zalo), KHÔNG phải liên kết tài khoản phụ huynh. | Thêm / Sửa hồ sơ, Chi tiết hồ sơ |
| BR-HS-08 | UC5 Quản lý thông tin học sinh | "Con của tôi" của phụ huynh: các hồ sơ gắn cùng 1 tài khoản học sinh gộp thành 1 con; hồ sơ chưa có tài khoản thì mỗi hồ sơ là 1 con. (Màn hình làm ở GĐ5c.) | Con của tôi (GĐ5c) |

### 1.6. BR-LK – Liên kết bằng link

| Mã | Use Case | Quy tắc | Màn hình áp dụng |
|---|---|---|---|
| BR-LK-01 | UC5 Quản lý thông tin học sinh | Liên kết CHỈ bằng link. KHÔNG có mời bằng tên đăng nhập/SĐT, KHÔNG có mục "Lời mời liên kết", KHÔNG có icon thư trên header. | Toàn hệ thống |
| BR-LK-02 | UC5 Quản lý thông tin học sinh | Có 3 loại link: Link lớp (mỗi lớp 1 link chung cho học sinh mới), Link hồ sơ (mỗi hồ sơ chưa liên kết tài khoản 1 link riêng), Link phụ huynh (mỗi hồ sơ 1 link cho phụ huynh). Đường dẫn dạng `/lien-ket/<mã 8 ký tự>`. | Chi tiết lớp, Tab Học sinh, Chi tiết hồ sơ |
| BR-LK-03 | UC5 Quản lý thông tin học sinh | Mỗi lớp / hồ sơ chỉ có 1 link, dùng nhiều lần, không hết hạn, KHÔNG có chức năng tạo lại link. Link được tự tạo khi tạo lớp / tạo hồ sơ (dữ liệu cũ chưa có link thì có nút "Tạo link" để tạo 1 lần). Link hồ sơ tự hết tác dụng sau khi hồ sơ đã gắn tài khoản. | Khu vực link (lớp, hồ sơ, phụ huynh) |
| BR-LK-04 | UC5 Quản lý thông tin học sinh | Mỗi khu vực link có: ô hiện link, nút "Sao chép link", "Gửi qua Zalo" (BR-ZL). | Khu vực link |
| BR-LK-05 | UC2 Xác nhận liên kết | Link lớp: hiện "`<Gia sư>` mời bạn tham gia lớp `<tên lớp>`" + môn, lịch. Chặn khi: chính gia sư của lớp mở; tài khoản đã là học sinh đang học lớp này. Xác nhận → dùng lại hồ sơ của tài khoản với gia sư này (nếu có), chưa có thì tạo hồ sơ mới từ tài khoản (họ tên, SĐT); đang bị gỡ khỏi lớp thì thêm lại; chưa ở trong lớp thì thêm vào. Chuyển tới "Lớp tôi học"; menu "Học tập" tự hiện. | Mở link (`/lien-ket/:code`) |
| BR-LK-06 | UC2 Xác nhận liên kết | Link hồ sơ: hiện "`<Gia sư>` mời bạn liên kết tài khoản với hồ sơ học sinh `<tên hồ sơ>`" + các lớp đang học của hồ sơ. Chặn khi: chính gia sư mở; hồ sơ đã liên kết (với tài khoản này hoặc tài khoản khác); tài khoản đã có hồ sơ khác với gia sư này. Xác nhận → gắn tài khoản vào hồ sơ, link hồ sơ tự hết hiệu lực; tài khoản xem được mọi lớp đang học của hồ sơ. | Mở link |
| BR-LK-07 | UC2 Xác nhận liên kết | Link phụ huynh: hiện "Liên kết để theo dõi việc học của `<tên học sinh>` (gia sư `<tên>`)". Chặn khi: tài khoản chính là học sinh của hồ sơ; đã liên kết với hồ sơ này rồi. Xác nhận → thêm liên kết phụ huynh – học sinh; menu "Con của tôi" tự hiện. | Mở link |
| BR-LK-08 | UC2 Xác nhận liên kết | Link không tồn tại / link hồ sơ đã dùng xong / link lớp của lớp đã kết thúc → MSG-LK-01. Tài khoản Admin mở link → MSG-LK-02 (không dùng được). | Mở link |
| BR-LK-09 | UC2 Xác nhận liên kết | Người mở link phải đăng nhập; chưa đăng nhập → chuyển tới Đăng nhập, đăng nhập (hoặc đăng ký rồi đăng nhập) xong quay lại đúng link (BR-TK-07). Trang có "Không phải bạn?" để đăng xuất và đăng nhập tài khoản khác. Phải bấm Xác nhận mới liên kết; "Hủy" về Trang chủ, không thay đổi gì. | Mở link, Đăng nhập, Đăng ký |
| BR-LK-10 | UC2 Xác nhận liên kết | Link không cấp quyền gì cho tới khi người dùng đăng nhập và bấm Xác nhận. (Prototype lưu dữ liệu trong trình duyệt nên link chỉ mở được trên cùng máy, cùng trình duyệt.) | Mở link |

### 1.7. BR-ZL – Gửi qua Zalo

| Mã | Use Case | Quy tắc | Màn hình áp dụng |
|---|---|---|---|
| BR-ZL-01 | UC16 Gửi thông báo qua Zalo | Chỉ mô phỏng gửi MỘT CHIỀU, không chat, không gửi thật. | Hộp thoại Gửi qua Zalo |
| BR-ZL-02 | UC16 Gửi thông báo qua Zalo | Nhập SĐT người nhận (bắt buộc, 10 số bắt đầu bằng 0). Gợi ý sẵn SĐT học sinh / SĐT phụ huynh ghi trong hồ sơ (nếu có) để bấm chọn nhanh; link phụ huynh ưu tiên SĐT phụ huynh. | Hộp thoại Gửi qua Zalo (link hồ sơ, link phụ huynh) |
| BR-ZL-03 | UC16 Gửi thông báo qua Zalo | Hiện xem trước nội dung tin nhắn có kèm link (MSG-ZL-04). | Hộp thoại Gửi qua Zalo |
| BR-ZL-04 | UC16 Gửi thông báo qua Zalo | Bấm Gửi → lưu bảng `zaloMessages` {id, tutorId, toPhone, toName, type, content, sentAt} (toName lấy theo gợi ý nếu SĐT trùng, không thì trống) và báo MSG-ZL-03. | Hộp thoại Gửi qua Zalo |

### 1.8. BR-LD – Lịch dạy (buổi học theo lịch, dời, hủy, học bù)

| Mã | Use Case | Quy tắc | Màn hình áp dụng |
|---|---|---|---|
| BR-LD-01 | UC6 (6.1 Xem lịch dạy) | Buổi học theo lịch cố định được TỰ SUY RA từ lịch cố định của lớp: từ ngày bắt đầu lớp; lớp đã kết thúc thì tới ngày kết thúc. Không thiết lập lịch cố định ở màn hình Lịch (chỉ ở form Lớp học). | Lịch dạy (`/day-hoc/lich`), Tab Buổi học của lớp |
| BR-LD-02 | UC6 (6.1 Xem lịch dạy) | Lịch dạy tổng hợp mọi lớp của gia sư theo tuần (Thứ 2 – Chủ nhật), lọc theo lớp. Máy tính (≥ 768px): dạng LƯỚI GIỜ giống Google Calendar – 7 cột ngày, hàng theo giờ, mỗi buổi là 1 ô đặt đúng giờ, mỗi lớp 1 màu (có chú thích màu), buổi hủy màu xám gạch ngang, buổi bù viền nét đứt, có đường đỏ giờ hiện tại. Điện thoại: dạng danh sách theo ngày. Mỗi buổi hiện "Buổi `<số>`" (BR-LD-09) và nhãn Đã dời / Đã hủy / Học bù. Bấm buổi → chi tiết buổi. | Lịch dạy (`/day-hoc/lich`) |
| BR-LD-10 | UC4 Quản lý lớp học | Tab "Buổi học" của lớp xem theo tháng, sắp xếp thời gian GIẢM DẦN (buổi mới nhất lên trước), mỗi buổi ghi "Buổi `<số>`" kèm số có mặt / tổng số đã điểm danh, "Chưa điểm danh" (đã tới ngày) hoặc "Sắp tới". Quá trình học của học sinh / phụ huynh cũng sắp giảm dần và ghi số buổi. | Chi tiết lớp – tab Buổi học, Chi tiết lớp tôi học, Quá trình học tập |
| BR-LD-03 | UC6 (6.2 Dời buổi học) | Chỉ dời được buổi chưa hủy, chưa điểm danh, của lớp đang dạy. Nhập ngày mới, giờ bắt đầu, giờ kết thúc (bắt buộc), lý do (không bắt buộc). Thời gian mới phải khác thời gian hiện tại. Buổi đã dời hiện "Dời từ `<ngày giờ gốc>`". | Chi tiết buổi (`/day-hoc/buoi/:id`) |
| BR-LD-04 | UC6 (6.3 Hủy lịch học) | Chỉ hủy được buổi chưa hủy, chưa điểm danh, của lớp đang dạy; phải qua hộp xác nhận, lý do không bắt buộc. Buổi đã hủy: không điểm danh, không tính học phí, không hoàn tác. | Chi tiết buổi |
| BR-LD-05 | UC6 (6.4 Thêm buổi học) | Thêm buổi học bù cho lớp đang dạy: chọn lớp (ở Lịch dạy), ngày, giờ bắt đầu, giờ kết thúc (bắt buộc), ghi chú (không bắt buộc). Buổi bù tính học phí theo điểm danh như buổi thường. | Lịch dạy, Chi tiết lớp – tab Buổi học |
| BR-LD-06 | UC6 (6.2, 6.4) | Ngày học (dời / bù) không được trước ngày bắt đầu lớp; giờ kết thúc phải sau giờ bắt đầu; không được trùng giờ với buổi học chưa hủy khác của cùng gia sư trong ngày đó (MSG-LD-05). | Hộp thoại Dời buổi / Thêm buổi học bù |
| BR-LD-07 | UC16 Gửi thông báo qua Zalo | Sau khi dời / hủy / thêm buổi bù: hiện hộp "Gửi qua Zalo" với nội dung soạn sẵn (có link học online nếu lớp có) và gợi ý SĐT học sinh, phụ huynh của lớp; gia sư có thể "Không gửi". | Hộp thoại sau khi dời / hủy / thêm buổi bù |
| BR-LD-08 | UC6 (6.1 Xem lịch dạy) | Lịch học của học sinh / phụ huynh chỉ gồm các lớp trong phạm vi của mình, có hiện buổi dời / hủy / học bù (BR-HT). | Lịch học, Lịch học của con |
| BR-LD-09 | UC6 (6.1 Xem lịch dạy) | Số buổi ("Buổi 1, Buổi 2...") đánh theo thứ tự thời gian từ ngày bắt đầu lớp, tính cả buổi học bù; buổi đã hủy KHÔNG được đánh số (các buổi sau lùi số lại). Số buổi hiện ở lịch dạy, tab Buổi học, chi tiết buổi, quá trình học. | Lịch dạy, Chi tiết lớp, Chi tiết buổi, Xem buổi (HS/PH) |

### 1.9. BR-BH – Buổi học (chi tiết buổi, nội dung, tài liệu, nhận xét)

| Mã | Use Case | Quy tắc | Màn hình áp dụng |
|---|---|---|---|
| BR-BH-01 | UC7 (7.1 Xem chi tiết buổi học) | Chi tiết buổi gồm: thời gian, trạng thái (đã dời / đã hủy / học bù), link học online, điểm danh, nội dung đã dạy, tài liệu, nhận xét theo buổi, bài tập gắn buổi (GĐ5d). Gia sư chỉ xem được buổi của lớp mình; buổi không tồn tại / của gia sư khác → "không tìm thấy". | Chi tiết buổi (`/day-hoc/buoi/:id`) |
| BR-BH-02 | UC7 (7.1) | Lớp đã kết thúc hoặc buổi đã hủy → chỉ xem. Buổi chưa tới ngày học → chưa được điểm danh, ghi nội dung, nhận xét (vẫn tải tài liệu lên trước được). | Chi tiết buổi |
| BR-BH-03 | UC7 (7.2 Cập nhật nội dung buổi học) | Ghi / sửa "Nội dung đã dạy" (không bắt buộc, tối đa 2000 ký tự). | Chi tiết buổi |
| BR-BH-04 | UC7 (7.3 Đăng tài liệu) | Tải lên tài liệu cho buổi, mỗi lần 1 tệp, tối đa 1 MB (bản demo lưu trong trình duyệt). Mọi người xem được buổi đều tải xuống được. | Chi tiết buổi, Xem buổi học (HS/PH) |
| BR-BH-05 | UC7 (7.4 Xóa tài liệu) | Xóa tài liệu phải qua hộp xác nhận. | Chi tiết buổi |
| BR-BH-06 | UC7 (7.1) | Nhận xét theo buổi: mỗi học sinh 1 nhận xét / buổi (tối đa 1000 ký tự); để trống = không có nhận xét. Nhận xét đã lưu gửi được qua Zalo (gợi ý SĐT học sinh / phụ huynh của học sinh đó) hoặc tải về máy (tệp .txt gồm nhận xét cả buổi). | Chi tiết buổi – Nhận xét theo buổi |
| BR-BH-07 | UC7 (7.1) | Học sinh / phụ huynh chỉ thấy nhận xét và điểm danh của CHÍNH học sinh đó, không thấy của bạn khác. | Xem buổi học (HS/PH) |

### 1.10. BR-DD – Điểm danh

| Mã | Use Case | Quy tắc | Màn hình áp dụng |
|---|---|---|---|
| BR-DD-01 | UC8 (8.1 Điểm danh học sinh) | 3 trạng thái: Có mặt / Vắng có phép / Vắng không phép. Chỉ gia sư điểm danh; học sinh, phụ huynh chỉ xem. | Chi tiết buổi – Điểm danh |
| BR-DD-02 | UC8 (8.1) | Chỉ điểm danh buổi chưa hủy, đã tới ngày học, của lớp đang dạy. Phải điểm danh đủ mọi học sinh mới lưu (có nút "Tất cả có mặt"). | Chi tiết buổi – Điểm danh |
| BR-DD-03 | UC8 (8.1) | Danh sách điểm danh: học sinh đang trong lớp + học sinh đã được điểm danh ở buổi đó (vẫn giữ khi sau này bị gỡ khỏi lớp). Hồ sơ chưa liên kết tài khoản vẫn điểm danh được. | Chi tiết buổi – Điểm danh |
| BR-DD-04 | UC8 (8.2 Cập nhật điểm danh) | Gia sư sửa được điểm danh đã lưu (khi lớp còn đang dạy). Buổi đã điểm danh không dời / hủy được nữa. | Chi tiết buổi – Điểm danh |

### 1.11. BR-HT – Học tập và Con của tôi (chỉ xem)

| Mã | Use Case | Quy tắc | Màn hình áp dụng |
|---|---|---|---|
| BR-HT-01 | UC6 (6.1), UC7 (7.1) | "Lớp tôi học": các lớp mà hồ sơ đã gắn với tài khoản đang học (chưa bị gỡ), gồm cả lớp đã kết thúc để xem lại. Mỗi lớp hiện gia sư, môn, lịch cố định, nút "Vào học online" (khi lớp đang dạy và có link học online). | Lớp tôi học (`/hoc-tap/lop`) |
| BR-HT-02 | UC7 (7.1) | Chi tiết lớp tôi học: các buổi theo tháng, điểm danh của mình từng buổi, dấu "Có nhận xét", tổng số Có mặt / Vắng có phép / Vắng không phép trong tháng. Lớp không thuộc phạm vi → "không tìm thấy". | Chi tiết lớp tôi học (`/hoc-tap/lop/:id`) |
| BR-HT-03 | UC6 (6.1) | "Lịch học" / "Lịch học của con": lịch theo tuần các lớp trong phạm vi, có buổi dời / hủy / bù và trạng thái điểm danh. | Lịch học (`/hoc-tap/lich`), Lịch học của con (`/con/lich`) |
| BR-HT-04 | UC7 (7.1) | Xem buổi học (HS/PH): điểm danh, nhận xét của gia sư (của chính học sinh đó), nội dung đã dạy, tài liệu (tải xuống), link học online. Buổi không thuộc phạm vi → "không tìm thấy". | Xem buổi (`/hoc-tap/buoi/:id`, `/con/buoi/:id`) |
| BR-HT-05 | UC2 Xác nhận liên kết | "Con của tôi" có bộ chọn con (BR-HS-08); con đang chọn giữ trên đường dẫn (`?con=`). Phụ huynh chỉ thấy lớp của con đã liên kết. | Lịch học của con, Quá trình học tập (`/con/qua-trinh`) |
| BR-HT-06 | UC7 (7.1) | "Quá trình học tập": chọn con → chọn lớp (nếu con học nhiều lớp) → thông tin lớp + các buổi theo tháng như BR-HT-02. | Quá trình học tập |

---

## 2. Thông điệp (MSG)

### 2.1. MSG-CHUNG

| Mã | Loại | Nội dung | Khi nào hiển thị |
|---|---|---|---|
| MSG-CHUNG-01 | Trang lỗi | Bạn không có quyền truy cập trang này | Vào trang không đủ quyền (BR-CHUNG-03) |
| MSG-CHUNG-02 | Trang lỗi | Không tìm thấy trang | Đường dẫn không tồn tại (BR-CHUNG-07) |

### 2.2. MSG-TK – Tài khoản

| Mã | Loại | Nội dung | Khi nào hiển thị |
|---|---|---|---|
| MSG-TK-01 | Lỗi | Tên đăng nhập/SĐT hoặc mật khẩu không đúng. | Đăng nhập: không tìm thấy tài khoản hoặc sai mật khẩu |
| MSG-TK-02 | Lỗi | Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên qua email admin@sogiasu.vn. | Đăng nhập đúng mật khẩu nhưng tài khoản bị khóa; Quên mật khẩu (bước 1) với tài khoản bị khóa |
| MSG-TK-03 | Lỗi | Tên đăng nhập đã được sử dụng. | Đăng ký: tên đăng nhập trùng |
| MSG-TK-04 | Lỗi | Số điện thoại đã được sử dụng bởi tài khoản khác. | Đăng ký / Thông tin cá nhân: SĐT trùng |
| MSG-TK-06 | Cảnh báo | Nếu không nhập số điện thoại, sau này bạn chỉ khôi phục được mật khẩu qua số điện thoại của phụ huynh đã liên kết. | Đăng ký / Thông tin cá nhân (chế độ sửa): ô SĐT đang trống |
| MSG-TK-07 | Thành công | Đăng ký thành công! Vui lòng đăng nhập để bắt đầu sử dụng. | Trang Đăng nhập, ngay sau khi đăng ký xong |
| MSG-TK-08 | Thông tin | Mã xác thực đã được gửi tới số `<SĐT che>`. / Mã xác thực đã được gửi tới số `<SĐT che>` (số của phụ huynh `<tên>`). | Quên mật khẩu bước 2 (câu thứ hai khi gửi tới SĐT phụ huynh) |
| MSG-TK-09 | Lỗi | Mã xác thực không đúng. | Quên mật khẩu bước 2: nhập đủ 6 số nhưng sai mã |
| MSG-TK-10 | Lỗi | Không thể khôi phục mật khẩu: tài khoản chưa có số điện thoại và chưa liên kết với phụ huynh nào có số điện thoại. | Quên mật khẩu bước 1: không có SĐT nào để gửi mã |
| MSG-TK-11 | Thành công | Đặt lại mật khẩu thành công. Vui lòng đăng nhập bằng mật khẩu mới. | Trang Đăng nhập, ngay sau khi đặt lại mật khẩu |
| MSG-TK-12 | Toast | Đã lưu thông tin cá nhân | Thông tin cá nhân: lưu thành công |
| MSG-TK-13 | Lỗi | Mật khẩu hiện tại không đúng. | Đổi mật khẩu: nhập sai mật khẩu hiện tại |
| MSG-TK-14 | Lỗi | Mật khẩu mới phải khác mật khẩu hiện tại. | Đổi mật khẩu: mật khẩu mới trùng mật khẩu hiện tại |
| MSG-TK-15 | Toast | Đã đổi mật khẩu | Đổi mật khẩu: lưu thành công |
| MSG-TK-16 | Lỗi | Vui lòng nhập họ tên. | Đăng ký / Thông tin cá nhân: bỏ trống Họ tên |
| MSG-TK-17 | Lỗi | Họ tên tối đa 50 ký tự. | Họ tên dài hơn 50 ký tự |
| MSG-TK-18 | Lỗi | Vui lòng nhập tên đăng nhập. | Đăng ký: bỏ trống Tên đăng nhập |
| MSG-TK-19 | Lỗi | Tên đăng nhập 4-30 ký tự, chỉ gồm chữ thường không dấu, số, dấu chấm (.) và gạch dưới (_). | Đăng ký: tên đăng nhập sai định dạng |
| MSG-TK-20 | Lỗi | Vui lòng nhập mật khẩu. | Đăng nhập / Đăng ký / Quên mật khẩu bước 3 / Đổi mật khẩu (ô mật khẩu mới): bỏ trống |
| MSG-TK-21 | Lỗi | Mật khẩu phải có ít nhất 8 ký tự, gồm cả chữ và số. | Mật khẩu (mới) sai quy tắc BR-TK-03 |
| MSG-TK-22 | Lỗi | Vui lòng nhập lại mật khẩu. | Bỏ trống ô Nhập lại mật khẩu |
| MSG-TK-23 | Lỗi | Mật khẩu nhập lại không khớp. | Nhập lại mật khẩu khác mật khẩu (mới) |
| MSG-TK-24 | Lỗi | Số điện thoại phải gồm 10 chữ số và bắt đầu bằng số 0. | SĐT sai định dạng |
| MSG-TK-26 | Lỗi | Vui lòng nhập tên đăng nhập hoặc số điện thoại. | Đăng nhập / Quên mật khẩu bước 1: bỏ trống ô tài khoản |
| MSG-TK-27 | Lỗi | Không tìm thấy tài khoản với tên đăng nhập/SĐT này. | Quên mật khẩu bước 1: không có tài khoản khớp |
| MSG-TK-28 | Lỗi | Vui lòng nhập đủ 6 chữ số. | Quên mật khẩu bước 2: mã chưa đủ 6 số |
| MSG-TK-29 | Thành công | Đã gửi lại mã xác thực tới số `<SĐT che>`. | Quên mật khẩu bước 2: bấm "Gửi lại mã" |
| MSG-TK-30 | Lỗi | Vui lòng nhập mật khẩu hiện tại. | Đổi mật khẩu: bỏ trống mật khẩu hiện tại |
| MSG-TK-31 | Toast | Bạn đã đăng xuất | Bấm Đăng xuất trong menu avatar |
| MSG-TK-32 | Thông tin | Vui lòng đăng nhập để tiếp tục. / Vui lòng đăng nhập (hoặc đăng ký tài khoản) để mở link liên kết. | Trang Đăng nhập khi bị chuyển tới từ 1 trang bên trong (khác Trang chủ) lúc chưa đăng nhập (câu thứ hai khi đang mở link liên kết) |

### 2.3. MSG-QT – Quản trị

| Mã | Loại | Nội dung | Khi nào hiển thị |
|---|---|---|---|
| MSG-QT-01 | Xác nhận | Khóa tài khoản `<tên>`? Người dùng sẽ không đăng nhập được cho tới khi được mở khóa. | Bấm "Khóa" (danh sách) hoặc "Khóa tài khoản" (chi tiết) |
| MSG-QT-02 | Xác nhận | Mở khóa tài khoản `<tên>`? Người dùng sẽ đăng nhập lại được. | Bấm "Mở khóa" (danh sách) hoặc "Mở khóa tài khoản" (chi tiết) |
| MSG-QT-03 | Toast | Đã khóa tài khoản | Xác nhận khóa thành công |
| MSG-QT-04 | Toast | Đã mở khóa tài khoản | Xác nhận mở khóa thành công |
| MSG-QT-05 | Trống | Không tìm thấy tài khoản phù hợp (mô tả: Thử đổi từ khóa tìm kiếm hoặc bộ lọc trạng thái.) | Danh sách tài khoản: không có kết quả theo tìm kiếm/bộ lọc |
| MSG-QT-06 | Trống | Không tìm thấy tài khoản (mô tả: Tài khoản không tồn tại hoặc đường dẫn không đúng.) | Chi tiết tài khoản: mã không tồn tại hoặc là tài khoản Admin |

### 2.4. MSG-LH – Lớp học

| Mã | Loại | Nội dung | Khi nào hiển thị |
|---|---|---|---|
| MSG-LH-01 | Lỗi | Vui lòng nhập tên lớp. | Tạo / Sửa lớp: bỏ trống Tên lớp |
| MSG-LH-02 | Lỗi | Tên lớp tối đa 100 ký tự. | Tên lớp dài hơn 100 ký tự |
| MSG-LH-03 | Lỗi | Vui lòng nhập môn học. | Bỏ trống Môn học |
| MSG-LH-04 | Lỗi | Vui lòng nhập mức phí. | Bỏ trống Mức phí |
| MSG-LH-05 | Lỗi | Vui lòng chọn ngày bắt đầu. | Bỏ trống Ngày bắt đầu |
| MSG-LH-06 | Lỗi | Ngày kết thúc dự kiến phải từ ngày bắt đầu trở đi. | Ngày kết thúc dự kiến < Ngày bắt đầu |
| MSG-LH-07 | Lỗi | Vui lòng thêm ít nhất 1 buổi trong lịch cố định. | Lịch cố định không có dòng nào |
| MSG-LH-08 | Lỗi | Dòng `<số>`: Vui lòng chọn giờ bắt đầu và giờ kết thúc. / Dòng `<số>`: Giờ kết thúc phải sau giờ bắt đầu. / Dòng `<số>`: Trùng giờ với dòng `<số>`. | Dòng lịch thiếu giờ / giờ kết thúc không sau giờ bắt đầu / trùng giờ với dòng khác của cùng lớp |
| MSG-LH-09 | Lỗi | Trùng lịch với lớp `<tên lớp>` (`<thứ>`, `<giờ bắt đầu>`-`<giờ kết thúc>`). | Lưu lớp có lịch trùng lớp đang dạy khác của mình |
| MSG-LH-10 | Lỗi | Số buổi N phải là số nguyên từ 1 đến 31. | Chọn "Chỉ tính khi vượt N buổi trong tháng" nhưng N sai |
| MSG-LH-30 | Lỗi | Link học online phải bắt đầu bằng http:// hoặc https:// và không có khoảng trắng. | Link học online sai định dạng |
| MSG-LH-11 | Toast | Đã tạo lớp `<tên lớp>` / Đã lưu thay đổi lớp `<tên lớp>` | Tạo lớp / Sửa lớp thành công |
| MSG-LH-12 | Trống | Không tìm thấy lớp học (mô tả: Lớp không tồn tại hoặc không thuộc về bạn.) | Mở chi tiết / sửa lớp không tồn tại hoặc của gia sư khác |
| MSG-LH-13 | Trống | Lớp đã kết thúc (mô tả: Lớp đã kết thúc chỉ xem được. Mở lại lớp nếu muốn sửa.) | Vào trang Sửa của lớp đã kết thúc |
| MSG-LH-14 | Xác nhận | Kết thúc lớp `<tên lớp>`? Lớp sẽ chỉ xem được, không sửa, thêm hay gỡ học sinh được nữa. Bạn có thể mở lại lớp sau. | Bấm "Kết thúc lớp" |
| MSG-LH-15 | Toast | Đã kết thúc lớp `<tên lớp>` | Xác nhận kết thúc lớp |
| MSG-LH-16 | Xác nhận | Mở lại lớp `<tên lớp>`? Lớp sẽ trở lại trạng thái đang dạy. | Bấm "Mở lại lớp" |
| MSG-LH-17 | Lỗi | Không thể mở lại lớp. `<nội dung MSG-LH-09>` Hãy sửa lịch của lớp đang dạy bị trùng trước. | Mở lại lớp nhưng lịch trùng lớp đang dạy khác |
| MSG-LH-18 | Toast | Đã mở lại lớp `<tên lớp>` | Mở lại lớp thành công |
| MSG-LH-19 | Thông tin | Lớp đã kết thúc nên chỉ xem được. Bấm "Mở lại lớp" nếu muốn tiếp tục dạy. | Chi tiết lớp đã kết thúc |
| MSG-LH-20 | Trống | Chưa có lớp đang dạy (mô tả: Tạo lớp để bắt đầu quản lý học sinh, lịch dạy và học phí.) / Chưa có lớp đã kết thúc | Danh sách lớp: tab không có lớp nào |
| MSG-LH-21 | Trống | Không tìm thấy lớp phù hợp (mô tả: Thử đổi từ khóa tìm kiếm.) | Danh sách lớp: tìm không có kết quả |
| MSG-LH-22 | Trống | Sẽ làm ở giai đoạn `<giai đoạn>` (mô tả: Chức năng "`<tên tab>`" của lớp đang được xây dựng.) | Tab Buổi học / Bài tập / Học phí của lớp (chưa làm) |
| MSG-LH-23 | Trống | Lớp chưa có học sinh (mô tả: Gửi link tham gia lớp, hoặc thêm học sinh từ hồ sơ có sẵn / tạo hồ sơ mới.) | Tab Học sinh: lớp chưa có ai |
| MSG-LH-24 | Toast | Đã thêm `<N>` học sinh vào lớp. | Thêm học sinh thành công (chọn hồ sơ có sẵn: N = số hồ sơ đã chọn; tạo hồ sơ mới: N = 1) |
| MSG-LH-25 | Thông tin | Không còn hồ sơ nào để thêm. Hãy chuyển sang "Tạo hồ sơ mới". | Hộp thoại Thêm học sinh: mọi hồ sơ đã ở trong lớp |
| MSG-LH-26 | Xác nhận | Gỡ `<tên học sinh>` khỏi lớp `<tên lớp>`? Dữ liệu của học sinh vẫn được giữ lại, bạn có thể thêm lại sau. | Bấm "Gỡ khỏi lớp" |
| MSG-LH-27 | Toast | Đã gỡ `<tên học sinh>` khỏi lớp | Xác nhận gỡ |
| MSG-LH-28 | Toast | Đã thêm lại `<tên học sinh>` vào lớp | Bấm "Thêm lại" |

### 2.5. MSG-HS – Hồ sơ học sinh

| Mã | Loại | Nội dung | Khi nào hiển thị |
|---|---|---|---|
| MSG-HS-01 | Lỗi | Năm sinh phải từ 1950 đến `<năm hiện tại>`. | Năm sinh sai |
| MSG-HS-02 | Toast | Đã thêm hồ sơ học sinh | Thêm hồ sơ thành công (trang Thêm hồ sơ) |
| MSG-HS-03 | Toast | Đã lưu hồ sơ học sinh | Sửa hồ sơ thành công |
| MSG-HS-04 | Trống | Chưa có hồ sơ học sinh (mô tả: Thêm hồ sơ học sinh để đưa vào lớp, điểm danh và tính học phí.) | Danh sách học sinh trống |
| MSG-HS-05 | Trống | Không tìm thấy hồ sơ học sinh (mô tả: Hồ sơ không tồn tại hoặc không thuộc về bạn.) | Mở chi tiết / sửa hồ sơ không tồn tại hoặc của gia sư khác |
| MSG-HS-06 | Trống | Không tìm thấy học sinh phù hợp (mô tả: Thử đổi từ khóa hoặc bộ lọc lớp.) | Danh sách học sinh: tìm / lọc không có kết quả |
| MSG-HS-07 | Thông tin | Chưa có phụ huynh nào liên kết. | Chi tiết hồ sơ: chưa có phụ huynh liên kết |
| MSG-HS-08 | Thông tin | Gửi link cho học sinh để gắn tài khoản vào đúng hồ sơ này. | Chi tiết hồ sơ: hồ sơ chưa liên kết tài khoản |

Lỗi Họ tên và SĐT của hồ sơ dùng lại MSG-TK-16, MSG-TK-17, MSG-TK-24.

### 2.6. MSG-LK – Liên kết bằng link

| Mã | Loại | Nội dung | Khi nào hiển thị |
|---|---|---|---|
| MSG-LK-01 | Lỗi | Link không hợp lệ hoặc đã hết hiệu lực. (kèm: Vui lòng liên hệ gia sư để được gửi lại link đúng.) | Mở link sai mã / link lớp của lớp đã kết thúc |
| MSG-LK-02 | Cảnh báo | Tài khoản quản trị viên không dùng được link liên kết. | Admin mở link |
| MSG-LK-03 | Cảnh báo | Bạn là gia sư của lớp này nên không thể tham gia bằng link. | Gia sư mở link lớp của chính mình |
| MSG-LK-04 | Cảnh báo | Bạn đã là học sinh của lớp này. | Mở link lớp khi đang học lớp đó |
| MSG-LK-05 | Cảnh báo | Bạn là gia sư tạo hồ sơ này nên không thể liên kết. | Gia sư mở link hồ sơ của chính mình |
| MSG-LK-06 | Cảnh báo | Tài khoản của bạn đã liên kết với hồ sơ này rồi. | Mở link hồ sơ đã gắn với chính tài khoản này |
| MSG-LK-07 | Cảnh báo | Hồ sơ này đã được liên kết với tài khoản khác. | Mở link hồ sơ đã gắn với tài khoản khác |
| MSG-LK-08 | Cảnh báo | Tài khoản của bạn đã liên kết với hồ sơ học sinh khác của gia sư này (`<tên hồ sơ>`). | Mở link hồ sơ khi đã có hồ sơ khác với cùng gia sư |
| MSG-LK-09 | Cảnh báo | Bạn chính là học sinh của hồ sơ này nên không thể liên kết làm phụ huynh. | Học sinh mở link phụ huynh của chính mình |
| MSG-LK-10 | Cảnh báo | Bạn đã liên kết với học sinh này rồi. | Mở link phụ huynh khi đã liên kết |
| MSG-LK-11 | Tiêu đề | `<tên gia sư>` mời bạn tham gia lớp `<tên lớp>` / `<tên gia sư>` mời bạn liên kết tài khoản với hồ sơ học sinh `<tên hồ sơ>` / Liên kết để theo dõi việc học của `<tên học sinh>` (gia sư `<tên gia sư>`) | Trang mở link: link lớp / link hồ sơ / link phụ huynh |
| MSG-LK-12 | Thông tin | Sau khi liên kết, bạn xem được lịch học, bài tập, học phí của học sinh này. | Trang mở link phụ huynh |
| MSG-LK-13 | Thông tin | Bạn đang đăng nhập bằng tài khoản @`<tên đăng nhập>`. Không phải bạn? | Trang mở link (hợp lệ) |
| MSG-LK-14 | Toast | Đã tham gia lớp `<tên lớp>` / Đã liên kết tài khoản với hồ sơ học sinh `<tên hồ sơ>` / Đã liên kết với học sinh `<tên học sinh>` | Xác nhận link lớp / link hồ sơ / link phụ huynh |
| MSG-LK-16 | Toast | Đã tạo link | Bấm "Tạo link" (chỉ có khi lớp / hồ sơ chưa có link) |
| MSG-LK-17 | Thông tin | Chưa có link. | Khu vực link khi chưa có link đang dùng được |
| MSG-LK-18 | Toast | Đã sao chép link | Bấm "Sao chép link" thành công |
| MSG-LK-19 | Toast lỗi | Không sao chép được. Vui lòng thử lại. | Trình duyệt không cho sao chép |

### 2.7. MSG-ZL – Gửi qua Zalo

| Mã | Loại | Nội dung | Khi nào hiển thị |
|---|---|---|---|
| MSG-ZL-01 | Lỗi | Vui lòng nhập số điện thoại người nhận. | Bỏ trống SĐT người nhận |
| MSG-ZL-02 | Lỗi | Số điện thoại phải gồm 10 chữ số và bắt đầu bằng số 0. | SĐT người nhận sai định dạng |
| MSG-ZL-03 | Toast | Đã gửi qua Zalo tới `<SĐT che, vd 0935***333>` | Gửi thành công |
| MSG-ZL-04 | Nội dung tin | [Sổ Gia Sư] Gia sư `<tên gia sư>` mời bạn tham gia lớp "`<tên lớp>`" (`<môn>`, `<lịch cố định>`). Bấm link để đăng nhập và xác nhận: `<link>` / [Sổ Gia Sư] Gia sư `<tên gia sư>` mời bạn liên kết tài khoản với hồ sơ học sinh `<tên hồ sơ>`. Bấm link để đăng nhập và xác nhận: `<link>` / [Sổ Gia Sư] Gia sư `<tên gia sư>` mời phụ huynh liên kết để theo dõi việc học của `<tên học sinh>`. Bấm link để đăng nhập và xác nhận: `<link>` | Xem trước và nội dung lưu vào `zaloMessages` (link lớp / link hồ sơ / link phụ huynh) |

### 2.8. MSG-LD – Lịch dạy

| Mã | Loại | Nội dung | Khi nào hiển thị |
|---|---|---|---|
| MSG-LD-01 | Lỗi | Vui lòng chọn ngày học. | Dời buổi / Thêm buổi bù: bỏ trống ngày |
| MSG-LD-02 | Lỗi | Ngày học không được trước ngày bắt đầu lớp (`<dd/mm/yyyy>`). | Ngày học < ngày bắt đầu lớp |
| MSG-LD-03 | Lỗi | Vui lòng chọn giờ bắt đầu và giờ kết thúc. / Giờ kết thúc phải sau giờ bắt đầu. | Thiếu giờ / giờ kết thúc không sau giờ bắt đầu |
| MSG-LD-04 | Lỗi | Thời gian mới đang trùng với thời gian hiện tại của buổi học. | Dời buổi mà không đổi ngày giờ |
| MSG-LD-05 | Lỗi | Trùng giờ với buổi học lớp `<tên lớp>` (`<thứ>`, `<dd/mm/yyyy>`, `<giờ bắt đầu>`-`<giờ kết thúc>`). | Ngày giờ mới trùng buổi khác của gia sư |
| MSG-LD-06 | Toast | Đã dời buổi học / Đã hủy buổi học / Đã thêm buổi học bù | Dời / hủy / thêm buổi bù thành công |
| MSG-LD-07 | Xác nhận | Hủy buổi học `<thời gian buổi>` của lớp `<tên lớp>`? Buổi đã hủy không tính học phí và không điểm danh được. Thao tác này không hoàn tác được. | Bấm "Hủy buổi" |
| MSG-LD-08 | Thành công | Đã dời buổi học. / Đã hủy buổi học. / Đã thêm buổi học bù. + Bạn có thể gửi thông báo cho học sinh / phụ huynh qua Zalo. | Hộp Gửi qua Zalo mở ngay sau khi dời / hủy / thêm buổi bù |
| MSG-LD-09 | Nội dung Zalo | [Sổ Gia Sư] Lớp "`<tên lớp>`": buổi học `<thời gian cũ>` được dời sang `<thời gian mới>`. Lý do: `<lý do>`. Link học online: `<link>` | Gửi Zalo sau khi dời (phần Lý do / Link chỉ có khi có dữ liệu) |
| MSG-LD-10 | Nội dung Zalo | [Sổ Gia Sư] Lớp "`<tên lớp>`": buổi học `<thời gian>` đã được hủy. Lý do: `<lý do>`. | Gửi Zalo sau khi hủy |
| MSG-LD-11 | Nội dung Zalo | [Sổ Gia Sư] Lớp "`<tên lớp>`": thêm buổi học bù vào `<thời gian>`. Ghi chú: `<ghi chú>`. Link học online: `<link>` | Gửi Zalo sau khi thêm buổi bù |
| MSG-LD-12 | Trống | Tuần này không có buổi dạy nào. | Lịch dạy: tuần không có buổi |
| MSG-LD-13 | Trống | Tháng này lớp không có buổi học nào. | Tab Buổi học của lớp: tháng không có buổi |
| MSG-LD-14 | Thông tin | Có mặt `<số>`/`<tổng>` / Chưa điểm danh / Sắp tới | Tab Buổi học của lớp: trạng thái từng buổi |

`<thời gian>` có dạng `Thứ 3, 29/09/2026 · 18:00-19:30`.

### 2.9. MSG-BH – Buổi học

| Mã | Loại | Nội dung | Khi nào hiển thị |
|---|---|---|---|
| MSG-BH-01 | Trống | Không tìm thấy buổi học (mô tả: Buổi học không tồn tại hoặc không thuộc lớp của bạn.) | Gia sư mở buổi không tồn tại / của gia sư khác |
| MSG-BH-02 | Thông tin | Lớp đã kết thúc nên buổi học chỉ xem được. | Chi tiết buổi của lớp đã kết thúc |
| MSG-BH-03 | Cảnh báo | Buổi học đã hủy – lý do: `<lý do>`. Buổi đã hủy không tính học phí. (không có lý do: Buổi học đã hủy. Buổi đã hủy không tính học phí.) | Chi tiết buổi đã hủy (gia sư) |
| MSG-BH-04 | Thông tin | Buổi học chưa diễn ra. Điểm danh, ghi nội dung và nhận xét được từ ngày học trở đi. | Chi tiết buổi chưa tới ngày học |
| MSG-BH-05 | Thông tin | Buổi học đã điểm danh nên không dời / hủy được nữa. | Chi tiết buổi đã điểm danh |
| MSG-BH-06 | Toast | Đã lưu nội dung buổi học | Lưu nội dung đã dạy |
| MSG-BH-07 | Thông tin | Chưa ghi nội dung. / Chưa có nội dung. | Buổi chưa có nội dung đã dạy (gia sư / HS-PH) |
| MSG-BH-08 | Thông tin | Chưa có tài liệu. | Buổi chưa có tài liệu |
| MSG-BH-09 | Toast lỗi | Tệp quá lớn. Bản demo chỉ tải lên được tệp tối đa 1 MB. | Tải lên tệp > 1 MB |
| MSG-BH-10 | Toast lỗi | Không đọc được tệp. Vui lòng thử lại. | Lỗi khi đọc tệp tải lên |
| MSG-BH-11 | Toast | Đã tải lên tài liệu / Đã xóa tài liệu | Tải lên / xóa tài liệu thành công |
| MSG-BH-12 | Xác nhận | Xóa tài liệu "`<tên tệp>`"? Học sinh và phụ huynh sẽ không tải được tài liệu này nữa. | Bấm "Xóa" tài liệu |
| MSG-BH-13 | Toast | Đã lưu nhận xét | Lưu nhận xét theo buổi |
| MSG-BH-14 | Thông tin | Chưa có nhận xét. | Buổi chưa có nhận xét (xem) |
| MSG-BH-15 | Nội dung Zalo | [Sổ Gia Sư] Nhận xét buổi học `<thời gian>` – lớp "`<tên lớp>`" – học sinh `<tên>`: `<nhận xét>` | Gửi nhận xét qua Zalo |
| MSG-BH-16 | Nội dung tệp | NHẬN XÉT BUỔI HỌC – Lớp `<tên lớp>` / `<thời gian>` / - `<tên học sinh>`: `<nhận xét>` (mỗi học sinh 1 dòng) | Tệp .txt khi bấm "Tải nhận xét (.txt)" |
| MSG-BH-17 | Thông tin | Sẽ làm ở giai đoạn 5d. | Mục Bài tập gắn buổi |

### 2.10. MSG-DD – Điểm danh

| Mã | Loại | Nội dung | Khi nào hiển thị |
|---|---|---|---|
| MSG-DD-01 | Lỗi | Vui lòng điểm danh đủ tất cả học sinh. | Lưu điểm danh khi còn học sinh chưa chọn trạng thái |
| MSG-DD-02 | Toast | Đã lưu điểm danh / Đã cập nhật điểm danh | Lưu lần đầu / sửa điểm danh |
| MSG-DD-03 | Thông tin | Chưa điểm danh. | Buổi chưa có điểm danh |
| MSG-DD-04 | Thông tin | Lớp chưa có học sinh để điểm danh. | Lớp không có học sinh |

### 2.11. MSG-HT – Học tập và Con của tôi

| Mã | Loại | Nội dung | Khi nào hiển thị |
|---|---|---|---|
| MSG-HT-01 | Trống | Bạn chưa học lớp nào (mô tả: Mở link liên kết gia sư gửi để tham gia lớp.) | Lớp tôi học: không có lớp |
| MSG-HT-02 | Trống | Không tìm thấy lớp học (mô tả: Lớp không tồn tại hoặc bạn không học lớp này.) | Mở chi tiết lớp không thuộc phạm vi |
| MSG-HT-03 | Trống | Không tìm thấy buổi học (mô tả: Buổi học không tồn tại hoặc không thuộc lớp trong phạm vi của bạn.) | Mở buổi không thuộc phạm vi |
| MSG-HT-04 | Trống | Tuần này không có buổi học nào. / Tháng này không có buổi học nào. | Lịch học / quá trình học: không có buổi |
| MSG-HT-05 | Trống | Con chưa học lớp nào | Con của tôi: con chưa có lớp |
| MSG-HT-06 | Cảnh báo | Buổi học đã hủy – lý do: `<lý do>`. | Xem buổi đã hủy (HS/PH) |
| MSG-HT-07 | Thông tin | Chưa điểm danh / Sắp tới | Trạng thái điểm danh của buổi chưa điểm danh (đã tới ngày / chưa tới ngày) |

---

## 3. Trường dữ liệu các form

### 3.1. Đăng nhập (`/dang-nhap`)

| Tên trường | Bắt buộc | Kiểu/định dạng | Quy tắc kiểm tra |
|---|---|---|---|
| Tên đăng nhập hoặc số điện thoại | Có | Chữ | Khớp tên đăng nhập (không phân biệt hoa thường) hoặc SĐT của 1 tài khoản – BR-TK-07, BR-TK-08 |
| Mật khẩu | Có | Mật khẩu (ẩn/hiện) | Đúng mật khẩu của tài khoản – BR-TK-07 |

### 3.2. Đăng ký (`/dang-ky`)

| Tên trường | Bắt buộc | Kiểu/định dạng | Quy tắc kiểm tra |
|---|---|---|---|
| Họ tên | Có | Chữ, tối đa 50 ký tự | BR-TK-01 |
| Tên đăng nhập | Có | 4–30 ký tự `a-z 0-9 . _` | BR-TK-02 |
| Số điện thoại | Không | 10 chữ số, bắt đầu bằng 0 | BR-TK-04, BR-TK-06, BR-CHUNG-05, BR-CHUNG-06 |
| Mật khẩu | Có | ≥ 8 ký tự, có chữ và số | BR-TK-03 |
| Nhập lại mật khẩu | Có | Giống Mật khẩu | BR-TK-03 |

### 3.3. Quên mật khẩu (`/quen-mat-khau`)

| Tên trường | Bắt buộc | Kiểu/định dạng | Quy tắc kiểm tra |
|---|---|---|---|
| Bước 1 – Tên đăng nhập hoặc số điện thoại | Có | Chữ | Tài khoản tồn tại, chưa bị khóa, có SĐT nhận mã – BR-TK-08, BR-TK-09 |
| Bước 2 – Mã xác thực | Có | Đúng 6 chữ số | Khớp mã demo – BR-TK-10 |
| Bước 3 – Mật khẩu mới | Có | ≥ 8 ký tự, có chữ và số | BR-TK-03 |
| Bước 3 – Nhập lại mật khẩu mới | Có | Giống Mật khẩu mới | BR-TK-03 |

### 3.4. Thông tin cá nhân (`/tai-khoan`, `/admin/tai-khoan-ca-nhan`)

| Tên trường | Bắt buộc | Kiểu/định dạng | Quy tắc kiểm tra |
|---|---|---|---|
| Họ tên | Có | Chữ, tối đa 50 ký tự | BR-TK-01, BR-TK-11 |
| Tên đăng nhập | – (chỉ hiển thị) | – | Không được sửa – BR-TK-02 |
| Số điện thoại | Không | 10 chữ số, bắt đầu bằng 0 | BR-TK-04, BR-TK-06, BR-TK-11, BR-CHUNG-05, BR-CHUNG-06 |
| Ngày tạo tài khoản | – (chỉ hiển thị) | dd/mm/yyyy | – |

### 3.5. Đổi mật khẩu (`/doi-mat-khau`, `/admin/doi-mat-khau`)

| Tên trường | Bắt buộc | Kiểu/định dạng | Quy tắc kiểm tra |
|---|---|---|---|
| Mật khẩu hiện tại | Có | Mật khẩu (ẩn/hiện) | Đúng mật khẩu đang dùng – BR-TK-12 |
| Mật khẩu mới | Có | ≥ 8 ký tự, có chữ và số | BR-TK-03, khác mật khẩu hiện tại – BR-TK-12 |
| Nhập lại mật khẩu mới | Có | Giống Mật khẩu mới | BR-TK-03 |

### 3.6. Tạo / Sửa lớp (`/tao-lop`, `/day-hoc/lop/:id/sua`)

| Tên trường | Bắt buộc | Kiểu/định dạng | Quy tắc kiểm tra |
|---|---|---|---|
| Tên lớp | Có | Chữ, tối đa 100 ký tự | BR-LH-04 |
| Môn học | Có | Chữ (có gợi ý: Toán, Ngữ văn, Tiếng Anh...) | BR-LH-04 |
| Ngày bắt đầu | Có | Ngày (mặc định hôm nay) | BR-LH-04 |
| Ngày kết thúc dự kiến | Không | Ngày | ≥ Ngày bắt đầu – BR-LH-06, BR-CHUNG-05 |
| Link học online | Không | Địa chỉ web `http(s)://...` | BR-LH-17, BR-CHUNG-05, BR-CHUNG-06 |
| Ghi chú | Không | Chữ nhiều dòng | BR-CHUNG-05 |
| Lịch cố định (danh sách dòng) | Có (≥ 1 dòng) | Mỗi dòng: Thứ + Giờ bắt đầu + Giờ kết thúc | BR-LH-07, BR-LH-08 |
| Hình thức học phí | Có | Chọn: Theo buổi / Theo tháng / Theo khóa (mặc định Theo buổi) | BR-LH-05 |
| Mức phí | Có | Số nguyên ≥ 0, hiển thị `150.000` + đ | BR-LH-05 |
| Vắng có phép | Có (khi Theo buổi) | Chọn: Không tính / Luôn tính / Chỉ tính khi vượt N buổi trong tháng (mặc định Không tính) | BR-LH-09 |
| Vắng không phép | Có (khi Theo buổi) | Như trên (mặc định Luôn tính) | BR-LH-09 |
| N (buổi/tháng) | Có (khi chọn "Chỉ tính khi vượt N buổi") | Số nguyên 1–31 | BR-LH-09 |

### 3.7. Thêm / Sửa hồ sơ học sinh (`/day-hoc/hoc-sinh/moi`, `/day-hoc/hoc-sinh/:id/sua`)

| Tên trường | Bắt buộc | Kiểu/định dạng | Quy tắc kiểm tra |
|---|---|---|---|
| Họ tên học sinh | Có | Chữ, tối đa 50 ký tự | BR-HS-02 |
| Năm sinh | Không | 4 chữ số, 1950 – năm hiện tại | BR-HS-02, BR-CHUNG-05, BR-CHUNG-06 |
| Trường | Không | Chữ | BR-CHUNG-05 |
| Lớp/khối | Không | Chữ | BR-CHUNG-05 |
| SĐT học sinh | Không | 10 chữ số, bắt đầu bằng 0 | BR-HS-03, BR-CHUNG-05, BR-CHUNG-06 |
| Tên phụ huynh | Không | Chữ | BR-HS-07, BR-CHUNG-05 |
| SĐT phụ huynh | Không | 10 chữ số, bắt đầu bằng 0 | BR-HS-03, BR-HS-07, BR-CHUNG-05, BR-CHUNG-06 |
| Ghi chú | Không | Chữ nhiều dòng | BR-CHUNG-05 |

### 3.8. Thêm học sinh vào lớp – Tạo hồ sơ mới (hộp thoại, bản rút gọn)

| Tên trường | Bắt buộc | Kiểu/định dạng | Quy tắc kiểm tra |
|---|---|---|---|
| Họ tên học sinh | Có | Chữ, tối đa 50 ký tự | BR-HS-02, BR-LH-13 |
| Lớp/khối | Không | Chữ | BR-CHUNG-05 |
| SĐT học sinh | Không | 10 chữ số, bắt đầu bằng 0 | BR-HS-03 |
| Tên phụ huynh | Không | Chữ | BR-HS-07 |
| SĐT phụ huynh | Không | 10 chữ số, bắt đầu bằng 0 | BR-HS-03 |

Cách "Chọn hồ sơ có sẵn": chọn ≥ 1 hồ sơ (ô đánh dấu, chọn được nhiều) – BR-LH-13.

### 3.9. Gửi qua Zalo (hộp thoại)

| Tên trường | Bắt buộc | Kiểu/định dạng | Quy tắc kiểm tra |
|---|---|---|---|
| SĐT người nhận | Có | 10 chữ số, bắt đầu bằng 0 (có nút gợi ý SĐT học sinh / phụ huynh trong hồ sơ) | BR-ZL-02 |
| Xem trước nội dung | – (chỉ hiển thị) | Chữ, có kèm link | BR-ZL-03 |

### 3.10. Mở link liên kết (`/lien-ket/:code`)

Không có ô nhập. Chỉ có nút "Xác nhận tham gia" (link lớp) / "Xác nhận" (link hồ sơ, link phụ huynh) và "Hủy" – BR-LK-05 đến BR-LK-09.

### 3.11. Dời buổi học / Thêm buổi học bù (hộp thoại)

| Tên trường | Bắt buộc | Kiểu/định dạng | Quy tắc kiểm tra |
|---|---|---|---|
| Lớp | Có (chỉ khi thêm buổi bù ở Lịch dạy) | Chọn trong các lớp đang dạy | BR-LD-05 |
| Ngày học / Ngày học mới | Có | Ngày (thêm buổi bù: mặc định hôm nay) | BR-LD-06 |
| Giờ bắt đầu | Có | Giờ | BR-LD-06 |
| Giờ kết thúc | Có | Giờ, sau giờ bắt đầu | BR-LD-06 |
| Lý do dời / Ghi chú | Không | Chữ, tối đa 200 ký tự | BR-LD-03, BR-LD-05, BR-CHUNG-05 |

### 3.12. Hủy buổi học (hộp thoại)

| Tên trường | Bắt buộc | Kiểu/định dạng | Quy tắc kiểm tra |
|---|---|---|---|
| Lý do hủy | Không | Chữ, tối đa 200 ký tự | BR-LD-04, BR-CHUNG-05 |

### 3.13. Chi tiết buổi học – các ô nhập của gia sư

| Tên trường | Bắt buộc | Kiểu/định dạng | Quy tắc kiểm tra |
|---|---|---|---|
| Điểm danh từng học sinh | Có (đủ mọi học sinh) | Chọn: Có mặt / Vắng có phép / Vắng không phép | BR-DD-01, BR-DD-02 |
| Nội dung đã dạy | Không | Chữ nhiều dòng, tối đa 2000 ký tự | BR-BH-03, BR-BH-02 |
| Tài liệu | Không | 1 tệp mỗi lần, tối đa 1 MB | BR-BH-04 |
| Nhận xét từng học sinh | Không | Chữ nhiều dòng, tối đa 1000 ký tự | BR-BH-06, BR-BH-02 |
