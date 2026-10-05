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
| TK | Tài khoản: đăng nhập, đăng ký, đăng xuất, thông tin cá nhân (bỏ quên mật khẩu, đổi mật khẩu từ 30/09/2026) | GĐ2, GĐ3 |
| QT | Quản trị: Admin quản lý tài khoản người dùng | GĐ5a |
| LH | Lớp học: tạo, xem, sửa, kết thúc, mở lại lớp; thêm/gỡ học sinh | GĐ5b |
| HS | Hồ sơ học sinh của gia sư | GĐ5b |
| LK | Liên kết bằng link: link hồ sơ, link phụ huynh (bỏ link lớp từ 01/10/2026); mở link và xác nhận | GĐ5b |
| ZL | Gửi thông báo qua Zalo theo mẫu (mô phỏng, một chiều): gửi ngay tại màn hình chức năng (hộp thoại dùng chung hoặc tự động); không có trang Gửi qua Zalo / Lịch sử gửi riêng (bỏ 01/10/2026) | GĐ5b, GĐ5g |
| LD | Lịch: xem lịch chung mọi vai trò (UC15), dời, hủy, thêm buổi học bù (UC6) | GĐ5c, 01/10/2026 |
| BH | Buổi học: chi tiết buổi, nội dung đã dạy, tài liệu, nhận xét theo buổi | GĐ5c |
| DD | Điểm danh | GĐ5c |
| HT | Học tập (học sinh) và Con của tôi (phụ huynh): lớp, lịch, quá trình học – chỉ xem | GĐ5c |
| BT | Bài tập: tạo, giao, sửa, xóa, theo dõi nộp, nhắc nộp, chấm (gia sư); làm, nộp, sửa bài nộp (học sinh); xem bài tập của con (phụ huynh); AI đề xuất bài tập trong form (GĐ5e) | GĐ5d, GĐ5e |
| HP | Học phí: tính theo tháng, chốt, điều chỉnh, mức phí riêng, ghi nhận thanh toán, nhắc học phí (gia sư); xem học phí (học sinh, phụ huynh) | GĐ5f |
| NX | Nhận xét: danh sách nhận xét, nhận xét giai đoạn, cập nhật, tải (in) nhận xét; học sinh / phụ huynh xem nhận xét giai đoạn | GĐ5g |
| BC | Báo cáo thống kê: chuyên cần, học phí, kết quả học tập (gia sư) | GĐ5h |
| TC | Trang chủ (Dashboard): khối Dạy học / Học tập / Con của tôi của người dùng thường; Tổng quan của Admin | GĐ4 |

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
| BR-CHUNG-10 | Tất cả | Trang gặp lỗi khi hiển thị → chỉ phần nội dung trang hiện MSG-CHUNG-03 kèm nút "Thử lại"; menu và header vẫn dùng được; chuyển sang trang khác thì hết lỗi (GĐ6). | Mọi trang có menu (người dùng thường, Admin) |
| BR-CHUNG-11 | Tất cả | Không lưu được dữ liệu vào trình duyệt (bộ nhớ LocalStorage đầy, thường do tệp đính kèm lớn) → toast MSG-CHUNG-04 (GĐ6). | Mọi thao tác lưu |
| BR-CHUNG-12 | Tất cả | Mọi ô nhập chữ đều giới hạn độ dài (không nhập / dán quá giới hạn): Môn học 50, Trường 100, Lớp/khối 30, Tên phụ huynh 50, Link học online 300, Ghi chú lớp / hồ sơ 500 ký tự; ô nhập tiền tối đa 15 ký tự (12 chữ số). Các giới hạn khác ghi ở mục 3 (GĐ6). | Mọi form |
| BR-CHUNG-13 | Tất cả | Rà soát quyền (GĐ6): mọi trang được kiểm tra với khách, Admin, gia sư, học sinh, phụ huynh, tài khoản nhiều vai trò và tài khoản chưa có quan hệ: chưa đăng nhập → Đăng nhập; Admin ↔ người dùng thường không vào khu vực của nhau (BR-CHUNG-03, 04); thiếu quan hệ → 403; mở id không thuộc quyền → "không tìm thấy" (BR-CHUNG-09). | Mọi trang |

### 1.2. BR-TK – Tài khoản

| Mã | Use Case | Quy tắc | Màn hình áp dụng |
|---|---|---|---|
| BR-TK-01 | UC1 (1.1 Đăng ký tài khoản, 1.4 Cập nhật thông tin cá nhân) | Họ tên bắt buộc, tối đa 50 ký tự. | Đăng ký, Thông tin cá nhân |
| BR-TK-02 | UC1 (1.1 Đăng ký tài khoản, 1.4 Cập nhật thông tin cá nhân) | Tên đăng nhập bắt buộc, 4–30 ký tự, chỉ gồm chữ thường không dấu, số, dấu chấm, gạch dưới; không trùng. Không được sửa sau khi tạo. | Đăng ký, Thông tin cá nhân (chỉ hiển thị) |
| BR-TK-03 | UC1 (1.1 Đăng ký tài khoản, 1.4 Cập nhật thông tin cá nhân) | Mật khẩu ≥ 8 ký tự, có cả chữ và số. Nhập lại mật khẩu phải khớp. | Đăng ký |
| BR-TK-04 | UC1 (1.1 Đăng ký tài khoản, 1.4 Cập nhật thông tin cá nhân) | SĐT không bắt buộc; nếu nhập: 10 số, bắt đầu bằng 0, không trùng tài khoản khác. | Đăng ký, Thông tin cá nhân |
| BR-TK-05 | UC1 (1.1 Đăng ký tài khoản, 1.4 Cập nhật thông tin cá nhân) | Tài khoản KHÔNG có Email (đã bỏ). Thông tin tài khoản gồm: Họ tên, Tên đăng nhập, SĐT, Mật khẩu. | Đăng ký, Thông tin cá nhân, Quản lý tài khoản (Admin) |
| BR-TK-06 | UC1 Quản lý tài khoản cá nhân | (Bỏ 30/09/2026: không còn khôi phục mật khẩu nên bỏ cảnh báo khi không nhập SĐT) | – |
| BR-TK-07 | UC1 (1.2 Đăng nhập) | Đăng nhập bằng tên đăng nhập HOẶC SĐT + mật khẩu. Đang mở link liên kết `/lien-ket/<mã>` → đăng nhập (hoặc đăng ký rồi đăng nhập) xong quay lại ĐÚNG link đó (mọi tài khoản). Đang mở 1 trang bên trong khác → quay lại trang đó nếu thuộc đúng khu vực của tài khoản. Còn lại: Admin vào `/admin`, người dùng thường vào `/`. | Đăng nhập (`/dang-nhap`), Đăng ký (`/dang-ky`) |
| BR-TK-08 | UC1 (1.2 Đăng nhập) | Tài khoản bị khóa không đăng nhập được (MSG-TK-02). | Đăng nhập |
| BR-TK-09 | UC1 Quản lý tài khoản cá nhân | (Bỏ 30/09/2026: không làm chức năng Quên mật khẩu / Đổi mật khẩu) | – |
| BR-TK-10 | UC1 Quản lý tài khoản cá nhân | (Bỏ 30/09/2026: không làm chức năng Quên mật khẩu / Đổi mật khẩu) | – |
| BR-TK-11 | UC1 (1.4 Cập nhật thông tin cá nhân) | Áp dụng cho MỌI tài khoản, kể cả Admin. Sửa Họ tên, SĐT theo BR-TK-01, 04; kiểm tra trùng bỏ qua chính tài khoản đang sửa. Đổi SĐT không cần OTP. "Hủy" trả lại giá trị cũ. | Thông tin cá nhân: `/tai-khoan` (người dùng thường), `/admin/tai-khoan-ca-nhan` (Admin) |
| BR-TK-12 | UC1 Quản lý tài khoản cá nhân | (Bỏ 30/09/2026: không làm chức năng Quên mật khẩu / Đổi mật khẩu) | – |
| BR-TK-13 | UC1 (1.2 Đăng nhập) | Chưa đăng nhập → không vào được trang bên trong (chuyển về `/dang-nhap`, hiện MSG-TK-32 và ghi nhớ trang đang mở – BR-TK-07). Đã đăng nhập → không vào lại trang Đăng nhập/Đăng ký (chuyển vào trong). | Mọi trang |
| BR-TK-14 | UC1 (1.3 Đăng xuất) | Tài khoản bị khóa trong lúc đang đăng nhập → coi như đã đăng xuất (kể cả ở tab trình duyệt khác). | Mọi trang bên trong |
| BR-TK-15 | UC1 (1.3 Đăng xuất) | Đăng xuất nằm trong menu khi bấm avatar trên header. | Header |
| BR-TK-16 | UC1 Quản lý tài khoản cá nhân | (Bỏ 30/09/2026: không làm chức năng Quên mật khẩu / Đổi mật khẩu) | – |

### 1.3. BR-QT – Quản trị tài khoản

| Mã | Use Case | Quy tắc | Màn hình áp dụng |
|---|---|---|---|
| BR-QT-01 | UC3 Quản lý tài khoản người dùng | Chỉ Admin truy cập được. Tài khoản Admin do hệ thống tạo sẵn, không đăng ký được. | Khu vực `/admin` |
| BR-QT-02 | UC3 (3.1 Xem / tìm tài khoản) | Danh sách hiện mọi tài khoản trừ Admin, mới tạo xếp trước. Cột: Họ tên, Tên đăng nhập, SĐT, Ngày tạo, Trạng thái, Thao tác. SĐT trống hiện "Chưa cập nhật". Máy tính: bảng; điện thoại (< 768px): thẻ. | Quản lý tài khoản (`/admin/tai-khoan`) |
| BR-QT-03 | UC3 (3.1 Xem / tìm tài khoản) | Tìm kiếm theo họ tên, tên đăng nhập, SĐT; không phân biệt hoa thường, bỏ dấu tiếng Việt khi so sánh. | Quản lý tài khoản |
| BR-QT-04 | UC3 (3.1 Xem / tìm tài khoản) | Lọc trạng thái: Tất cả / Đang hoạt động / Đã khóa. Phân trang 10 tài khoản/trang. | Quản lý tài khoản |
| BR-QT-05 | UC3 (3.1 Xem / tìm tài khoản) | Chi tiết chỉ hiện thông tin tài khoản (Họ tên, Tên đăng nhập, SĐT, Ngày tạo, Trạng thái). Admin KHÔNG xem dữ liệu nghiệp vụ (lớp học, học sinh, học phí...). | Chi tiết tài khoản (`/admin/tai-khoan/:id`) |
| BR-QT-06 | UC3 (3.1 Xem / tìm tài khoản) | Mã tài khoản không tồn tại hoặc là tài khoản Admin → hiện "không tìm thấy" (MSG-QT-06). | Chi tiết tài khoản |
| BR-QT-07 | UC3 (3.2 Khóa / Mở khóa tài khoản) | Khóa/Mở khóa phải qua hộp xác nhận. Làm được ở cả danh sách và trang chi tiết. | Quản lý tài khoản, Chi tiết tài khoản |
| BR-QT-08 | UC3 (3.2 Khóa / Mở khóa tài khoản) | Khóa là khóa toàn bộ tài khoản (mọi quan hệ dạy/học/phụ huynh). Chỉ đổi trạng thái, KHÔNG xóa dữ liệu lớp học, học sinh... | Quản lý tài khoản, Chi tiết tài khoản |
| BR-QT-09 | UC3 (3.2 Khóa / Mở khóa tài khoản) | Tài khoản bị khóa đang đăng nhập → bị đăng xuất (BR-TK-14). Mở khóa → đăng nhập lại được bằng mật khẩu cũ. | Mọi trang bên trong |
| BR-QT-10 | UC3 (3.1 Xem / tìm tài khoản) | Tổng quan Admin hiện 3 số: Tổng tài khoản, Đang hoạt động, Đã khóa; bấm vào số → mở danh sách đã lọc sẵn trạng thái đó. | Tổng quan Admin (`/admin`) |

### 1.4. BR-LH – Lớp học

| Mã | Use Case | Quy tắc | Màn hình áp dụng |
|---|---|---|---|
| BR-LH-01 | UC4 (4.1 Tạo lớp học) | Mọi người dùng thường tạo được lớp (nút "Tạo lớp" luôn hiện). Tạo lớp đầu tiên → menu "Dạy học" tự hiện. Tạo lớp xong hiện toast MSG-LH-11 và chuyển tới Chi tiết lớp. | Tạo lớp (`/tao-lop`) |
| BR-LH-02 | UC4 (4.2 Xem lớp học, 4.3 Cập nhật lớp học) | Gia sư chỉ xem/sửa lớp do mình tạo. Lớp của gia sư khác → "không tìm thấy" (MSG-LH-12). | Danh sách, Chi tiết, Sửa lớp |
| BR-LH-03 | UC4 (4.1 Tạo lớp học, 4.3 Cập nhật lớp học) | KHÔNG có loại lớp 1-1 / lớp ghép; lớp thêm bao nhiêu học sinh cũng được. | Tạo / Sửa lớp |
| BR-LH-04 | UC4 (4.1 Tạo lớp học, 4.3 Cập nhật lớp học) | CHỈ "Tên lớp" bắt buộc (tối đa 100 ký tự). Không bắt buộc, dùng mặc định: Môn học (trống → lưu null, hiển thị "Chưa cập nhật" / ẩn), Ngày bắt đầu (mặc định hôm nay; để trống → hôm nay), Hình thức học phí (mặc định "Theo buổi"), Mức phí (BR-LH-05), Ngày kết thúc dự kiến, Link học online, Ghi chú, Lịch cố định (BR-LH-07). Lỗi chỉ dùng các câu MSG-LH-01, 02, 06, 09, 10, 30, 31, 32, 33; lỗi hiện dưới ô, không lưu, giữ nguyên dữ liệu đã nhập. | Tạo / Sửa lớp |
| BR-LH-05 | UC4 (4.1 Tạo lớp học, 4.3 Cập nhật lớp học) | Hình thức học phí: Theo buổi / Theo tháng / Theo khóa. Mức phí không bắt buộc: để trống → lớp chưa phát sinh học phí, hiển thị "Chưa thiết lập học phí" (MSG-LH-36), không có dòng học phí nào (trừ học sinh có mức phí riêng); nếu nhập phải là số nguyên ≥ 0 (MSG-LH-31), hiển thị dạng `150.000đ`. | Tạo / Sửa lớp, Danh sách lớp, Chi tiết lớp |
| BR-LH-06 | UC4 (4.1 Tạo lớp học, 4.3 Cập nhật lớp học) | Ngày kết thúc dự kiến (nếu nhập) phải ≥ ngày bắt đầu (MSG-LH-06). | Tạo / Sửa lớp |
| BR-LH-17 | UC4 (4.1 Tạo lớp học, 4.3 Cập nhật lớp học) | Link học online (Google Meet, Zoom...) dành cho học sinh học online: không bắt buộc, chỉ cần dán đường link; nếu nhập phải bắt đầu bằng `http://` hoặc `https://`, không có khoảng trắng (MSG-LH-30). Link chỉ HIỆN dạng chữ (đường link) kèm nút "Sao chép link" (toast MSG-LK-18) – KHÔNG bấm mở trang; người dùng tự sao chép rồi dán vào trình duyệt / Google Meet / Zoom. Hiện ở Chi tiết lớp, Chi tiết buổi học (gia sư), Lớp tôi học, Chi tiết lớp tôi học, Xem buổi học (học sinh / phụ huynh, lớp đang dạy). | Tạo / Sửa lớp, Chi tiết lớp |
| BR-LH-19 | UC4 (4.1 Tạo lớp học; 5.1 extend 4.1) | Form TẠO lớp có phần "Học sinh" cuối form (không bắt buộc, MSG-LH-41): (a) "Chọn từ hồ sơ có sẵn" – hồ sơ của gia sư, tìm theo họ tên / SĐT (học sinh, phụ huynh), chọn nhiều; (b) "Tạo hồ sơ mới" – Họ tên bắt buộc (MSG-LH-34), SĐT học sinh, Tên phụ huynh, SĐT phụ huynh không bắt buộc, SĐT nếu nhập đúng 10 số bắt đầu bằng 0 (MSG-LH-35); bấm "Thêm" chỉ đưa vào danh sách, CHƯA lưu. Học sinh đã chọn / đã tạo hiện dạng thẻ nhỏ có nút bỏ ra; 1 hồ sơ không chọn được 2 lần. Bấm "Tạo lớp": dữ liệu lớp có lỗi → KHÔNG lưu gì (kể cả hồ sơ mới), giữ nguyên form và danh sách học sinh; hợp lệ → lưu lớp → lưu hồ sơ mới (+ link hồ sơ, link phụ huynh) → thêm tất cả vào lớp giống thêm học sinh ở UC 4.3 (vào lớp ngay, giữ trạng thái liên kết tài khoản). Form SỬA lớp không có phần này (thêm / gỡ ở Chi tiết lớp – BR-LH-13, BR-LH-15). | Tạo lớp (`/tao-lop`) |
| BR-LH-20 | UC4 (4.2 Xem lớp học) | Lớp chưa có mức phí / lịch cố định / môn học không gây lỗi ở màn hình khác: danh sách và chi tiết lớp hiện "Chưa thiết lập học phí", "Chưa có lịch cố định"; học phí không phát sinh; lịch dạy, trang chủ, báo cáo không có buổi của lớp đó. | Danh sách / Chi tiết lớp, Học phí, Lịch dạy, Trang chủ, Báo cáo |
| BR-LH-18 | UC4 (4.3 Cập nhật lớp học) | Sửa lịch cố định: các buổi đã lưu (đã dời, đã hủy, đã điểm danh, có nội dung / tài liệu / nhận xét, học bù) giữ nguyên; các buổi theo lịch chưa có thay đổi được suy ra lại theo lịch mới. | Sửa lớp |
| BR-LH-07 | UC4 (4.1 Tạo lớp học, 4.3 Cập nhật lớp học) | Lịch cố định KHÔNG bắt buộc: có thể không có dòng nào → không sinh buổi học, hiển thị "Chưa có lịch cố định" (MSG-LH-37). Mỗi dòng gồm Thứ (Thứ 2 … Chủ nhật) + Giờ bắt đầu + Giờ kết thúc; dòng chưa chọn giờ nào tự bỏ qua khi lưu; dòng thiếu giờ hoặc giờ kết thúc không sau giờ bắt đầu → MSG-LH-32 (dưới dòng đó); các dòng trong cùng lớp trùng giờ → MSG-LH-33. | Tạo / Sửa lớp |
| BR-LH-08 | UC4 (4.1 Tạo lớp học, 4.3 Cập nhật lớp học) | Lịch cố định của các lớp ĐANG HOẠT ĐỘNG của cùng 1 gia sư không được trùng giờ (cùng thứ và khoảng giờ giao nhau; giờ kết thúc lớp này = giờ bắt đầu lớp kia thì không tính là trùng). Trùng → báo lỗi MSG-LH-09, không lưu. | Tạo / Sửa lớp, Mở lại lớp |
| BR-LH-09 | UC4 (4.1 Tạo lớp học, 4.3 Cập nhật lớp học) | Quy tắc tính phí khi vắng CHỈ hiện và CHỈ lưu khi hình thức là "Theo buổi" (Theo tháng / Theo khóa: ẩn, dưới ô Hình thức hiện gợi ý MSG-LH-38). 2 dòng Vắng có phép và Vắng không phép, mỗi dòng chọn 1 trong 3: Không tính / Luôn tính / Chỉ tính khi vượt N buổi trong tháng (chọn lựa chọn này thì ô N hiện ngay bên cạnh, N nguyên 1–31 – MSG-LH-10). Mỗi loại vắng có N RIÊNG và ĐẾM RIÊNG số buổi vắng của loại đó trong tháng. Ví dụ: có phép "vượt 2", không phép "Luôn tính"; tháng đó vắng có phép 3 buổi, không phép 1 buổi → tính tiền 1 buổi có phép (buổi thứ 3) + 1 buổi không phép. Mặc định: Vắng có phép = Không tính, Vắng không phép = Luôn tính. | Tạo / Sửa lớp, Chi tiết lớp |
| BR-LH-10 | UC4 (4.2 Xem lớp học) | Danh sách lớp có 2 tab Đang dạy / Đã kết thúc; tìm theo tên lớp, môn. Mỗi lớp hiện: Tên, Môn, Lịch cố định (vd "Thứ 3, Thứ 5 &#124; 18:00-19:30"), Số học sinh đang trong lớp, Hình thức + mức học phí (vd "150.000đ/buổi"). | Lớp tôi dạy (`/day-hoc/lop`) |
| BR-LH-11 | UC4 (4.4 Kết thúc / Mở lại lớp học) | Kết thúc lớp phải qua hộp xác nhận → trạng thái "Đã kết thúc", ngày kết thúc = hôm nay. Lớp đã kết thúc chỉ xem được: ẩn nút Sửa, Thêm học sinh, Gỡ, Thêm lại, Link liên kết tài khoản. | Chi tiết lớp (`/day-hoc/lop/:id`) |
| BR-LH-12 | UC4 (4.4 Kết thúc / Mở lại lớp học) | Lớp đã kết thúc được MỞ LẠI (qua hộp xác nhận), vẫn kiểm tra trùng lịch theo BR-LH-08; hợp lệ → "Đang dạy", ngày kết thúc = trống. | Chi tiết lớp |
| BR-LH-13 | UC4 (4.3 Cập nhật lớp học – thêm học sinh; 5.1 extend 4.3) | "Thêm học sinh": chọn nhiều hồ sơ có sẵn của gia sư (ẩn hồ sơ đã từng ở trong lớp) hoặc tạo hồ sơ mới ngay (chỉ bắt buộc Họ tên). Học sinh vào lớp NGAY. Học sinh KHÔNG tự vào lớp được (đã bỏ link lớp): học sinh có tài khoản thì gia sư thêm hồ sơ vào lớp rồi chia sẻ link hồ sơ (UC 5.4, BR-LK-06); tài khoản đã gắn hồ sơ thấy mọi lớp đang học của hồ sơ, kể cả lớp được thêm sau. Ghi chú dưới nút: MSG-LH-43. | Chi tiết lớp – tab Học sinh (hộp thoại Thêm học sinh) |
| BR-LH-14 | UC4 (4.2 Xem lớp học, 4.3 Cập nhật lớp học) | Mỗi học sinh trong lớp hiện Badge tài khoản: "Đã liên kết" (hồ sơ đã gắn tài khoản) / "Chưa liên kết tài khoản". Học sinh chưa liên kết có nút "Link liên kết tài khoản" (link hồ sơ – BR-LK-06). | Chi tiết lớp – tab Học sinh |
| BR-LH-15 | UC4 (4.3 Cập nhật lớp học – gỡ / thêm lại học sinh) | Gỡ khỏi lớp phải qua hộp xác nhận; chỉ đổi trạng thái thành "đã gỡ", không xóa dữ liệu. Học sinh đã gỡ hiện ở mục "Đã gỡ khỏi lớp" (thu gọn được) với nút "Thêm lại". | Chi tiết lớp – tab Học sinh |
| BR-LH-16 | UC4 (4.1, 4.3), UC8 Điểm danh | Hồ sơ học sinh vẫn điểm danh, tính học phí được dù chưa có / chưa liên kết tài khoản. | Chi tiết lớp (các tab của GĐ5c, 5f) |

### 1.5. BR-HS – Hồ sơ học sinh

| Mã | Use Case | Quy tắc | Màn hình áp dụng |
|---|---|---|---|
| BR-HS-01 | UC5 (5.2 Xem hồ sơ học sinh, 5.3 Cập nhật hồ sơ) | Hồ sơ học sinh thuộc riêng gia sư tạo ra nó. Gia sư chỉ thấy hồ sơ của mình; hồ sơ của gia sư khác → "không tìm thấy" (MSG-HS-05). | Học sinh (`/day-hoc/hoc-sinh`), Chi tiết, Sửa hồ sơ |
| BR-HS-02 | UC5 (5.1 Thêm hồ sơ học sinh, 5.3 Cập nhật hồ sơ) | Bắt buộc: Họ tên (tối đa 50 ký tự). Không bắt buộc: Năm sinh (1950 đến năm hiện tại), Trường, Lớp/khối, SĐT học sinh, Tên phụ huynh, SĐT phụ huynh, Ghi chú. Thêm hồ sơ xong tự tạo link hồ sơ + link phụ huynh. | Thêm / Sửa hồ sơ, Thêm học sinh (tạo hồ sơ mới) |
| BR-HS-03 | UC5 (5.1 Thêm hồ sơ học sinh, 5.3 Cập nhật hồ sơ) | SĐT học sinh, SĐT phụ huynh nếu nhập phải đúng định dạng (10 số, bắt đầu bằng 0); KHÔNG kiểm tra trùng. | Thêm / Sửa hồ sơ, Thêm học sinh |
| BR-HS-04 | UC5 (5.2 Xem hồ sơ học sinh) | Danh sách: tìm theo họ tên, SĐT (học sinh hoặc phụ huynh; không phân biệt hoa thường, bỏ dấu); lọc theo lớp. Cột: Họ tên, Lớp/khối, Các lớp đang học (lớp đang dạy của gia sư này mà học sinh chưa bị gỡ), Tài khoản, Số phụ huynh đã liên kết. Máy tính: bảng; điện thoại: thẻ. | Học sinh (`/day-hoc/hoc-sinh`) |
| BR-HS-05 | UC5 (5.2 Xem hồ sơ học sinh) | Chi tiết hồ sơ hiện: thông tin hồ sơ; các lớp đang học và đã gỡ; tài khoản học sinh (tên đăng nhập đã liên kết, hoặc "Chưa liên kết" + nút xem link liên kết tài khoản); phụ huynh đã liên kết (họ tên, tên đăng nhập); khu vực "Link cho phụ huynh". | Chi tiết hồ sơ (`/day-hoc/hoc-sinh/:id`) |
| BR-HS-06 | UC5 (5.2), UC2 Xác nhận liên kết | Một hồ sơ liên kết được với nhiều phụ huynh; một phụ huynh liên kết được nhiều con. Mỗi tài khoản chỉ gắn với tối đa 1 hồ sơ của mỗi gia sư. | Chi tiết hồ sơ, Mở link |
| BR-HS-07 | UC5 (5.1 Thêm hồ sơ học sinh, 5.3 Cập nhật hồ sơ) | Tên phụ huynh / SĐT phụ huynh trong hồ sơ chỉ là thông tin gia sư ghi lại (dùng để gợi ý SĐT khi gửi Zalo), KHÔNG phải liên kết tài khoản phụ huynh. | Thêm / Sửa hồ sơ, Chi tiết hồ sơ |
| BR-HS-08 | UC14, UC17 (bộ chọn con) | "Con của tôi" của phụ huynh: các hồ sơ gắn cùng 1 tài khoản học sinh gộp thành 1 con; hồ sơ chưa có tài khoản thì mỗi hồ sơ là 1 con. (Màn hình làm ở GĐ5c.) | Con của tôi (GĐ5c) |

### 1.6. BR-LK – Liên kết bằng link

| Mã | Use Case | Quy tắc | Màn hình áp dụng |
|---|---|---|---|
| BR-LK-01 | UC5 (5.4 Chia sẻ link liên kết) | Liên kết CHỈ bằng link. KHÔNG có mời bằng tên đăng nhập/SĐT, KHÔNG có mục "Lời mời liên kết", KHÔNG có icon thư trên header. | Toàn hệ thống |
| BR-LK-02 | UC5 (5.4 Chia sẻ link liên kết) | Chỉ có 2 loại link, đều thuộc 1 hồ sơ học sinh: Link hồ sơ (mỗi hồ sơ chưa liên kết tài khoản 1 link riêng, để gắn tài khoản học sinh vào hồ sơ) và Link phụ huynh (mỗi hồ sơ 1 link cho phụ huynh). KHÔNG có link lớp (bỏ 01/10/2026): học sinh không tự vào lớp được, hệ thống không tự tạo hồ sơ từ tài khoản. Đường dẫn dạng `/lien-ket/<mã 8 ký tự>`. | Tab Học sinh của Chi tiết lớp, Chi tiết hồ sơ |
| BR-LK-03 | UC5 (5.4 Chia sẻ link liên kết) | Mỗi hồ sơ chỉ có 1 link hồ sơ và 1 link phụ huynh, dùng nhiều lần, không hết hạn, KHÔNG có chức năng tạo lại link. Link được tự tạo khi tạo hồ sơ (dữ liệu cũ chưa có link thì có nút "Tạo link" để tạo 1 lần). Link hồ sơ tự hết tác dụng sau khi hồ sơ đã gắn tài khoản. | Khu vực link (hồ sơ, phụ huynh) |
| BR-LK-04 | UC5 (5.4 Chia sẻ link liên kết) | Mỗi khu vực link có: ô hiện link, nút "Sao chép link", "Gửi qua Zalo" (BR-ZL). | Khu vực link |
| BR-LK-06 | UC2 Xác nhận liên kết | Link hồ sơ: hiện "`<Gia sư>` mời bạn liên kết tài khoản với hồ sơ học sinh `<tên hồ sơ>`" + các lớp đang học của hồ sơ. Chặn khi: chính gia sư mở; hồ sơ đã liên kết (với tài khoản này hoặc tài khoản khác); tài khoản đã có hồ sơ khác với gia sư này. Xác nhận → gắn tài khoản vào hồ sơ, link hồ sơ tự hết hiệu lực; tài khoản xem được mọi lớp đang học của hồ sơ. | Mở link |
| BR-LK-07 | UC2 Xác nhận liên kết | Link phụ huynh: hiện "Liên kết để theo dõi việc học của `<tên học sinh>` (gia sư `<tên>`)". Chặn khi: tài khoản chính là học sinh của hồ sơ; đã liên kết với hồ sơ này rồi. Xác nhận → thêm liên kết phụ huynh – học sinh; menu "Con của tôi" tự hiện; chuyển tới Trang chủ (khối Con của tôi) để xem thông tin của con. | Mở link |
| BR-LK-08 | UC2 Xác nhận liên kết | Link không tồn tại / link hồ sơ đã dùng xong / mã link lớp cũ (đã bỏ) → MSG-LK-01. Tài khoản Admin mở link → MSG-LK-02 (không dùng được). | Mở link |
| BR-LK-09 | UC2 Xác nhận liên kết | Người mở link phải đăng nhập; chưa đăng nhập → chuyển tới Đăng nhập, đăng nhập (hoặc đăng ký rồi đăng nhập) xong quay lại đúng link (BR-TK-07). Trang có "Không phải bạn?" để đăng xuất và đăng nhập tài khoản khác. Phải bấm Xác nhận mới liên kết; "Hủy" về Trang chủ, không thay đổi gì. | Mở link, Đăng nhập, Đăng ký |
| BR-LK-10 | UC2 Xác nhận liên kết | Link không cấp quyền gì cho tới khi người dùng đăng nhập và bấm Xác nhận. (Prototype lưu dữ liệu trong trình duyệt nên link chỉ mở được trên cùng máy, cùng trình duyệt.) | Mở link |

### 1.7. BR-ZL – Gửi qua Zalo

| Mã | Use Case | Quy tắc | Màn hình áp dụng |
|---|---|---|---|
| BR-ZL-01 | UC16 Gửi thông báo qua Zalo | Chỉ mô phỏng gửi MỘT CHIỀU, không chat, không gửi thật. | Hộp thoại Gửi qua Zalo |
| BR-ZL-02 | UC16 Gửi thông báo qua Zalo | Gửi theo 6 MẪU: Thay đổi lịch học / Giao bài tập / Nhắc nộp bài / Nhắc học phí / Gửi nhận xét / Link liên kết. Nội dung tự điền thông tin thật (tên học sinh, lớp, ngày giờ, hạn nộp, số tiền, link...) và có lời chào riêng cho từng người nhận (MSG-ZL-10 đến MSG-ZL-16). Ô "Ghi chú thêm" không bắt buộc, tối đa 200 ký tự, được ghép vào cuối tin. Không có ô chat, không có phản hồi. | Hộp thoại Gửi qua Zalo, trang Gửi qua Zalo |
| BR-ZL-03 | UC16 Gửi thông báo qua Zalo | Chọn người nhận: danh sách học sinh theo mẫu (BR-ZL-08), mỗi em có ô "Học sinh" và "Phụ huynh" kèm SĐT đã che; không có SĐT thì hiện "Không có SĐT" và không tick được; nút "Chọn tất cả / Bỏ chọn tất cả". Mặc định tick người nhận có SĐT: mẫu Nhắc học phí và Link cho phụ huynh ưu tiên phụ huynh, các mẫu khác ưu tiên học sinh (không có SĐT thì tick người còn lại). Phải chọn ít nhất 1 người nhận (MSG-ZL-03). | Hộp thoại Gửi qua Zalo, trang Gửi qua Zalo – bước 2 |
| BR-ZL-04 | UC16 Gửi thông báo qua Zalo | SĐT học sinh: SĐT trong hồ sơ, không có thì SĐT tài khoản học sinh đã liên kết. SĐT phụ huynh: tài khoản phụ huynh đã liên kết (có SĐT), không có thì SĐT phụ huynh trong hồ sơ. | Hộp thoại Gửi qua Zalo, trang Gửi qua Zalo |
| BR-ZL-05 | UC16 Gửi thông báo qua Zalo | "SĐT khác" (không bắt buộc, 10 số bắt đầu bằng 0) chỉ có khi gửi link từ khu vực link của 1 hồ sơ. | Hộp thoại Gửi qua Zalo (link hồ sơ / link phụ huynh của 1 hồ sơ) |
| BR-ZL-06 | UC16 Gửi thông báo qua Zalo | Bấm "Gửi qua Zalo": chờ ngắn, lưu MỖI người nhận 1 dòng `zaloMessages` {id, tutorId, classId, template, toName, toPhone, recipientType ('student' / 'parent'), content, sentAt, mode ('auto' Tự động / 'manual' Thủ công), status ('sent' Đã gửi / 'no_phone' Không có SĐT)}; toast MSG-ZL-07. Tin cũ không có mode / status được coi là Thủ công, Đã gửi. | Hộp thoại / trang Gửi qua Zalo |
| BR-ZL-07 | UC16 Gửi thông báo qua Zalo | Hộp thoại "Gửi qua Zalo" dùng chung (điền sẵn mẫu và đối tượng) chỉ dùng cho GỬI THỦ CÔNG (BR-ZL-16): link hồ sơ / link phụ huynh (mẫu Link liên kết); "Nhắc nộp" 1 em / "Nhắc tất cả chưa nộp" (Nhắc nộp bài); nhận xét buổi, nhận xét giai đoạn (Gửi nhận xét); nút "Gửi qua Zalo" ở Chi tiết bài tập đã giao (gửi lại thông báo Giao bài tập). Sau dời / hủy / thêm buổi bù, sửa lịch cố định, giao bài KHÔNG mở hộp này nữa (gửi tự động – BR-ZL-12). Thông báo học phí cũng KHÔNG dùng hộp này (nút "Gửi qua Zalo" gửi ngay – BR-HP-14). | Các màn hình có nút "Gửi qua Zalo" |
| BR-ZL-08 | UC16 Gửi thông báo qua Zalo | Gửi Zalo làm NGAY TẠI MÀN HÌNH CHỨC NĂNG; KHÔNG có trang "Gửi qua Zalo" riêng và mục menu tương ứng (bỏ 01/10/2026). Học sinh nhận theo mẫu (hộp Gửi qua Zalo): Giao bài tập (gửi lại ở Chi tiết bài tập) – học sinh được giao; Nhắc nộp bài – học sinh Chưa nộp của bài còn hạn; Gửi nhận xét – học sinh của nhận xét; Link liên kết – học sinh của hồ sơ. Thay đổi lịch học và Giao bài tập khi giao được gửi tự động (BR-ZL-12). | Chi tiết bài tập, Học phí, Chi tiết học phí, Chi tiết buổi, Nhận xét giai đoạn, Chi tiết hồ sơ |
| BR-ZL-10 | UC16 Gửi thông báo qua Zalo | Chỉ gia sư gửi, chỉ cho học sinh / phụ huynh của lớp mình dạy. KHÔNG có màn hình Lịch sử gửi: tin đã gửi (tự động và thủ công) vẫn được hệ thống ghi lại (`zaloMessages`, có cách gửi, trạng thái) nhưng không hiển thị cho người dùng. | Các màn hình có gửi Zalo |
| BR-ZL-11 | UC16 Gửi thông báo qua Zalo | Zalo báo lỗi khi gửi cho người nhận nào thì tin đó không lưu vào lịch sử gửi; hệ thống báo ngắn gọn tên người nhận bị lỗi (MSG-ZL-24). Gia sư gửi lại được. | Hộp thoại Gửi qua Zalo, trang Gửi qua Zalo – bước 3 |
| BR-ZL-12 | UC16 Gửi thông báo qua Zalo (extend 4.3, 6.1, 6.2, 9.1, 9.3) | GỬI TỰ ĐỘNG THEO SỰ KIỆN (01/10/2026): khi gia sư lưu thành công và ô "Tự động gửi thông báo qua Zalo" đang tick (BR-ZL-13), hệ thống tự gửi, KHÔNG mở hộp chọn người nhận: (a) Dời buổi / Hủy buổi (6.1), Thêm buổi học bù (6.2) – mẫu Thay đổi lịch học (MSG-ZL-11) cho học sinh đang trong lớp + phụ huynh; (b) Sửa lịch cố định của lớp đang dạy (4.3, chỉ khi lịch cố định thực sự thay đổi) – mẫu Thay đổi lịch học, nội dung lịch mới và ngày áp dụng = ngày lưu (MSG-ZL-27), cho học sinh đang trong lớp + phụ huynh; (c) Giao bài (9.1 bấm "Giao bài" với bài mới, 9.3 giao bài nháp) – mẫu Giao bài tập (MSG-ZL-12: tên bài, lớp, hạn nộp) cho học sinh được giao + phụ huynh. Lưu xong hiện toast gộp MSG-ZL-25. | Hộp Dời buổi / Thêm buổi bù / Hủy buổi, Sửa lớp, Tạo / Sửa bài tập |
| BR-ZL-13 | UC16 Gửi thông báo qua Zalo | Ô tick "Tự động gửi thông báo qua Zalo" (MSG-ZL-26), MẶC ĐỊNH ĐÃ TICK, có ở: hộp Dời buổi học, Thêm buổi học bù, Hủy buổi học; form Sửa lớp (khung Lịch cố định, chỉ khi lớp đang dạy); form Tạo / Sửa bài tập khi bài là bài mới hoặc bài nháp (áp dụng khi bấm "Giao bài", "Lưu nháp" không gửi). Bỏ tick thì lưu xong không gửi gì, toast chỉ có thông báo thành công. | Các form ở BR-ZL-12 |
| BR-ZL-14 | UC16 Gửi thông báo qua Zalo | Người nhận khi gửi tự động: mỗi học sinh 1 tin cho học sinh + 1 tin cho phụ huynh (phụ huynh chỉ tính khi hồ sơ có phụ huynh: đã liên kết tài khoản phụ huynh, hoặc có tên / SĐT phụ huynh trong hồ sơ). SĐT theo BR-ZL-04 (học sinh: SĐT hồ sơ → SĐT tài khoản học sinh; phụ huynh: SĐT tài khoản phụ huynh đã liên kết → SĐT phụ huynh trong hồ sơ). Người không có SĐT: không gửi, vẫn ghi lịch sử với trạng thái "Không có SĐT" và được đếm trong toast MSG-ZL-25. | Gửi tự động |
| BR-ZL-15 | UC16 Gửi thông báo qua Zalo | NHẮC HẠN NỘP TỰ ĐỘNG (theo thời gian): mỗi bài đã giao có hạn nộp (flashcard không có hạn nên không nhắc), lớp đang dạy, học sinh được giao CHƯA NỘP được nhắc khi còn ≤ 3 giờ tới hạn nộp (chưa quá hạn); gửi học sinh + phụ huynh theo BR-ZL-14, mẫu "Nhắc hạn nộp (tự động)" (MSG-ZL-28). Mỗi học sinh chỉ được nhắc 1 lần cho mỗi bài (lưu cờ đã nhắc theo bài + học sinh, bảng `deadlineReminders`). Bài được giao khi đã còn dưới 3 giờ tới hạn: không nhắc tự động. Hệ thống thật dùng bộ hẹn giờ ở Backend; bản Front-end kiểm tra khi mở web và mỗi 60 giây trong lúc web đang mở. Dữ liệu mẫu (mỗi khi nạp / đặt lại) có 1 bài lớp Toán 9 hạn nộp sau 2 giờ, học sinh chưa nộp, nên mở web là hệ thống ghi ngay tin nhắc. | (Không có màn hình – chạy nền) |
| BR-ZL-16 | UC16 Gửi thông báo qua Zalo | Phân loại cách gửi. TỰ ĐỘNG: dời / hủy buổi (6.1), thêm buổi bù (6.2), sửa lịch cố định (4.3), giao bài (9.1, 9.3) – BR-ZL-12; nhắc hạn nộp ≤ 3 giờ – BR-ZL-15. THỦ CÔNG: nút "Gửi qua Zalo" thông báo học phí gửi ngay, không mở hộp (11.1, 11.3 – BR-HP-14); hộp Gửi qua Zalo (BR-ZL-07): gửi nhận xét (UC13), chia sẻ link liên kết (5.4), nút "Nhắc nộp" / "Nhắc tất cả chưa nộp" (9.6), nút "Gửi qua Zalo" ở Chi tiết bài tập (gửi lại thông báo giao bài). | Toàn hệ thống |

### 1.8. BR-LD – Lịch dạy (buổi học theo lịch, dời, hủy, học bù)

| Mã | Use Case | Quy tắc | Màn hình áp dụng |
|---|---|---|---|
| BR-LD-01 | UC15 Xem lịch | Buổi học theo lịch cố định được TỰ SUY RA từ lịch cố định của lớp: từ ngày bắt đầu lớp; lớp đã kết thúc thì tới ngày kết thúc. Không thiết lập lịch cố định ở màn hình Lịch (chỉ ở form Lớp học). | Lịch dạy (`/day-hoc/lich`), Tab Buổi học của lớp |
| BR-LD-02 | UC15 Xem lịch | LỊCH CHUNG (01/10/2026): 1 mục menu "Lịch" ngay dưới Trang chủ, gộp lịch dạy, lịch học và lịch của con trên cùng 1 lịch tuần (Thứ 2 – Chủ nhật); thay cho 3 trang riêng Lịch dạy, Lịch học, Lịch học của con (đường dẫn cũ `/day-hoc/lich`, `/hoc-tap/lich`, `/con/lich` tự chuyển về `/lich`). Máy tính (≥ 768px): dạng LƯỚI GIỜ giống Google Calendar – 7 cột ngày, hàng theo giờ, mỗi buổi là 1 ô đặt đúng giờ, buổi hủy màu xám gạch ngang, buổi bù viền nét đứt, có đường đỏ giờ hiện tại. Điện thoại: dạng danh sách theo ngày (ca học / ca của con có trạng thái điểm danh). Ca dạy hiện "Buổi `<số>`" (BR-LD-09); mọi ca có nhãn Đã dời / Đã hủy / Học bù. | Lịch (`/lich`) |
| BR-LD-10 | UC4 (4.2 Xem lớp học) | Tab "Buổi học" của lớp xem theo tháng, sắp xếp thời gian GIẢM DẦN (buổi mới nhất lên trước), mỗi buổi ghi "Buổi `<số>`" kèm số có mặt / tổng số đã điểm danh, "Chưa điểm danh" (đã tới ngày) hoặc "Sắp tới". Quá trình học của học sinh / phụ huynh cũng sắp giảm dần và ghi số buổi. | Chi tiết lớp – tab Buổi học, Chi tiết lớp tôi học, Quá trình học tập |
| BR-LD-11 | UC15 Xem lịch | Màu theo vai trò: Lịch dạy – xanh lá; Lịch học – xanh dương; Lịch của từng con – mỗi con 1 màu (cam, hồng, tím...). Ô ca của con ghi "`<tên con>` · `<tên lớp>`". | Lịch (`/lich`) |
| BR-LD-12 | UC15 Xem lịch | Bộ lọc ô tick (mặc định bật hết): "Lịch dạy" (khi đã tạo lớp), "Lịch học" (khi đang học ≥ 1 lớp), "Lịch của `<tên con>`" cho từng con đã liên kết – chỉ hiện ô của vai trò tài khoản đang có. Bỏ tick thì ẩn các ca đó. Lựa chọn được nhớ trên máy cho lần mở sau. Khi "Lịch dạy" đang bật có thêm ô chọn lớp dạy ("Tất cả lớp dạy" / 1 lớp). | Lịch (`/lich`) |
| BR-LD-13 | UC15 Xem lịch, UC6 | Lịch chỉ để xem; bấm 1 ca: ca dạy → Chi tiết buổi học (điểm danh, ghi nội dung, dời / hủy – UC6 6.1); ca học → chi tiết buổi của học sinh; ca của con → chi tiết buổi của con (chỉ xem). Tài khoản chưa có vai trò nào: MSG-LD-17. | Lịch (`/lich`) |
| BR-LD-03 | UC6 (6.1 Thay đổi buổi học – dời) | Chỉ dời được buổi chưa hủy, chưa điểm danh, của lớp đang dạy. Nhập ngày mới, giờ bắt đầu, giờ kết thúc (bắt buộc), lý do (không bắt buộc). Thời gian mới phải khác thời gian hiện tại. Buổi đã dời hiện "Dời từ `<ngày giờ gốc>`". | Chi tiết buổi (`/day-hoc/buoi/:id`) |
| BR-LD-04 | UC6 (6.1 Thay đổi buổi học – hủy) | Chỉ hủy được buổi chưa hủy, chưa điểm danh, của lớp đang dạy; phải qua hộp xác nhận, lý do không bắt buộc. Buổi đã hủy: không điểm danh, không tính học phí, không hoàn tác. | Chi tiết buổi |
| BR-LD-05 | UC6 (6.2 Thêm buổi học bù) | Thêm buổi học bù cho lớp đang dạy (nút "Thêm buổi học bù" ở trang Lịch – chỉ hiện với người có lớp đang dạy – hoặc tab Buổi học của lớp): chọn lớp (ở trang Lịch), ngày, giờ bắt đầu, giờ kết thúc (bắt buộc), ghi chú (không bắt buộc). Buổi bù tính học phí theo điểm danh như buổi thường. | Lịch dạy, Chi tiết lớp – tab Buổi học |
| BR-LD-06 | UC6 (6.1, 6.2) | Ngày học (dời / bù) không được trước ngày bắt đầu lớp; ngày học (dời / bù) không được trước hôm nay (MSG-LD-15); giờ kết thúc phải sau giờ bắt đầu; không được trùng giờ với buổi học chưa hủy khác của cùng gia sư trong ngày đó (MSG-LD-05). | Hộp thoại Dời buổi / Thêm buổi học bù |
| BR-LD-07 | UC16 Gửi thông báo qua Zalo (extend 6.1, 6.2) | Sau khi dời / hủy / thêm buổi bù: nếu ô "Tự động gửi thông báo qua Zalo" đang tick (mặc định) thì hệ thống tự gửi mẫu Thay đổi lịch học cho học sinh đang trong lớp + phụ huynh (BR-ZL-12, BR-ZL-14) và hiện toast gộp MSG-ZL-25; không mở hộp Gửi qua Zalo. Bỏ tick thì không gửi. | Hộp Dời buổi / Hủy buổi / Thêm buổi bù |
| BR-LD-08 | UC15 Xem lịch | Mỗi người chỉ thấy lịch trong phạm vi của mình: ca dạy = các lớp mình tạo; ca học = các lớp hồ sơ của mình đang học; ca của con = các lớp con đã liên kết đang học (có buổi dời / hủy / học bù – BR-HT). | Lịch (`/lich`) |
| BR-LD-09 | UC15 Xem lịch | Số buổi ("Buổi 1, Buổi 2...") đánh theo thứ tự thời gian từ ngày bắt đầu lớp, tính cả buổi học bù; buổi đã hủy KHÔNG được đánh số (các buổi sau lùi số lại). Số buổi hiện ở lịch dạy, tab Buổi học, chi tiết buổi, quá trình học. | Lịch dạy, Chi tiết lớp, Chi tiết buổi, Xem buổi (HS/PH) |

### 1.9. BR-BH – Buổi học (chi tiết buổi, nội dung, tài liệu, nhận xét)

| Mã | Use Case | Quy tắc | Màn hình áp dụng |
|---|---|---|---|
| BR-BH-01 | UC7 (7.1 Xem chi tiết buổi học) | Chi tiết buổi gồm: thời gian, trạng thái (đã dời / đã hủy / học bù), link học online, điểm danh, nội dung đã dạy, tài liệu, nhận xét theo buổi, bài tập gắn buổi (danh sách bài tập lọc theo buổi – BR-BT-09). Gia sư chỉ xem được buổi của lớp mình; buổi không tồn tại / của gia sư khác → "không tìm thấy". | Chi tiết buổi (`/day-hoc/buoi/:id`) |
| BR-BH-02 | UC7 (7.1 Xem chi tiết buổi học) | Lớp đã kết thúc hoặc buổi đã hủy → chỉ xem. Buổi chưa tới ngày học → chưa được điểm danh, ghi nội dung, nhận xét (vẫn tải tài liệu lên trước được). | Chi tiết buổi |
| BR-BH-03 | UC7 (7.2 Cập nhật nội dung và tài liệu buổi học) | Ghi / sửa "Nội dung đã dạy" (không bắt buộc, tối đa 2000 ký tự). | Chi tiết buổi |
| BR-BH-04 | UC7 (7.2 Cập nhật nội dung và tài liệu buổi học) | Tải lên tài liệu cho buổi, mỗi lần 1 tệp, mọi định dạng, tối đa 20 MB (MSG-BH-20; bản demo lưu trong trình duyệt nên chỉ nhận 1 MB – MSG-BH-09). Mọi người xem được buổi đều tải xuống được. | Chi tiết buổi, Xem buổi học (HS/PH) |
| BR-BH-05 | UC7 (7.2 Cập nhật nội dung và tài liệu buổi học) | Xóa tài liệu phải qua hộp xác nhận. | Chi tiết buổi |
| BR-BH-06 | UC13 Đánh giá nhận xét học sinh (theo buổi) | Nhận xét theo buổi: mỗi học sinh 1 nhận xét / buổi (tối đa 1000 ký tự); chưa nhập = chưa có nhận xét. Nhận xét đã lưu sửa được (hiện "Đã sửa lúc ..."), KHÔNG xóa được: để trống rồi lưu → MSG-BH-18. Nhận xét đã lưu gửi được qua Zalo (hộp thoại dùng chung, mẫu Gửi nhận xét) hoặc tải về máy (tệp .txt gồm nhận xét cả buổi). | Chi tiết buổi – Nhận xét theo buổi |
| BR-BH-07 | UC14 Theo dõi quá trình học tập | Học sinh / phụ huynh chỉ thấy nhận xét và điểm danh của CHÍNH học sinh đó, không thấy của bạn khác. | Xem buổi học (HS/PH) |

### 1.10. BR-DD – Điểm danh

| Mã | Use Case | Quy tắc | Màn hình áp dụng |
|---|---|---|---|
| BR-DD-01 | UC8 Điểm danh | 3 trạng thái: Có mặt / Vắng có phép / Vắng không phép. Chỉ gia sư điểm danh; học sinh, phụ huynh chỉ xem. | Chi tiết buổi – Điểm danh |
| BR-DD-02 | UC8 Điểm danh | Chỉ điểm danh buổi chưa hủy, đã tới ngày học, của lớp đang dạy. Phải điểm danh đủ mọi học sinh mới lưu (có nút "Tất cả có mặt"). | Chi tiết buổi – Điểm danh |
| BR-DD-03 | UC8 Điểm danh | Danh sách điểm danh: học sinh đang trong lớp + học sinh đã được điểm danh ở buổi đó (vẫn giữ khi sau này bị gỡ khỏi lớp). Hồ sơ chưa liên kết tài khoản vẫn điểm danh được. | Chi tiết buổi – Điểm danh |
| BR-DD-04 | UC8 Điểm danh | Gia sư sửa được điểm danh đã lưu (khi lớp còn đang dạy). Buổi đã điểm danh không dời / hủy được nữa. | Chi tiết buổi – Điểm danh |

### 1.11. BR-HT – Học tập và Con của tôi (chỉ xem)

| Mã | Use Case | Quy tắc | Màn hình áp dụng |
|---|---|---|---|
| BR-HT-01 | UC14 Theo dõi quá trình học tập | "Lớp tôi học": các lớp mà hồ sơ đã gắn với tài khoản đang học (chưa bị gỡ), gồm cả lớp đã kết thúc để xem lại. Mỗi lớp hiện gia sư, môn, lịch cố định, link học online dạng chữ + nút "Sao chép link" (khi lớp đang dạy và có link – BR-LH-17). | Lớp tôi học (`/hoc-tap/lop`) |
| BR-HT-02 | UC14 Theo dõi quá trình học tập | Chi tiết lớp tôi học: các buổi theo tháng, điểm danh của mình từng buổi, dấu "Có nhận xét", tổng số Có mặt / Vắng có phép / Vắng không phép trong tháng. Lớp không thuộc phạm vi → "không tìm thấy". | Chi tiết lớp tôi học (`/hoc-tap/lop/:id`) |
| BR-HT-03 | UC15 Xem lịch | Học sinh / phụ huynh xem lịch học của mình / của con trong trang Lịch chung (BR-LD-02, BR-LD-12): lịch theo tuần các lớp trong phạm vi, có buổi dời / hủy / bù và trạng thái điểm danh. | Lịch (`/lich`) |
| BR-HT-04 | UC14 Theo dõi quá trình học tập | Xem buổi học (HS/PH): điểm danh, nhận xét của gia sư (của chính học sinh đó), nội dung đã dạy, tài liệu (tải xuống), link học online. Buổi không thuộc phạm vi → "không tìm thấy". | Xem buổi (`/hoc-tap/buoi/:id`, `/con/buoi/:id`) |
| BR-HT-05 | UC14, UC17 (bộ chọn con) | "Con của tôi" có bộ chọn con (BR-HS-08); con đang chọn giữ trên đường dẫn (`?con=`). Phụ huynh chỉ thấy lớp của con đã liên kết. | Quá trình học tập (`/con/qua-trinh`), Bài tập / Học phí của con (trang Lịch dùng ô tick từng con – BR-LD-12) |
| BR-HT-06 | UC14 Theo dõi quá trình học tập | "Quá trình học tập": chọn con → chọn lớp (nếu con học nhiều lớp) → thông tin lớp + các buổi theo tháng như BR-HT-02. | Quá trình học tập |

### 1.12. BR-BT – Bài tập

| Mã | Use Case | Quy tắc | Màn hình áp dụng |
|---|---|---|---|
| BR-BT-01 | UC9 (9.1 Tạo bài tập) | 3 loại bài: Trắc nghiệm, Flashcard, Tự luận (loại "Nộp bằng file" đã gộp vào Tự luận); mỗi loại có giao diện tạo và làm riêng. Bài tập thuộc 1 lớp; gắn buổi học là tùy chọn (chỉ buổi chưa hủy của lớp đã chọn). Chỉ chọn được lớp đang dạy; lớp đã kết thúc không tạo bài mới (MSG-BT-05). Lớp chọn sẵn: lớp / buổi đang mở (tạo từ tab Bài tập của lớp / Chi tiết buổi), không có thì lớp đang dạy đầu tiên. | Tạo bài tập (`/day-hoc/bai-tap/moi`) |
| BR-BT-02 | UC9 (9.1 Tạo bài tập) | Giảm bắt buộc, dùng giá trị mặc định: Lớp chọn sẵn (BR-BT-01); Tiêu đề không bắt buộc, tối đa 150 ký tự, để trống thì khi lưu tự đặt "Bài tập ngày `<dd/mm>`" (MSG-BT-06), quá 150 ký tự → MSG-BT-07; Loại bài mặc định Trắc nghiệm; Hạn nộp mặc định 7 ngày sau (21:00; MSG-BT-08), chỉ báo lỗi khi chọn thời điểm đã qua (MSG-BT-09) – kiểm tra khi tạo mới, đổi hạn nộp hoặc bấm "Giao bài"; ô Hạn nộp bị xóa trống thì lưu theo mặc định. Không bắt buộc: Buổi học, Mô tả (tối đa 1000 ký tự), File đính kèm / file đề (nhiều tệp, mọi định dạng, mỗi tệp tối đa 20 MB – MSG-BT-32). Không có thông báo chung "kiểm tra lại các ô". | Tạo / Sửa bài tập |
| BR-BT-03 | UC9 (9.1 Tạo bài tập) | Nội dung theo loại – câu / đáp án / thẻ trống tự bỏ qua khi lưu (MSG-BT-12): Trắc nghiệm – bỏ đáp án trống, bỏ câu không có nội dung hoặc còn dưới 2 đáp án (đáp án đúng tính lại theo vị trí mới); không còn câu nào → MSG-BT-10; câu chưa chọn đáp án đúng → MSG-BT-11; mỗi câu 2-4 đáp án (nút "Thêm đáp án" ẩn khi đủ 4). Flashcard – bỏ thẻ thiếu mặt trước hoặc mặt sau; không còn thẻ nào → MSG-BT-13. Tự luận – nhập đề bài và/hoặc tải file đề, ít nhất 1 trong 2 (MSG-BT-15); file đề nằm ở phần Nội dung (thay cho ô File đính kèm). | Tạo / Sửa bài tập |
| BR-BT-04 | UC9 (9.3 Giao bài tập) | Giao cho: mặc định Cả lớp (= các học sinh ĐANG TRONG LỚP LÚC GIAO; học sinh vào lớp sau không có bài); hoặc Chọn học sinh (ô đánh dấu các học sinh đang trong lớp) – chưa tick ai → MSG-BT-16. | Tạo / Sửa bài tập |
| BR-BT-05 | UC9 (9.3 Giao bài tập) | Trạng thái bài: Nháp / Đã giao. Bài mới và bài nháp có 2 nút "Lưu nháp" và "Giao bài"; bài đã giao chỉ có "Lưu thay đổi" (không quay về Nháp). Học sinh chỉ thấy bài đã giao cho chính mình. | Tạo / Sửa bài tập, Chi tiết bài tập |
| BR-BT-06 | UC16 Gửi thông báo qua Zalo (extend 9.1, 9.3) | Giao bài (bài mới hoặc bài nháp): nếu ô "Tự động gửi thông báo qua Zalo" đang tick (mặc định) thì hệ thống tự gửi mẫu Giao bài tập (tên bài, lớp, hạn nộp) cho học sinh được giao + phụ huynh (BR-ZL-12, BR-ZL-14), toast gộp MSG-ZL-25, rồi mở Chi tiết bài (không mở hộp Gửi qua Zalo). Bài đã giao vẫn có nút "Gửi qua Zalo" để gửi lại thủ công. Lúc giao lưu thời điểm giao (assignedAt) để xét BR-ZL-15. | Tạo / Sửa bài tập, Chi tiết bài tập |
| BR-BT-07 | UC9 (9.4 Cập nhật bài tập) | Bài chưa có bài nộp: sửa được mọi phần. Bài đã có bài nộp: chỉ sửa Tiêu đề, Mô tả, Hạn nộp; khóa Lớp, Buổi học, Loại, File đính kèm, câu hỏi / đáp án / thẻ / đề bài, danh sách được giao (MSG-BT-17). Lớp đã kết thúc: không sửa (MSG-BT-04). | Sửa bài tập (`/day-hoc/bai-tap/:id/sua`) |
| BR-BT-08 | UC9 (9.5 Xóa bài tập) | Xóa phải qua hộp xác nhận (MSG-BT-22). Bài đã có bài nộp không xóa được (MSG-BT-21). Lớp đã kết thúc: không có nút Xóa. | Chi tiết bài tập |
| BR-BT-09 | UC9 (9.6 Theo dõi nộp bài) | Gia sư chỉ thấy bài của lớp mình dạy. Danh sách có tab Còn hạn (mặc định) / Hết hạn / Nháp, lọc theo lớp và loại bài. Mỗi bài: tiêu đề, loại, lớp, hạn nộp, "Đã nộp x/y", "Chờ chấm z" (bài nháp: "Chưa giao"). Còn hạn xếp hạn gần nhất lên trước; Hết hạn xếp hạn mới nhất lên trước. Tab Bài tập của lớp và mục "Bài tập gắn buổi" dùng chung danh sách này (lọc theo lớp / buổi; không có bài còn hạn thì mở tab đầu tiên có bài). | Bài tập (`/day-hoc/bai-tap`), Chi tiết lớp – tab Bài tập, Chi tiết buổi |
| BR-BT-10 | UC9 (9.6 Theo dõi nộp bài) | Trạng thái của từng học sinh: Chưa nộp / Đã nộp (chờ chấm) / Đã chấm / Quá hạn (hết hạn mà chưa nộp). Chi tiết bài có bảng học sinh được giao: Họ tên (ghi "Đã rời lớp" nếu đã bị gỡ), Trạng thái, Thời gian nộp (+ "Đã sửa lúc ..."), Điểm (flashcard: "Thuộc x/y thẻ"). | Chi tiết bài tập (`/day-hoc/bai-tap/:id`) |
| BR-BT-11 | UC16 Gửi thông báo qua Zalo (extend 9.6) | Nhắc nộp: nút "Nhắc nộp" từng học sinh Chưa nộp và "Nhắc tất cả chưa nộp", chỉ khi bài còn hạn và lớp đang dạy. Mở hộp "Gửi qua Zalo" dùng chung (mẫu Nhắc nộp bài): 1 em hoặc mọi học sinh Chưa nộp, chọn gửi học sinh và / hoặc phụ huynh (BR-ZL-03, BR-ZL-04). | Chi tiết bài tập |
| BR-BT-12 | UC9 (9.7 Chấm và nhận xét bài làm) | Hộp Chấm bài hiện bài làm MỚI NHẤT theo loại: đáp án đã chọn (trắc nghiệm), câu trả lời và / hoặc file bài làm có nút tải (tự luận), tỷ lệ thẻ đã thuộc (flashcard). Tự luận: nhập điểm 0-10, tối đa 1 chữ số thập phân (nhận cả dấu phẩy). Trắc nghiệm: điểm tự tính, gia sư sửa được. Flashcard: không có điểm. Nhận xét không bắt buộc, tối đa 1000 ký tự. Lưu → Đã chấm. Lớp đã kết thúc vẫn chấm được. | Chi tiết bài tập – hộp Chấm bài |
| BR-BT-13 | UC9 (9.7), UC10 (10.1 Làm bài tập) | Trắc nghiệm tự chấm khi nộp: số câu đúng / tổng câu × 10, làm tròn 1 chữ số thập phân (câu bỏ trống tính sai). Trắc nghiệm và Flashcard được ghi nhận kết quả ngay khi nộp nên chuyển thẳng sang Đã chấm; gia sư vẫn sửa điểm / thêm nhận xét được. | Làm bài tập, Chi tiết bài tập |
| BR-BT-14 | UC10 (10.1 Làm bài tập) | "Bài tập của tôi": chỉ bài đã giao cho chính mình ở các lớp đang học. Tab Cần làm (Chưa nộp) / Đã nộp (Đã nộp + Đã chấm) / Quá hạn. Mỗi bài: tiêu đề, loại, lớp, hạn nộp, trạng thái, điểm (nếu có). Mở bài không được giao → "không tìm thấy" (MSG-BT-36). | Bài tập của tôi (`/hoc-tap/bai-tap`), Làm bài tập (`/hoc-tap/bai-tap/:id`) |
| BR-BT-15 | UC10 (10.1 Làm bài tập) | Giao diện làm bài: Trắc nghiệm – chọn 1 đáp án mỗi câu, hiện số câu đã làm. Tự luận – ô câu trả lời (tối đa 5000 ký tự) và / hoặc file bài làm, ít nhất 1 trong 2 (MSG-BT-40); đề có file thì tải file đề. Flashcard – bấm để lật thẻ, nút Trước / Sau, đánh dấu Đã thuộc / Chưa thuộc (thẻ không đánh dấu = chưa thuộc), thanh tiến độ, nút "Hoàn thành". Nút tải file đính kèm / file đề chỉ hiện khi đề có file. | Làm bài tập |
| BR-BT-16 | UC10 (10.1 Làm bài tập) | File bài làm tự luận: chỉ nhận PDF, DOCX, XLSX, PPTX, JPG, PNG, tối đa 20 MB (MSG-BT-31, MSG-BT-32); bản demo lưu tệp trong trình duyệt nên chỉ nhận tối đa 1 MB mỗi tệp (MSG-BT-33). Được nộp nhiều tệp. | Làm bài tập |
| BR-BT-17 | UC10 (10.1 Làm bài tập) | Nộp phải qua hộp xác nhận: Trắc nghiệm, Flashcard – MSG-BT-41, MSG-BT-42; Tự luận – MSG-BT-43. Quá hạn (kể cả vừa hết hạn lúc bấm nộp) → không làm / nộp được. Lớp đã kết thúc → không nộp được. | Làm bài tập |
| BR-BT-18 | UC10 (10.1 Làm bài tập) | Sửa bài đã nộp: Trắc nghiệm nộp 1 lần, không sửa được. Flashcard: học lại không giới hạn (BR-BT-36). Tự luận: nút "Sửa bài nộp" chỉ hiện khi CHƯA ĐẾN HẠN NỘP VÀ GIA SƯ CHƯA CHẤM; mở lại bài cũ để sửa (đổi câu trả lời, thêm / xóa file), vẫn cần ít nhất 1 trong 2; Lưu → ghi đè bài cũ, cập nhật thời gian sửa, hiện "Đã sửa lúc ...". Đã chấm hoặc quá hạn → khóa, chỉ xem. | Làm bài tập |
| BR-BT-19 | UC10 (10.2 Xem điểm và nhận xét) | Nộp xong học sinh thấy điểm (flashcard: số thẻ đã thuộc) và nhận xét; trắc nghiệm hiện đáp án đúng và đáp án đã chọn từng câu. | Làm bài tập |
| BR-BT-20 | UC10 (10.2 Xem điểm và nhận xét) | "Bài tập của con": phụ huynh chỉ xem, có bộ chọn con (BR-HT-05). Danh sách như BR-BT-14 kèm nhận xét của gia sư; không mở làm bài, không sửa. | Bài tập của con (`/con/bai-tap`) |
| BR-BT-21 | UC9, UC10 | Quyền: gia sư chỉ thấy bài của lớp mình; học sinh chỉ thấy bài giao cho mình; phụ huynh chỉ thấy bài của con đã liên kết. Mở id không thuộc quyền → "không tìm thấy" (BR-CHUNG-09). | Mọi trang Bài tập |
| BR-BT-22 | UC9, UC10 | Lớp đã kết thúc: không tạo bài mới, không sửa / xóa / giao / nhắc nộp; bài cũ vẫn xem được (MSG-BT-04); gia sư vẫn chấm được bài đã nộp. | Bài tập, Chi tiết bài tập, Làm bài tập |
| BR-BT-23 | UC9 (9.2 Đề xuất bài tập bằng AI) | AI là một phần của hệ thống (tự huấn luyện), không phải actor bên ngoài; bản prototype chỉ MÔ PHỎNG, không gọi API thật. AI nằm ngay trong form Tạo / Sửa bài tập (không có màn hình riêng): nút "✨ Tạo bằng AI" ở khung Nội dung (lớp luôn được chọn sẵn), ẩn khi bài đã có bài nộp. Chỉ gia sư, chỉ lớp mình đang dạy. Dùng cho 3 loại bài, loại bài lấy theo form. | Tạo / Sửa bài tập |
| BR-BT-24 | UC9 (9.2 Đề xuất bài tập bằng AI) | Bước 1 – Tải tài liệu: bắt buộc 1 tệp PDF, DOCX hoặc TXT, tối đa 20 MB (MSG-BT-32); hiện tên tệp, dung lượng, nút "Chọn file khác". "Phân tích tài liệu" chờ 2 giây (MSG-BT-60). Mô phỏng: lấy tài liệu mẫu theo MÔN của lớp; không phân tích được → MSG-BT-61. Tệp tải lên không được lưu. Trong cùng 1 lần mở form, lần bấm "Tạo bằng AI" sau giữ lại tài liệu đã phân tích (cùng môn) và vào thẳng bước 2, có nút "Đổi tài liệu". | Hộp thoại Tạo bằng AI |
| BR-BT-25 | UC9 (9.2 Đề xuất bài tập bằng AI) | Bước 2 – Chọn phần: ô đánh dấu các phần của tài liệu, chọn ít nhất 1; bấm tên phần để xem trước nội dung. | Hộp thoại Tạo bằng AI |
| BR-BT-26 | UC9 (9.2 Đề xuất bài tập bằng AI) | Bước 3 – Yêu cầu: Mức độ Dễ / Trung bình / Khó (bắt buộc, không chọn sẵn); Số câu (Trắc nghiệm) / Số thẻ (Flashcard) 1-20, mặc định 5; Tự luận không có số câu. | Hộp thoại Tạo bằng AI |
| BR-BT-27 | UC9 (9.2 Đề xuất bài tập bằng AI) | Tham khảo kết quả học tập: đối tượng là học sinh được giao nếu form đang "Chọn học sinh" đúng 1 em, còn lại là cả lớp (học sinh đang trong lớp). Lấy 3 bài tập (đã giao, của lớp) được chấm gần nhất có điểm (flashcard không có điểm nên không tính): điểm TB từng bài và điểm TB chung, làm tròn 1 chữ số. Gợi ý: TB < 5 → Dễ; 5 đến < 8 → Trung bình; ≥ 8 → Khó; chưa có điểm → MSG-BT-67. Nút "Dùng gợi ý" chọn sẵn mức độ gợi ý. | Hộp thoại Tạo bằng AI |
| BR-BT-28 | UC9 (9.2 Đề xuất bài tập bằng AI) | "Đề xuất" chờ 2,5 giây (MSG-BT-68). Lấy câu / thẻ / đề từ bộ câu hỏi soạn sẵn theo phần + mức độ + loại bài. Trắc nghiệm, Flashcard: chia đều số câu giữa các phần đã chọn (phần dư chia cho các phần đầu); phần không đủ câu → lấy thêm ở mức gần nhất của cùng phần (Dễ → Trung bình → Khó; Trung bình → Dễ → Khó; Khó → Trung bình → Dễ), vẫn thiếu thì bù từ phần khác; ít hơn số yêu cầu ở đúng mức độ → MSG-BT-69. Tự luận: đề xuất 1 đề bài. | Hộp thoại Tạo bằng AI |
| BR-BT-29 | UC9 (9.2 Đề xuất bài tập bằng AI) | Kết quả: Trắc nghiệm, Flashcard – danh sách đề xuất, mặc định tick hết, bỏ tick được, mỗi câu hiện đáp án đúng, tên phần và mức độ (mức khác mức đã chọn tô vàng). Tự luận – hiện đề bài đề xuất. Nút: "Thêm vào bài", "Tạo lại" (tránh trùng các câu vừa đưa nếu còn câu khác), "Quay lại" (về bước 3), "Bỏ qua" (đóng, không thêm gì; đã có kết quả → MSG-BT-72). | Hộp thoại Tạo bằng AI |
| BR-BT-30 | UC9 (9.2 Đề xuất bài tập bằng AI) | "Thêm vào bài": Trắc nghiệm, Flashcard – thêm các câu / thẻ đã tick vào CUỐI danh sách của form (phải tick ít nhất 1; câu / thẻ hoàn toàn trống trong form được bỏ đi). Tự luận – điền vào ô Đề bài; ô đang có chữ → MSG-BT-71. Tiêu đề đang trống → điền sẵn "Luyện tập: `<tên các phần>` - `<mức độ>`". AI KHÔNG tự lưu, KHÔNG tự giao bài: gia sư chỉnh sửa rồi bấm Lưu nháp / Giao bài như bình thường. | Tạo / Sửa bài tập |
| BR-BT-31 | UC9 (9.2 Đề xuất bài tập bằng AI) | Câu hỏi / thẻ / đề bài thêm từ AI có nhãn nhỏ "AI" trong form, sửa / xóa như câu tự soạn. Bài có dùng AI: lưu aiGenerated = true và aiSource {fileName, docTitle, sectionTitles, level} (lần dùng AI gần nhất); hiện badge "✨ AI đề xuất" ở danh sách và chi tiết bài tập, dòng "Nguồn AI" ở chi tiết. Nhãn và badge AI chỉ gia sư thấy; học sinh, phụ huynh không thấy. | Tạo / Sửa bài tập, Bài tập, Chi tiết bài tập |
| BR-BT-32 | UC9 (9.1 Tạo bài tập) | Cạnh tên loại bài trong form hiện cách chấm: Trắc nghiệm "Tự động chấm"; Tự luận "Gia sư chấm"; Flashcard "Không chấm điểm". | Tạo / Sửa bài tập |
| BR-BT-33 | UC9 (9.2 Đề xuất bài tập bằng AI) | Hộp thoại "Tạo bằng AI" có thanh tiến trình 3 bước; trên điện thoại hiện toàn màn hình (nội dung tự cuộn, nút luôn ở dưới), trên máy tính là hộp thoại giữa màn hình. Đang phân tích / đang tạo câu hỏi thì không đóng được hộp thoại. | Hộp thoại Tạo bằng AI |
| BR-BT-34 | UC9 (9.1 Tạo bài tập), UC10 (10.1 Làm bài tập) | Trắc nghiệm có thể đặt "Thời gian làm bài (phút)" (không bắt buộc, 1-180). Học sinh bấm "Bắt đầu làm bài" thì hệ thống ghi giờ bắt đầu và đếm ngược "Còn lại `<mm:ss>`"; rời trang không dừng giờ. Thời gian còn tới hạn nộp ít hơn thời gian làm bài thì hiện cảnh báo ngay trên nút "Bắt đầu làm bài" (MSG-BT-83), không cần xác nhận. Hết giờ (hoặc tới hạn nộp trước khi hết giờ) → hệ thống tự nộp các đáp án đã chọn đúng lúc đó (MSG-BT-82). Bài không đặt thời gian làm như cũ. Giờ bắt đầu và đáp án đang chọn lưu ở bảng quizAttempts (bản chạy thử: tự nộp khi trang đang mở hoặc khi học sinh mở lại bài). | Tạo / Sửa bài tập, Làm bài tập |
| BR-BT-35 | UC9 (9.1 Tạo bài tập) | Gắn bài với buổi học: gia sư tạo bài từ mục "Bài tập gắn buổi" của Chi tiết buổi học, hệ thống chọn sẵn lớp và buổi đó. | Chi tiết buổi học, Tạo bài tập |
| BR-BT-36 | UC9 (9.1 Tạo bài tập), UC10 (10.1 Làm bài tập) | Flashcard KHÔNG có hạn nộp (01/10/2026): form ẩn ô Hạn nộp, hiện MSG-BT-84; danh sách / chi tiết ghi hạn nộp "Không giới hạn"; không bao giờ Quá hạn (luôn ở tab Còn hạn / Cần làm); báo cáo, tóm tắt giai đoạn xếp bài theo ngày tạo. Học sinh làm lần đầu như cũ; sau đó bấm "Học lại" ở khung Kết quả (lớp đang dạy) bao nhiêu lần cũng được: thẻ đánh dấu lại từ đầu, "Hoàn thành" → hộp xác nhận MSG-BT-42 → ghi đè kết quả lần trước, tăng số lần học, toast MSG-BT-86; nhận xét của gia sư giữ nguyên. Kết quả hiện "Đã học `<n>` lần · Lần gần nhất: `<dd/mm/yyyy HH:mm>`" (MSG-BT-85); cột Điểm của gia sư "Thuộc x/y thẻ · `<n>` lần". Tin Zalo của bài flashcard không ghi hạn nộp. | Tạo / Sửa bài tập, Làm bài tập, Bài tập, Chi tiết bài tập |

### 1.13. BR-HP – Học phí

| Mã | Use Case | Quy tắc | Màn hình áp dụng |
|---|---|---|---|
| BR-HP-01 | UC11 (11.3 Tính học phí) | Kỳ tính phí theo THÁNG. KHÔNG có thanh toán online: gia sư tự ghi nhận khoản đã thu. Gia sư chỉ xem / thao tác học phí các lớp mình dạy. | Học phí (`/day-hoc/hoc-phi`), Chi tiết học phí, Chi tiết lớp – tab Học phí |
| BR-HP-02 | UC11 (11.3 Tính học phí) | Lớp theo buổi: chỉ tính các buổi ĐÃ ĐIỂM DANH trong tháng. Có mặt luôn tính. Vắng có phép / Vắng không phép theo quy tắc của lớp (BR-LH-09): Không tính / Luôn tính / Chỉ tính khi vượt N buổi trong tháng (N buổi vắng đầu tiên của loại đó trong tháng không tính, từ buổi thứ N+1 mới tính). Buổi hủy không tính; buổi học bù tính theo điểm danh như buổi thường. Tiền gốc = số buổi tính tiền × đơn giá. Mỗi loại vắng đếm riêng theo N riêng. Ví dụ: có phép "vượt 2", không phép "Luôn tính"; tháng đó vắng có phép 3 buổi, không phép 1 buổi → tính tiền 1 buổi có phép (buổi thứ 3) + 1 buổi không phép. Lớp chưa thiết lập mức phí → không phát sinh học phí (BR-LH-05). | Chi tiết học phí, Học phí |
| BR-HP-03 | UC11 (11.3 Tính học phí, 11.1) | Buổi đã tới ngày mà chưa điểm danh: CHƯA tính tiền, hiện cảnh báo (MSG-HP-05, MSG-HP-18). Buổi chưa tới ngày không tính, không cảnh báo. Buổi đã điểm danh nhưng không có học sinh đó (chưa vào lớp / đã rời lớp) bỏ qua. | Học phí, Chi tiết học phí |
| BR-HP-04 | UC11 (11.3 Tính học phí) | Lớp theo tháng: mỗi tháng học sinh còn trong lớp tính đủ 1 tháng (kể cả vào lớp giữa tháng), vắng không tự trừ. Lớp theo khóa: tính 1 lần vào tháng học sinh vào lớp (tháng muộn hơn giữa ngày vào lớp và ngày bắt đầu lớp); đóng được nhiều đợt cho tháng đó. | Học phí, Chi tiết học phí |
| BR-HP-05 | UC11 (11.3 Tính học phí) | Học phí phát sinh từ tháng học sinh vào lớp đến tháng hiện tại. Gỡ khỏi lớp: không phát sinh từ tháng sau tháng bị gỡ (lưu ngày gỡ removedAt). Kết thúc lớp: không phát sinh từ tháng sau tháng kết thúc. Mở lại lớp / thêm lại học sinh thì tính tiếp. | Học phí, Chi tiết học phí, Học phí của tôi / của con |
| BR-HP-06 | UC11 (11.3 Tính học phí – điều chỉnh) | Mức phí riêng từng học sinh (số nguyên ≥ 0; để trống = dùng mức phí lớp) thay mức phí của lớp, chỉ ảnh hưởng các tháng chưa chốt. Lớp theo khóa có học sinh vào giữa khóa: gia sư tự đặt mức phí riêng thấp hơn (hệ thống không tự giảm). | Chi tiết học phí – hộp thoại Mức phí riêng |
| BR-HP-07 | UC11 (11.3 Tính học phí – điều chỉnh) | Điều chỉnh theo tháng (chỉ tháng chưa chốt): số tiền nguyên khác 0 (dương = cộng, âm = trừ), lý do bắt buộc (tối đa 200 ký tự); phải thu sau điều chỉnh không được âm. Xóa được điều chỉnh của tháng chưa chốt (có xác nhận). Học sinh, phụ huynh thấy điều chỉnh kèm lý do. | Chi tiết học phí – hộp thoại Thêm điều chỉnh |
| BR-HP-08 | UC11 (11.3 Tính học phí) | Chốt học phí tháng: nút "Chốt học phí tháng" theo lớp ở trang Học phí / tab Học phí (chốt mọi học sinh chưa chốt của lớp trong tháng), hoặc "Chốt học phí tháng này" ở Chi tiết học phí (1 học sinh). Hộp xác nhận hiện danh sách số tiền sẽ chốt; còn buổi chưa điểm danh thì cảnh báo nhưng vẫn cho chốt. Chỉ chốt được tháng hiện tại hoặc các tháng trước. | Học phí, Chi tiết lớp – tab Học phí, Chi tiết học phí |
| BR-HP-09 | UC11 (11.3 Tính học phí) | Chưa chốt = Tạm tính (tính trực tiếp từ điểm danh, mức phí, điều chỉnh). Đã chốt = lưu cố định số buổi tính tiền, tiền gốc, tổng điều chỉnh, phải thu (bảng feeClosings); sửa điểm danh hoặc mức phí sau đó KHÔNG làm đổi tháng đã chốt. Mở chốt chỉ khi tháng đó chưa có khoản thu nào (có xác nhận). | Chi tiết học phí |
| BR-HP-10 | UC11 (11.2 Ghi nhận thanh toán học phí) | Ghi nhận thanh toán: chỉ cho tháng đã chốt và còn nợ; nút "Ghi nhận thanh toán" có ngay trên dòng học sinh còn nợ ở bảng trang Học phí / tab Học phí (02/10/2026) và ở Chi tiết học phí. Bắt buộc số tiền (nguyên, > 0, ≤ còn nợ) và ngày đóng (không sau hôm nay); không bắt buộc hình thức (Tiền mặt / Chuyển khoản), ghi chú. Được đóng nhiều lần. Nhập nhầm thì xóa khoản thu (có xác nhận). | Học phí – bảng học sinh (nút "Ghi nhận thanh toán" trên dòng còn nợ), Chi tiết học phí – hộp thoại Ghi nhận thanh toán |
| BR-HP-11 | UC11, UC17 | Trạng thái học phí 1 học sinh / 1 lớp / 1 tháng: Tạm tính (chưa chốt) / Chưa đóng (đã chốt, chưa thu) / Đóng một phần / Đã đóng đủ (đã thu ≥ phải thu, kể cả phải thu = 0). Còn nợ = phải thu - đã thu. | Mọi màn hình Học phí |
| BR-HP-12 | UC11 (11.1 Xem học phí và công nợ) | Trang Học phí: chọn tháng (mặc định tháng hiện tại), lọc Lớp, Trạng thái; 4 thẻ số Phải thu, Đã thu, Còn nợ, Số học sinh còn nợ (tính theo các dòng đang lọc, gồm cả tạm tính); bảng Học sinh, Lớp, Số buổi tính tiền (chỉ lớp theo buổi, lớp khác "—"), Phải thu, Đã thu, Còn nợ, Trạng thái. Điện thoại hiện dạng thẻ. Bấm 1 dòng → Chi tiết học phí. Tab Học phí của lớp dùng chung bảng này (lớp đã kết thúc mở sẵn tháng kết thúc lớp). | Học phí, Chi tiết lớp – tab Học phí |
| BR-HP-13 | UC11 (11.1, 11.2, 11.3) | Chi tiết học phí 1 học sinh trong 1 lớp: mức phí đang áp dụng, chọn tháng (các tháng có học phí, mới nhất trước); bảng điểm danh trong tháng (lớp theo buổi) có cột Tính tiền / Không tính; tiền gốc, các khoản điều chỉnh, phải thu, đã thu, còn nợ, trạng thái; lịch sử thanh toán. Lớp / học sinh không thuộc gia sư → "không tìm thấy" (MSG-HP-12). | Chi tiết học phí (`/day-hoc/hoc-phi/:classId/:studentId`) |
| BR-HP-14 | UC16 Gửi thông báo qua Zalo (extend 11.1, 11.3) | Gửi thông báo học phí (chỉ tháng đã chốt còn nợ) bằng 1 nút "Gửi qua Zalo", bấm là gửi NGAY, KHÔNG mở hộp thoại (02/10/2026): ở trang Học phí / tab Học phí theo từng lớp (gửi mọi học sinh còn nợ của lớp trong tháng) và ở Chi tiết học phí (1 học sinh). Mỗi học sinh 1 tin, gửi SĐT phụ huynh, không có thì SĐT học sinh; không có cả hai thì ghi "Không có SĐT" và liệt kê tên trong toast (MSG-HP-48). Nội dung MSG-ZL-14. | Học phí, Chi tiết học phí |
| BR-HP-15 | UC17 Theo dõi học phí | Học phí của tôi (học sinh) / Học phí của con (phụ huynh, có bộ chọn con – BR-HT-05): CHỈ XEM. Theo từng lớp đang học, từng tháng (mới nhất trước): số buổi tính tiền (lớp theo buổi) hoặc mức phí, tiền gốc, điều chỉnh kèm lý do, phải thu, đã đóng, còn nợ, trạng thái, lịch sử thanh toán. Tháng chưa chốt có nhãn "Tạm tính - có thể thay đổi". Đầu trang: tổng còn nợ các tháng đã chốt và tổng tạm tính các tháng chưa chốt. Không có nút thanh toán. | Học phí của tôi (`/hoc-tap/hoc-phi`), Học phí của con (`/con/hoc-phi`) |
| BR-HP-16 | UC11, UC17 | Tiền hiển thị dạng `1.200.000đ`; điều chỉnh có dấu `+50.000đ` / `-100.000đ`. | Mọi màn hình Học phí |
| BR-HP-17 | UC11 (11.1 Xem học phí và công nợ) | MÃ QR NHẬN HỌC PHÍ (01/10/2026): mỗi gia sư 1 mã QR dùng chung mọi lớp (lưu ở tài khoản gia sư). Trang Học phí có khung "Mã QR nhận học phí": "Tải ảnh QR" (chưa có) / "Đổi ảnh QR", "Xóa mã QR" (qua hộp xác nhận MSG-HP-44). Chỉ nhận ảnh PNG, JPG (MSG-HP-45); nghiệp vụ không giới hạn thêm, bản demo tối đa 1 MB (MSG-HP-46). Toast MSG-HP-43. KHÔNG có thanh toán online: chuyển khoản xong gia sư tự ghi nhận thanh toán (BR-HP-10). | Học phí (`/day-hoc/hoc-phi`) |
| BR-HP-18 | UC17 Theo dõi học phí | Học sinh / phụ huynh thấy khung "Mã QR chuyển khoản học phí" ở Học phí của tôi / Học phí của con: mã QR của gia sư các lớp đang học (gia sư nào đã tải QR), ghi "Gia sư `<tên>`" (MSG-HP-42). Chỉ xem. | Học phí của tôi, Học phí của con |
| BR-HP-19 | UC16 Gửi thông báo qua Zalo (extend 11.1, 11.3) | Tin thông báo học phí theo mẫu nhiều dòng MSG-ZL-14 (gửi học sinh hay phụ huynh đều dùng chung câu; không có hạn thanh toán). Gia sư đã tải mã QR: tin tự kèm ảnh mã QR và thêm dòng "Anh/chị có thể quét mã QR đính kèm để chuyển khoản."; chưa có QR thì gửi tin chữ. | Học phí, Chi tiết học phí |
| BR-HP-20 | UC16 Gửi thông báo qua Zalo (extend 11.3) | Chốt học phí xong (theo lớp hoặc 1 học sinh) hệ thống KHÔNG mở hộp thoại nào (bỏ hộp Gửi qua Zalo tự mở – 02/10/2026); tháng vừa chốt còn nợ thì hiện ngay nút "Gửi qua Zalo" (BR-HP-14) để gia sư bấm gửi thông báo số tiền. | Học phí, Chi tiết học phí |

### 1.14. BR-NX – Nhận xét

| Mã | Use Case | Quy tắc | Màn hình áp dụng |
|---|---|---|---|
| BR-NX-01 | UC13 Đánh giá nhận xét học sinh | Trang Nhận xét có 2 tab: "Nhật ký học tập" (mặc định – BR-NX-11 đến BR-NX-14) và "Danh sách nhận xét": mọi nhận xét theo buổi (có nội dung) và theo giai đoạn của các lớp gia sư dạy, lọc theo lớp, học sinh, loại (Theo buổi / Theo giai đoạn); mỗi dòng: học sinh, lớp, loại, thời gian, trích nội dung, "Đã sửa lúc ..." nếu có. | Nhận xét (`/day-hoc/nhan-xet`) |
| BR-NX-02 | UC13 Đánh giá nhận xét học sinh (theo giai đoạn) | Nút "Thêm nhận xét giai đoạn" ở trang Nhận xét, Chi tiết học sinh (chọn sẵn học sinh và lớp đang học đầu tiên; chỉ hiện khi học sinh đang học ít nhất 1 lớp đang dạy) và tab Học sinh của Chi tiết lớp (chọn sẵn lớp; chỉ lớp đang dạy có học sinh). Chỉ chọn lớp đang dạy; không có lớp nào → MSG-NX-13. | Nhận xét, Chi tiết học sinh, Chi tiết lớp – tab Học sinh, Thêm nhận xét giai đoạn (`/day-hoc/nhan-xet/moi`) |
| BR-NX-03 | UC13 Đánh giá nhận xét học sinh (theo giai đoạn) | Bắt buộc: Lớp, Học sinh (đang trong lớp), Từ ngày, Đến ngày (≥ Từ ngày), Nội dung (tối đa 2000 ký tự). Không bắt buộc: Điểm mạnh, Cần cải thiện (mỗi ô tối đa 1000 ký tự). Mặc định Từ ngày = ngày 1 tháng hiện tại, Đến ngày = hôm nay. | Thêm / Sửa nhận xét giai đoạn |
| BR-NX-04 | UC13 Đánh giá nhận xét học sinh (theo giai đoạn) | Khung "Tóm tắt giai đoạn" tự tính theo lớp, học sinh, khoảng ngày: số buổi Có mặt / Vắng có phép / Vắng không phép (buổi chưa hủy đã điểm danh trong khoảng); số bài được giao (bài đã giao cho học sinh có hạn nộp trong khoảng) / đã nộp; điểm trung bình các bài đã chấm có điểm (làm tròn 1 chữ số, chưa có → "Chưa có"). Hiện ở form, chi tiết và phiếu in. | Thêm / Sửa nhận xét giai đoạn, Chi tiết nhận xét, Phiếu nhận xét |
| BR-NX-05 | UC13 Đánh giá nhận xét học sinh (theo giai đoạn) | Lưu xong chuyển tới Chi tiết nhận xét (toast MSG-NX-10) có nút "Sửa" (lớp đang dạy), "Gửi qua Zalo" (hộp thoại dùng chung, mẫu Gửi nhận xét) và "Tải nhận xét". | Chi tiết nhận xét (`/day-hoc/nhan-xet/:id`) |
| BR-NX-06 | UC13 Đánh giá nhận xét học sinh (sửa nhận xét) | Sửa được nhận xét theo buổi (ở Chi tiết buổi) và nhận xét giai đoạn (không đổi lớp, học sinh; đổi được khoảng ngày, nội dung, điểm mạnh, cần cải thiện). Lưu cập nhật thời gian sửa (updatedAt) và hiện "Đã sửa lúc `<dd/mm/yyyy HH:mm>`". Lớp đã kết thúc: nhận xét chỉ xem (MSG-NX-12). | Chi tiết buổi, Sửa nhận xét giai đoạn (`/day-hoc/nhan-xet/:id/sua`) |
| BR-NX-07 | UC13 Đánh giá nhận xét học sinh (sửa nhận xét) | KHÔNG có chức năng xóa nhận xét (cả theo buổi và theo giai đoạn). | Mọi màn hình Nhận xét |
| BR-NX-08 | UC13 Đánh giá nhận xét học sinh (theo giai đoạn) | "Tải nhận xét" mở trang in phiếu nhận xét và tự gọi hộp thoại in của trình duyệt (window.print). Phiếu gồm: tên gia sư, lớp, học sinh, giai đoạn, tóm tắt giai đoạn, nội dung, điểm mạnh, cần cải thiện, ngày lập. Khi in, CSS @media print ẩn menu, header và các nút; trang có hướng dẫn MSG-NX-14 và nút "In / Lưu PDF". | Phiếu nhận xét (`/day-hoc/nhan-xet/:id/in`) |
| BR-NX-09 | UC14 Theo dõi quá trình học tập | Học sinh (Chi tiết lớp tôi học) và phụ huynh (Quá trình học tập, có bộ chọn con) xem phần "Nhận xét giai đoạn" của CHÍNH học sinh đó trong lớp đang xem, mới nhất trước, chỉ xem. | Chi tiết lớp tôi học (`/hoc-tap/lop/:id`), Quá trình học tập (`/con/qua-trinh`) |
| BR-NX-10 | UC13, UC14 | Gia sư chỉ thấy nhận xét các lớp mình dạy; mở nhận xét không thuộc quyền → "không tìm thấy" (MSG-NX-11). Học sinh chỉ thấy của mình; phụ huynh chỉ thấy của con đã liên kết. | Mọi màn hình Nhận xét |
| BR-NX-11 | UC13 Đánh giá nhận xét học sinh (theo buổi) | Tab "Nhật ký học tập": cột trái là danh sách học sinh theo lớp (lớp đang dạy trước; mỗi lớp thu gọn được, hiện số học sinh; học sinh đã rời lớp ghi "Đã rời lớp"), tìm theo họ tên, lọc theo lớp. Bên phải: các học sinh cùng lớp (bấm để chuyển, nút trước / sau), chọn tháng (mặc định tháng này), nút "Xuất ảnh", "Xuất Excel". Mặc định chọn học sinh đầu tiên của lớp đầu tiên. | Nhận xét (`/day-hoc/nhan-xet`) – tab Nhật ký học tập |
| BR-NX-12 | UC13 Đánh giá nhận xét học sinh (theo buổi) | Bảng nhật ký của 1 học sinh trong 1 lớp, 1 tháng – mỗi buổi 1 dòng (bỏ buổi đã hủy, buổi học sinh chưa vào / đã rời lớp): STT (Buổi `<số>` hoặc "Học bù", giờ học, học phí/buổi nếu lớp Theo buổi có mức phí), Ngày (thứ, dd/mm; vắng thì ghi loại vắng), Nội dung (nội dung đã dạy viết hoa + "BTVN:" tên các bài tập gắn buổi đã giao cho học sinh; chưa có thì "Chưa ghi nội dung." / "Sắp tới"), BTVN (%), Ý thức, Nhận xét, Ghi chú, Sửa. Tiêu đề bảng: "`<tên học sinh>` – `<tên lớp>` \| Tháng mm/yyyy". | Nhận xét – tab Nhật ký học tập |
| BR-NX-13 | UC13 Đánh giá nhận xét học sinh (theo buổi) | BTVN (%) do hệ thống tự tính từ các bài tập gắn buổi đã giao cho học sinh: bài có điểm → điểm × 10%; flashcard → % thẻ đã thuộc (lần học mới nhất); quá hạn chưa nộp → 0%; chưa tới hạn / chờ chấm → chưa tính; lấy trung bình, làm tròn số nguyên. Không có bài → "-"; có bài nhưng chưa tính được → "Chưa có". Màu: ≥ 80% xanh, 50–79% vàng, < 50% đỏ. | Nhận xét – tab Nhật ký học tập |
| BR-NX-14 | UC13 Đánh giá nhận xét học sinh (theo buổi) | Nút bút chì (chỉ buổi đã tới ngày học của lớp đang dạy) mở hộp sửa 1 dòng: Ý thức (Tốt / Khá / Trung bình / Chưa tốt, không bắt buộc), Nhận xét (tối đa 1000 ký tự), Ghi chú (tối đa 500 ký tự). Ý thức, ghi chú, nhận xét lưu cùng bảng nhận xét theo buổi (sessionComments thêm attitude, note). Nhận xét đã lưu không xóa được (MSG-NX-22); ý thức, ghi chú xóa được. Nội dung đã dạy, bài tập sửa ở Chi tiết buổi học. Học sinh / phụ huynh thấy Ý thức ở Xem buổi học; Ghi chú chỉ gia sư thấy (và có trong ảnh / Excel xuất ra). | Nhận xét – tab Nhật ký học tập, Xem buổi học (HS/PH) |
| BR-NX-15 | UC13 Đánh giá nhận xét học sinh (theo buổi) | "Xuất ảnh": tải bảng của học sinh đang xem thành ảnh PNG (không có cột Sửa) để gửi phụ huynh. "Xuất Excel": tải tệp CSV (mở bằng Excel, giữ tiếng Việt) gồm STT, Ngày, Giờ, Học phí/buổi, Điểm danh, Nội dung, BTVN, BTVN (%), Ý thức, Nhận xét, Ghi chú. Tháng không có buổi thì 2 nút bị khóa. | Nhận xét – tab Nhật ký học tập |

### 1.15. BR-BC – Báo cáo thống kê

| Mã | Use Case | Quy tắc | Màn hình áp dụng |
|---|---|---|---|
| BR-BC-01 | UC12 Xem báo cáo thống kê | Chỉ gia sư xem; chỉ số liệu các lớp mình dạy (tài khoản chưa dạy lớp nào → trang 403 như nhóm Dạy học). Không có bảng dữ liệu riêng: tính trực tiếp từ buổi học, điểm danh, bài tập, bài nộp, học phí (src/utils/report.js). Có 3 tab: Chuyên cần, Học phí, Kết quả học tập. | Báo cáo thống kê (`/day-hoc/bao-cao`) |
| BR-BC-02 | UC12 Xem báo cáo thống kê | Bộ lọc dùng chung cho 3 tab: Lớp ("Tất cả lớp" hoặc 1 lớp, gồm cả lớp đã kết thúc); Học sinh (không bắt buộc, chỉ hiện khi đã chọn 1 lớp, liệt kê mọi học sinh từng ở trong lớp, ghi "(đã rời lớp)" nếu đã bị gỡ); Khoảng thời gian. Đổi bộ lọc thì số liệu cập nhật ngay, có Loading ngắn (MSG-BC-03). Dòng dưới bộ lọc ghi khoảng ngày đang xem (MSG-BC-04). | Báo cáo thống kê |
| BR-BC-03 | UC12 Xem báo cáo thống kê | Khoảng thời gian tính TRỌN THÁNG: Tháng này (mặc định, ngày 1 → cuối tháng hiện tại) / Tháng trước / 3 tháng gần nhất / 6 tháng / 12 tháng (tính cả tháng hiện tại, từ ngày 1 của tháng đầu tới cuối tháng hiện tại) / Tùy chọn (Từ ngày, Đến ngày bắt buộc, Đến ngày ≥ Từ ngày, tối đa 12 tháng theo lịch – MSG-BC-01, MSG-BC-02). Khoảng sai thì không tính số liệu. | Báo cáo thống kê |
| BR-BC-04 | UC12 Xem báo cáo thống kê | Chuyên cần – cách tính: chỉ các buổi CHƯA HỦY đã điểm danh, có ngày trong khoảng. Số buổi đã điểm danh = số buổi khác nhau có điểm danh; Có mặt / Vắng có phép / Vắng không phép = số lượt điểm danh theo trạng thái; Tỷ lệ có mặt = Có mặt / tổng lượt điểm danh × 100 (làm tròn 1 chữ số). Buổi đã tới ngày nhưng chưa điểm danh không tính, ghi chú số buổi (MSG-BC-06). | Báo cáo – tab Chuyên cần |
| BR-BC-05 | UC12 Xem báo cáo thống kê | Chuyên cần – hiển thị: 4 thẻ số (Số buổi đã điểm danh, Tỷ lệ có mặt, Vắng có phép, Vắng không phép); biểu đồ đường tỷ lệ có mặt theo từng tháng (tháng không có điểm danh để trống); bảng theo học sinh (Học sinh, Lớp, Số buổi, Có mặt, Vắng có phép, Vắng không phép, Tỷ lệ có mặt), tỷ lệ thấp nhất lên đầu; tỷ lệ < 80% tô màu cảnh báo. | Báo cáo – tab Chuyên cần |
| BR-BC-06 | UC12, UC11 (11.1) | Học phí – cách tính: dùng hàm tính học phí của GĐ5f (calcMonthFee) cho từng học sinh, từng lớp, từng tháng trong khoảng (chỉ tháng có phát sinh học phí). Tháng đã chốt lấy số đã chốt; tháng chưa chốt là tạm tính. Phải thu, Đã thu, Còn nợ = cộng các tháng; Tỷ lệ đã thu = Đã thu / Phải thu × 100. Trạng thái 1 học sinh: xét các tháng đã chốt (Đã đóng đủ / Đóng một phần / Chưa đóng), có tháng chưa chốt thì gắn thêm nhãn "Tạm tính"; chỉ có tháng chưa chốt → "Tạm tính". | Báo cáo – tab Học phí |
| BR-BC-07 | UC12 Xem báo cáo thống kê | Học phí – hiển thị: 4 thẻ số (Phải thu, Đã thu, Còn nợ, Tỷ lệ đã thu); biểu đồ cột Phải thu và Đã thu theo từng tháng; bảng theo học sinh (Học sinh, Lớp, Phải thu, Đã thu, Còn nợ, Trạng thái), còn nợ nhiều nhất lên đầu. | Báo cáo – tab Học phí |
| BR-BC-08 | UC12, UC9 (9.6) | Kết quả học tập – cách tính: bài ĐÃ GIAO có hạn nộp trong khoảng; mỗi cặp (bài, học sinh được giao) là 1 lượt. Số bài đã giao = số bài khác nhau; Tỷ lệ nộp bài = lượt đã nộp / tổng lượt × 100; Điểm trung bình = trung bình điểm các bài đã chấm CÓ ĐIỂM (flashcard không có điểm nên không tính); Số bài quá hạn chưa nộp = lượt có trạng thái Quá hạn; Tỷ lệ hoàn thành flashcard = trung bình tỷ lệ thẻ đã thuộc của các bài flashcard đã nộp. Tháng của bài = tháng của hạn nộp. | Báo cáo – tab Kết quả học tập |
| BR-BC-09 | UC12 Xem báo cáo thống kê | Kết quả học tập – hiển thị: 4 thẻ số (Số bài đã giao, Tỷ lệ nộp bài, Điểm trung bình, Số bài quá hạn chưa nộp); biểu đồ đường điểm trung bình theo từng tháng; biểu đồ cột phân bố điểm các bài đã chấm: < 5 / 5 – < 6,5 / 6,5 – < 8 / ≥ 8; bảng theo học sinh (Học sinh, Lớp, Số bài được giao, Đã nộp, Quá hạn, Điểm TB, Hoàn thành flashcard). | Báo cáo – tab Kết quả học tập |
| BR-BC-10 | UC12 Xem báo cáo thống kê | Chọn 1 học sinh: cả 3 tab chỉ tính số liệu của học sinh đó (chuyên cần: buổi chưa điểm danh chỉ đếm từ ngày học sinh vào lớp); bảng hiện "Chi tiết từng tháng" (Tháng + các cột số liệu) thay cho danh sách học sinh. | Báo cáo thống kê |
| BR-BC-11 | UC12 Xem báo cáo thống kê | Không có dữ liệu trong khoảng: tab hiện MSG-BC-05 (tab Chuyên cần vẫn ghi chú số buổi chưa điểm danh nếu có). | Báo cáo thống kê |
| BR-BC-12 | UC12 Xem báo cáo thống kê | Tiền dạng `1.200.000đ` (trục biểu đồ viết gọn `1,2tr`, `150k`); phần trăm làm tròn 1 chữ số; điểm dạng `7.8/10`; không có số liệu hiện "—". Biểu đồ tự co giãn theo bề rộng; điện thoại: thẻ số 2 cột, bảng chuyển dạng thẻ. Số liệu tính trong useMemo (chỉ tính lại khi dữ liệu hoặc bộ lọc đổi); trang Báo cáo tải riêng khi mở (thư viện biểu đồ recharts). | Báo cáo thống kê |

### 1.16. BR-TC – Trang chủ (Dashboard)

| Mã | Use Case | Quy tắc | Màn hình áp dụng |
|---|---|---|---|
| BR-TC-01 | Tất cả | Trang chủ người dùng thường: đầu trang "Xin chào, `<họ tên>`", ngày hôm nay dạng "Thứ Hai, 28/09/2026", nút "Tạo lớp" (BR-CHUNG-02). Các khối tự hiện theo quan hệ (BR-CHUNG-01), thứ tự Dạy học → Học tập → Con của tôi, mỗi khối có tiêu đề nhóm. Không có quan hệ nào → MSG-TC-01. Vào trang có Loading ngắn. Mọi số liệu dùng chung hàm tính của trang chi tiết tương ứng (src/utils/dashboard.js gọi sessions.js, assignments.js, fee.js, report.js, relations.js) nên luôn khớp. | Trang chủ (`/`) |
| BR-TC-02 | UC15 Xem lịch | Dạy học – Lịch dạy hôm nay: mọi buổi hôm nay của các lớp gia sư dạy (theo giờ bắt đầu): giờ, lớp, trạng thái buổi (Bình thường / Đã dời / Học bù / Đã hủy), trạng thái điểm danh ("Đã điểm danh (có mặt x/y)" / "Chưa điểm danh"), nút "Điểm danh" (buổi chưa hủy chưa điểm danh) hoặc "Xem" → Chi tiết buổi học. Không có buổi → MSG-TC-02. Kèm "Ngày mai: `<n>` buổi" (buổi chưa hủy). | Trang chủ – khối Dạy học |
| BR-TC-03 | UC8 Điểm danh | Việc cần làm – "Buổi đã qua chưa điểm danh": buổi của lớp ĐANG DẠY, chưa hủy, từ ngày bắt đầu lớp, đã kết thúc (ngày trước hôm nay, hoặc hôm nay và đã qua giờ kết thúc), chưa có điểm danh. Mới nhất trước; mỗi dòng mở Chi tiết buổi học. | Trang chủ – khối Dạy học |
| BR-TC-04 | UC9 (9.7 Chấm và nhận xét bài làm) | Việc cần làm – "Bài nộp chờ chấm": tổng số bài nộp chưa chấm của các bài đã giao (cùng cách tính cột "Chờ chấm" của danh sách bài tập – BR-BT-09); mỗi dòng là 1 bài tập (số bài chờ chấm) mở Chi tiết bài tập. | Trang chủ – khối Dạy học |
| BR-TC-05 | UC11 (11.3 Tính học phí) | Việc cần làm – "Lớp chưa chốt học phí tháng `<mm/yyyy>`" (THÁNG TRƯỚC): số lớp còn học sinh có học phí tháng trước chưa chốt (cùng cách tính nút "Chốt học phí tháng" – BR-HP-08); mỗi dòng mở trang Học phí đã chọn sẵn tháng trước và lớp đó (`/day-hoc/hoc-phi?thang=<tháng>&lop=<lớp>`). | Trang chủ – khối Dạy học, Học phí |
| BR-TC-06 | UC11 (11.1 Xem học phí và công nợ) | Việc cần làm – "Học sinh còn nợ học phí": số học sinh (khác nhau) và tổng tiền còn nợ của các tháng ĐÃ CHỐT (tháng tạm tính chưa tính là nợ), mọi lớp của gia sư; mỗi dòng (học sinh – lớp – số nợ, nợ nhiều nhất trước) mở Chi tiết học phí. | Trang chủ – khối Dạy học |
| BR-TC-07 | Tất cả | Việc cần làm: mỗi mục có số và tối đa 3 dòng chi tiết có link ("... và `<n>` mục khác" nếu nhiều hơn); mục = 0 thì ẩn; tất cả = 0 → MSG-TC-03. | Trang chủ – khối Dạy học |
| BR-TC-08 | UC12 Xem báo cáo thống kê | Dạy học – Tóm tắt tháng này: Lớp đang dạy (lớp đang hoạt động), Tổng học sinh (học sinh khác nhau đang trong các lớp đang dạy), Tỷ lệ có mặt và Đã thu / Phải thu (bằng trang Báo cáo với bộ lọc Tất cả lớp – Tháng này; Phải thu gồm tháng tạm tính – bằng trang Học phí tháng hiện tại). | Trang chủ – khối Dạy học |
| BR-TC-09 | UC10 (10.1), UC15, UC17 | Học tập: Buổi học sắp tới (các lớp đang học, từ bây giờ tới hết 7 ngày, tối đa 5 buổi, có nhãn Đã dời / Đã hủy / Học bù, bấm mở buổi); Bài tập cần làm (bài Chưa nộp, hạn gần nhất trước, tối đa 5, còn ≤ 3 ngày tô cảnh báo "Sắp hết hạn", nút "Làm bài"); Kết quả mới (3 bài được chấm gần nhất: điểm hoặc số thẻ đã thuộc, nhận xét ngắn); Học phí còn nợ (tổng các tháng đã chốt – như trang Học phí của tôi) và link "Xem Học phí của tôi". Mỗi phần không có dữ liệu → MSG-TC-04. | Trang chủ – khối Học tập |
| BR-TC-10 | UC14, UC17 | Con của tôi: mỗi con 1 thẻ (các hồ sơ cùng 1 tài khoản gộp thành 1 con – BR-HT-05): buổi học sắp tới gần nhất (buổi chưa hủy trong 7 ngày), tỷ lệ có mặt tháng này (cộng số liệu Báo cáo của từng lớp con học), số bài chưa nộp (như tab Cần làm của Bài tập của con), điểm mới nhất, học phí còn nợ (các tháng đã chốt). Link Lịch học / Quá trình học tập / Bài tập / Học phí đã chọn sẵn đúng con (`?con=<con>`). | Trang chủ – khối Con của tôi |
| BR-TC-11 | UC3 (3.1 Xem / tìm tài khoản) | Tổng quan Admin: 3 thẻ số Tổng tài khoản / Đang hoạt động / Đã khóa (bấm mở danh sách đã lọc); thẻ "Đăng ký mới trong 30 ngày" (tài khoản thường có ngày tạo trong 30 ngày gần nhất, gồm hôm nay); bảng "Tài khoản mới nhất" (5 tài khoản thường tạo gần nhất: họ tên, tên đăng nhập, ngày tạo, trạng thái; bấm mở Chi tiết tài khoản). KHÔNG hiện dữ liệu nghiệp vụ (BR-QT-05). | Tổng quan (`/admin`) |
| BR-TC-12 | Tất cả | Giao diện: máy tính các khối dạng lưới 2 cột; điện thoại (≥ 360px) 1 cột, ô số 2 cột. Tiền dạng `1.200.000đ`, phần trăm 1 chữ số. | Trang chủ, Tổng quan Admin |

---

## 2. Thông điệp (MSG)

### 2.1. MSG-CHUNG

| Mã | Loại | Nội dung | Khi nào hiển thị |
|---|---|---|---|
| MSG-CHUNG-01 | Trang lỗi | Bạn không có quyền truy cập trang này | Vào trang không đủ quyền (BR-CHUNG-03) |
| MSG-CHUNG-02 | Trang lỗi | Không tìm thấy trang | Đường dẫn không tồn tại (BR-CHUNG-07) |
| MSG-CHUNG-03 | Trang lỗi | Đã có lỗi xảy ra (mô tả: Trang gặp lỗi khi hiển thị. Bấm Thử lại hoặc chọn trang khác trên menu.) + nút Thử lại | Trang gặp lỗi khi hiển thị (BR-CHUNG-10) |
| MSG-CHUNG-04 | Toast lỗi | Không lưu được dữ liệu: bộ nhớ trình duyệt đã đầy. Hãy xóa bớt tệp đính kèm lớn rồi thử lại. | Lưu vào LocalStorage thất bại (BR-CHUNG-11) |

### 2.2. MSG-TK – Tài khoản

| Mã | Loại | Nội dung | Khi nào hiển thị |
|---|---|---|---|
| MSG-TK-01 | Lỗi | Tên đăng nhập/SĐT hoặc mật khẩu không đúng. | Đăng nhập: không tìm thấy tài khoản hoặc sai mật khẩu |
| MSG-TK-02 | Lỗi | Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên qua email admin@sogiasu.vn. | Đăng nhập đúng mật khẩu nhưng tài khoản bị khóa |
| MSG-TK-03 | Lỗi | Tên đăng nhập đã được sử dụng. | Đăng ký: tên đăng nhập trùng |
| MSG-TK-04 | Lỗi | Số điện thoại đã được sử dụng bởi tài khoản khác. | Đăng ký / Thông tin cá nhân: SĐT trùng |
| MSG-TK-06 | – | (Bỏ 30/09/2026: bỏ cảnh báo khi không nhập SĐT) | – |
| MSG-TK-07 | Thành công | Đăng ký thành công! Vui lòng đăng nhập để bắt đầu sử dụng. | Trang Đăng nhập, ngay sau khi đăng ký xong |
| MSG-TK-08 | – | (Bỏ 30/09/2026: không làm chức năng Quên mật khẩu / Đổi mật khẩu) | – |
| MSG-TK-09 | – | (Bỏ 30/09/2026: không làm chức năng Quên mật khẩu / Đổi mật khẩu) | – |
| MSG-TK-10 | – | (Bỏ 30/09/2026: không làm chức năng Quên mật khẩu / Đổi mật khẩu) | – |
| MSG-TK-11 | – | (Bỏ 30/09/2026: không làm chức năng Quên mật khẩu / Đổi mật khẩu) | – |
| MSG-TK-12 | Toast | Đã lưu thông tin cá nhân | Thông tin cá nhân: lưu thành công |
| MSG-TK-13 | – | (Bỏ 30/09/2026: không làm chức năng Quên mật khẩu / Đổi mật khẩu) | – |
| MSG-TK-14 | – | (Bỏ 30/09/2026: không làm chức năng Quên mật khẩu / Đổi mật khẩu) | – |
| MSG-TK-15 | – | (Bỏ 30/09/2026: không làm chức năng Quên mật khẩu / Đổi mật khẩu) | – |
| MSG-TK-16 | Lỗi | Vui lòng nhập họ tên. | Đăng ký / Thông tin cá nhân: bỏ trống Họ tên |
| MSG-TK-17 | Lỗi | Họ tên tối đa 50 ký tự. | Họ tên dài hơn 50 ký tự |
| MSG-TK-18 | Lỗi | Vui lòng nhập tên đăng nhập. | Đăng ký: bỏ trống Tên đăng nhập |
| MSG-TK-19 | Lỗi | Tên đăng nhập 4-30 ký tự, chỉ gồm chữ thường không dấu, số, dấu chấm (.) và gạch dưới (_). | Đăng ký: tên đăng nhập sai định dạng |
| MSG-TK-20 | Lỗi | Vui lòng nhập mật khẩu. | Đăng nhập / Đăng ký: bỏ trống mật khẩu |
| MSG-TK-21 | Lỗi | Mật khẩu phải có ít nhất 8 ký tự, gồm cả chữ và số. | Đăng ký: mật khẩu sai quy tắc BR-TK-03 |
| MSG-TK-22 | Lỗi | Vui lòng nhập lại mật khẩu. | Bỏ trống ô Nhập lại mật khẩu |
| MSG-TK-23 | Lỗi | Mật khẩu nhập lại không khớp. | Đăng ký: nhập lại mật khẩu khác mật khẩu |
| MSG-TK-24 | Lỗi | Số điện thoại phải gồm 10 chữ số và bắt đầu bằng số 0. | SĐT sai định dạng |
| MSG-TK-26 | Lỗi | Vui lòng nhập tên đăng nhập hoặc số điện thoại. | Đăng nhập: bỏ trống ô tài khoản |
| MSG-TK-27 | – | (Bỏ 30/09/2026: không làm chức năng Quên mật khẩu / Đổi mật khẩu) | – |
| MSG-TK-28 | – | (Bỏ 30/09/2026: không làm chức năng Quên mật khẩu / Đổi mật khẩu) | – |
| MSG-TK-29 | – | (Bỏ 30/09/2026: không làm chức năng Quên mật khẩu / Đổi mật khẩu) | – |
| MSG-TK-30 | – | (Bỏ 30/09/2026: không làm chức năng Quên mật khẩu / Đổi mật khẩu) | – |
| MSG-TK-31 | Toast | Bạn đã đăng xuất | Bấm Đăng xuất trong menu avatar |
| MSG-TK-32 | Thông tin | Vui lòng đăng nhập để tiếp tục. / Vui lòng đăng nhập (hoặc đăng ký tài khoản) để mở link liên kết. | Trang Đăng nhập khi bị chuyển tới từ 1 trang bên trong (khác Trang chủ) lúc chưa đăng nhập (câu thứ hai khi đang mở link liên kết) |
| MSG-TK-33 | – | (Bỏ 30/09/2026: không làm chức năng Quên mật khẩu / Đổi mật khẩu) | – |
| MSG-TK-34 | – | (Bỏ 30/09/2026: không làm chức năng Quên mật khẩu / Đổi mật khẩu) | – |
| MSG-TK-35 | – | (Bỏ 30/09/2026: không làm chức năng Quên mật khẩu / Đổi mật khẩu) | – |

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
| MSG-LH-03 | – | (Bỏ 30/09/2026: Môn học không bắt buộc) | – |
| MSG-LH-04 | – | (Bỏ 30/09/2026: Mức phí không bắt buộc – xem MSG-LH-31) | – |
| MSG-LH-05 | – | (Bỏ 30/09/2026: Ngày bắt đầu mặc định hôm nay) | – |
| MSG-LH-06 | Lỗi | Ngày kết thúc phải từ ngày bắt đầu trở đi. | Ngày kết thúc dự kiến < Ngày bắt đầu |
| MSG-LH-07 | – | (Bỏ 30/09/2026: Lịch cố định không bắt buộc – xem MSG-LH-37) | – |
| MSG-LH-08 | – | (Bỏ 30/09/2026: thay bằng MSG-LH-32, MSG-LH-33) | – |
| MSG-LH-09 | Lỗi | Trùng lịch với lớp `<tên lớp>` (`<thứ>`, `<giờ bắt đầu>`-`<giờ kết thúc>`). | Lưu lớp có lịch trùng lớp đang dạy khác của mình |
| MSG-LH-10 | Lỗi | Số buổi N phải là số nguyên từ 1 đến 31. | Chọn "Chỉ tính khi vượt N buổi trong tháng" nhưng N sai |
| MSG-LH-30 | Lỗi | Link không hợp lệ. | Link học online sai định dạng |
| MSG-LH-31 | Lỗi | Mức phí phải là số nguyên từ 0 trở lên. | Mức phí có nhập nhưng không phải số nguyên ≥ 0 |
| MSG-LH-32 | Lỗi | Giờ kết thúc phải sau giờ bắt đầu. | Dòng lịch cố định thiếu giờ hoặc giờ kết thúc không sau giờ bắt đầu (hiện dưới dòng đó) |
| MSG-LH-33 | Lỗi | Các buổi trong lịch cố định bị trùng giờ. | Các dòng lịch của cùng lớp trùng giờ nhau |
| MSG-LH-34 | Lỗi | Vui lòng nhập họ tên học sinh. | Form Tạo lớp – "Tạo hồ sơ mới": bấm "Thêm" khi bỏ trống Họ tên |
| MSG-LH-35 | Lỗi | Số điện thoại gồm 10 chữ số và bắt đầu bằng 0. | Form Tạo lớp – "Tạo hồ sơ mới": SĐT học sinh / SĐT phụ huynh sai định dạng |
| MSG-LH-36 | Thông tin | Chưa thiết lập học phí / (gợi ý ô Mức phí) Để trống nếu chưa thiết lập học phí. | Lớp chưa có mức phí (danh sách, chi tiết lớp, chi tiết học phí); ô Mức phí đang trống |
| MSG-LH-37 | Thông tin | Chưa có lịch cố định / (trong form) Chưa có lịch cố định. Lớp chưa có buổi học nào cho tới khi thêm lịch. | Lớp chưa có dòng lịch cố định nào |
| MSG-LH-38 | Gợi ý | Khi học sinh nghỉ, bạn có thể điều chỉnh học phí ở trang Học phí. | Dưới ô Hình thức học phí khi chọn Theo tháng / Theo khóa |
| MSG-LH-39 | Gợi ý | Chỉ Tên lớp là bắt buộc, các ô khác bổ sung sau cũng được. / (ô Ngày bắt đầu) Mặc định hôm nay. | Đầu form Tạo / Sửa lớp; dưới ô Ngày bắt đầu |
| MSG-LH-40 | Gợi ý | Có mặt: luôn tính. Buổi bị hủy: không tính. Mỗi loại vắng đếm riêng số buổi trong tháng; "vượt N buổi" nghĩa là N buổi đầu không tính, từ buổi thứ N+1 mới tính. | Khung Quy tắc tính phí khi vắng (Theo buổi) |
| MSG-LH-41 | Gợi ý | Không bắt buộc. Học sinh chỉ được thêm vào lớp khi bấm "Tạo lớp". Học sinh có tài khoản: gửi link liên kết tài khoản của hồ sơ (ở tab Học sinh hoặc Chi tiết hồ sơ) để các em xem được lớp. | Phần Học sinh của form Tạo lớp |
| MSG-LH-43 | Gợi ý | Thêm hồ sơ học sinh vào lớp bằng "Thêm học sinh". Học sinh có tài khoản: gửi "Link liên kết tài khoản" của hồ sơ để các em xem được lớp. | Tab Học sinh của Chi tiết lớp (lớp đang dạy) |
| MSG-LH-42 | Thông tin | Bạn chưa có hồ sơ học sinh nào. Hãy chuyển sang "Tạo hồ sơ mới". / Không tìm thấy hồ sơ phù hợp. | Phần Học sinh – "Chọn từ hồ sơ có sẵn": chưa có hồ sơ / tìm không có kết quả |
| MSG-LH-11 | Toast | Đã tạo lớp / Đã tạo lớp và thêm `<n>` học sinh / Đã lưu thay đổi lớp `<tên lớp>` | Tạo lớp (không / có học sinh) / Sửa lớp thành công |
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
| MSG-LH-22 | – | (Bỏ từ GĐ5f: mọi tab của lớp đã có màn hình thật – tab Học phí xem MSG-HP) | – |
| MSG-LH-23 | Trống | Lớp chưa có học sinh (mô tả: Thêm học sinh từ hồ sơ có sẵn hoặc tạo hồ sơ mới.) | Tab Học sinh: lớp chưa có ai |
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
| MSG-LK-01 | Lỗi | Link không hợp lệ hoặc đã hết hiệu lực. (kèm: Vui lòng liên hệ gia sư để được gửi lại link đúng.) | Mở link sai mã / link hồ sơ đã dùng xong / mã link lớp cũ (đã bỏ) |
| MSG-LK-02 | Cảnh báo | Tài khoản quản trị viên không dùng được link liên kết. | Admin mở link |
| MSG-LK-05 | Cảnh báo | Bạn là gia sư tạo hồ sơ này nên không thể liên kết. | Gia sư mở link hồ sơ của chính mình |
| MSG-LK-06 | Cảnh báo | Tài khoản của bạn đã liên kết với hồ sơ này rồi. | Mở link hồ sơ đã gắn với chính tài khoản này |
| MSG-LK-07 | Cảnh báo | Hồ sơ này đã được liên kết với tài khoản khác. | Mở link hồ sơ đã gắn với tài khoản khác |
| MSG-LK-08 | Cảnh báo | Tài khoản của bạn đã liên kết với hồ sơ học sinh khác của gia sư này (`<tên hồ sơ>`). | Mở link hồ sơ khi đã có hồ sơ khác với cùng gia sư |
| MSG-LK-09 | Cảnh báo | Bạn chính là học sinh của hồ sơ này nên không thể liên kết làm phụ huynh. | Học sinh mở link phụ huynh của chính mình |
| MSG-LK-10 | Cảnh báo | Bạn đã liên kết với học sinh này rồi. | Mở link phụ huynh khi đã liên kết |
| MSG-LK-11 | Tiêu đề | `<tên gia sư>` mời bạn liên kết tài khoản với hồ sơ học sinh `<tên hồ sơ>` / Liên kết để theo dõi việc học của `<tên học sinh>` (gia sư `<tên gia sư>`) | Trang mở link: link hồ sơ / link phụ huynh |
| MSG-LK-12 | Thông tin | Sau khi liên kết, bạn xem được lịch học, bài tập, học phí của học sinh này. | Trang mở link phụ huynh |
| MSG-LK-13 | Thông tin | Bạn đang đăng nhập bằng tài khoản @`<tên đăng nhập>`. Không phải bạn? | Trang mở link (hợp lệ) |
| MSG-LK-14 | Toast | Đã liên kết tài khoản với hồ sơ học sinh `<tên hồ sơ>` / Đã liên kết với học sinh `<tên học sinh>` | Xác nhận link hồ sơ / link phụ huynh |
| MSG-LK-16 | Toast | Đã tạo link | Bấm "Tạo link" (chỉ có khi hồ sơ chưa có link) |
| MSG-LK-17 | Thông tin | Chưa có link. | Khu vực link khi chưa có link đang dùng được |
| MSG-LK-18 | Toast | Đã sao chép link | Bấm "Sao chép link" thành công (link liên kết, link học online) |
| MSG-LK-19 | Toast lỗi | Không sao chép được. Vui lòng thử lại. | Trình duyệt không cho sao chép |

### 2.7. MSG-ZL – Gửi qua Zalo

| Mã | Loại | Nội dung | Khi nào hiển thị |
|---|---|---|---|
| MSG-ZL-01 | Nhãn | Thay đổi lịch học / Giao bài tập / Nhắc nộp bài / Nhắc học phí / Gửi nhận xét / Link liên kết (+ mẫu "Nhắc hạn nộp (tự động)" chỉ dùng khi gửi tự động) | Tên 6 mẫu thông báo |
| MSG-ZL-02 | Lỗi | Số điện thoại phải gồm 10 chữ số và bắt đầu bằng số 0. | Ô "SĐT khác" sai định dạng |
| MSG-ZL-03 | Lỗi | Vui lòng chọn ít nhất 1 người nhận. | Bấm Gửi qua Zalo khi chưa chọn người nhận |
| MSG-ZL-04 | Thông tin | Học sinh: `<SĐT che>` / Phụ huynh: `<SĐT che>` / Không có SĐT | Ô chọn người nhận của từng học sinh |
| MSG-ZL-05 | Thông tin | Đã chọn `<n>` người nhận. | Dưới danh sách người nhận |
| MSG-ZL-06 | Thông tin | Không có học sinh phù hợp để gửi. | Mẫu + đối tượng không có học sinh nào |
| MSG-ZL-07 | Toast | Đã gửi `<X>` thông báo qua Zalo | Gửi thành công |
| MSG-ZL-08 | Toast lỗi | Không gửi được cho: `<tên, ...>` (không có SĐT). | Có học sinh trong danh sách không có SĐT học sinh lẫn phụ huynh |
| MSG-ZL-09 | Thông tin | Mỗi người nhận có nội dung riêng theo tên học sinh. Tin chỉ gửi một chiều, không có phản hồi. / Chọn người nhận để xem trước nội dung. | Khung Xem trước nội dung |
| MSG-ZL-10 | Nội dung tin | [Sổ Gia Sư] `<lời chào>` `<nội dung theo mẫu>` Ghi chú: `<ghi chú thêm>`. Lời chào: "Chào `<tên học sinh>`," (học sinh) / "Kính gửi phụ huynh em `<tên học sinh>`," (phụ huynh) | Mọi tin gửi qua Zalo (phần Ghi chú chỉ có khi có nhập) |
| MSG-ZL-11 | Nội dung – Thay đổi lịch học | lớp "`<tên lớp>`" dời buổi học `<thời gian cũ>` sang `<thời gian mới>`. Lý do: `<lý do>`. Link học online: `<link>` / lớp "`<tên lớp>`" hủy buổi học `<thời gian>`. Lý do: `<lý do>`. / lớp "`<tên lớp>`" có buổi học bù vào `<thời gian>`. (`<ghi chú buổi bù>`) Link học online: `<link>` | Mẫu Thay đổi lịch học (phần lý do, ghi chú, link chỉ có khi có dữ liệu) |
| MSG-ZL-12 | Nội dung – Giao bài tập | lớp "`<tên lớp>`" có bài tập mới "`<tiêu đề>`" (`<loại bài>`)(, hạn nộp `<hạn nộp>` – không có với flashcard). Vào mục "Bài tập của tôi" trên Sổ Gia Sư để làm bài. | Mẫu Giao bài tập |
| MSG-ZL-13 | Nội dung – Nhắc nộp bài | em `<tên>` chưa nộp (flashcard: chưa học) bài tập "`<tiêu đề>`" của lớp "`<tên lớp>`"(, hạn nộp `<hạn nộp>` – không có với flashcard). | Mẫu Nhắc nộp bài |
| MSG-ZL-14 | Nội dung – Nhắc học phí | (tin nhiều dòng, thay cả lời chào chung MSG-ZL-10) [Sổ Gia Sư] / Chào anh/chị, học phí tháng `<mm/yyyy>` của bé `<tên>` – lớp `<tên lớp>`: / 💰 Học phí: `<phải thu>` / 💵 Đã đóng: `<đã đóng>` / 📌 Còn lại: `<còn nợ>` / Anh/chị sắp xếp thanh toán giúp em nhé. Cảm ơn anh/chị ạ! / (có mã QR) Anh/chị có thể quét mã QR đính kèm để chuyển khoản. / (có ghi chú) Ghi chú: `<ghi chú thêm>` | Mẫu Nhắc học phí (gửi học sinh hay phụ huynh đều như nhau) |
| MSG-ZL-15 | Nội dung – Gửi nhận xét | nhận xét buổi học `<thời gian>` lớp "`<tên lớp>`" của em `<tên>`: `<nhận xét>` / nhận xét giai đoạn `<dd/mm/yyyy – dd/mm/yyyy>` lớp "`<tên lớp>`" của em `<tên>`: `<nội dung>`. Điểm mạnh: `<điểm mạnh>`. Cần cải thiện: `<cần cải thiện>`. | Mẫu Gửi nhận xét |
| MSG-ZL-16 | Nội dung – Link liên kết | gia sư `<tên gia sư>` mời em `<tên>` liên kết tài khoản Sổ Gia Sư với hồ sơ học sinh của mình. Bấm link để đăng nhập và xác nhận: `<link>` / gia sư `<tên gia sư>` mời phụ huynh liên kết để theo dõi việc học của em `<tên>`. Bấm link để đăng nhập và xác nhận: `<link>` | Mẫu Link liên kết (link hồ sơ / link phụ huynh) |
| MSG-ZL-23 | Gợi ý | Dùng khi người nhận chưa có trong danh sách. | Ô "SĐT khác (không bắt buộc)" |
| MSG-ZL-24 | Lỗi | Gửi thất bại cho: `<tên, ...>`. Vui lòng thử lại. | Zalo báo lỗi khi gửi cho 1 hoặc nhiều người nhận |
| MSG-ZL-25 | Toast | `<thông báo thành công>`. Đã gửi Zalo tới `<n>` người. / `<thông báo thành công>`. Đã gửi Zalo tới `<n>` người, `<m>` người không có SĐT. (vd: Đã dời buổi học. Đã gửi Zalo tới 4 người, 2 người không có SĐT.) | Lưu thành công có gửi tự động (dời / hủy / thêm buổi bù, sửa lịch cố định, giao bài) |
| MSG-ZL-26 | Nhãn | Tự động gửi thông báo qua Zalo (gợi ý: Gửi cho học sinh đang trong lớp và phụ huynh của các em khi lưu. / Khi lịch cố định thay đổi: gửi lịch mới và ngày áp dụng cho học sinh đang trong lớp và phụ huynh. / Khi bấm “Giao bài”: gửi tên bài, lớp, hạn nộp cho học sinh được giao và phụ huynh.) | Ô tick ở hộp buổi học / Sửa lớp / Tạo – Sửa bài tập |
| MSG-ZL-27 | Nội dung – Thay đổi lịch học (lịch cố định) | lớp "`<tên lớp>`" đổi lịch học cố định thành: `<lịch cố định mới>`, áp dụng từ ngày `<dd/mm/yyyy>`. Link học online: `<link>` (nếu có) | Gửi tự động khi sửa lịch cố định |
| MSG-ZL-28 | Nội dung – Nhắc hạn nộp (tự động) | em `<tên>` chưa nộp bài tập "`<tiêu đề>`" của lớp "`<tên lớp>`", hạn nộp `<hạn nộp>` (còn dưới 3 giờ). Vui lòng nộp bài trước hạn. | Nhắc hạn nộp tự động |
| MSG-ZL-30 | Thông tin | Ảnh mã QR nhận học phí được gửi kèm tin nhắn. | (Không còn dùng cho học phí từ 02/10/2026 – thông báo học phí gửi bằng nút "Gửi qua Zalo", không mở hộp) |
| MSG-ZL-31 | Gợi ý | Chưa có mã QR nhận học phí. Tải ảnh QR ở trang Học phí để gửi kèm tin nhắn. | (Không còn dùng từ 02/10/2026 – như MSG-ZL-30) |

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
| MSG-LD-09 | – | (Bỏ từ GĐ5g: gửi qua hộp thoại Gửi qua Zalo dùng chung – xem MSG-ZL-11) | – |
| MSG-LD-10 | – | (Bỏ từ GĐ5g: gửi qua hộp thoại Gửi qua Zalo dùng chung – xem MSG-ZL-11) | – |
| MSG-LD-11 | – | (Bỏ từ GĐ5g: gửi qua hộp thoại Gửi qua Zalo dùng chung – xem MSG-ZL-11) | – |
| MSG-LD-12 | Trống | Tuần này không có buổi nào. | Lịch: tuần không có buổi (theo các lịch đang bật) |
| MSG-LD-13 | Trống | Tháng này lớp không có buổi học nào. | Tab Buổi học của lớp: tháng không có buổi |
| MSG-LD-14 | Thông tin | Có mặt `<số>`/`<tổng>` / Chưa điểm danh / Sắp tới | Tab Buổi học của lớp: trạng thái từng buổi |
| MSG-LD-15 | Lỗi | Ngày học mới không được trước hôm nay. / Ngày học không được trước hôm nay. | Dời buổi / thêm buổi học bù vào ngày đã qua |
| MSG-LD-16 | Thông tin | Lịch (tiêu đề) – Lịch dạy, lịch học và lịch của con trên cùng 1 màn hình. Bấm vào buổi để xem chi tiết. · Ô lọc: Lịch dạy / Lịch học / Lịch của `<tên con>` · Tất cả lớp dạy | Trang Lịch |
| MSG-LD-17 | Trống | Bạn chưa có lịch nào (mô tả: Tạo lớp để có lịch dạy, hoặc nhờ gia sư gửi link liên kết để xem lịch học của bạn / của con.) | Trang Lịch của tài khoản chưa dạy, chưa học, chưa liên kết con |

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
| MSG-BH-15 | – | (Bỏ từ GĐ5g: gửi qua hộp thoại Gửi qua Zalo dùng chung – xem MSG-ZL-15) | – |
| MSG-BH-16 | Nội dung tệp | NHẬN XÉT BUỔI HỌC – Lớp `<tên lớp>` / `<thời gian>` / - `<tên học sinh>`: `<nhận xét>` (mỗi học sinh 1 dòng) | Tệp .txt khi bấm "Tải nhận xét (.txt)" |
| MSG-BH-17 | – | (Bỏ từ GĐ5d: mục Bài tập gắn buổi hiện danh sách bài tập thật – xem MSG-BT-02, MSG-BT-03) | – |
| MSG-BH-18 | Lỗi | Không xóa được nhận xét đã lưu (`<tên, ...>`). Hãy sửa nội dung thay vì để trống. | Lưu nhận xét buổi khi để trống nhận xét đã lưu |
| MSG-BH-19 | Thông tin | Đã sửa lúc `<dd/mm/yyyy HH:mm>` / (Đã sửa lúc `<dd/mm/yyyy HH:mm>`) | Nhận xét buổi đã được sửa (gia sư / chế độ xem) |
| MSG-BH-20 | Toast lỗi | Tệp vượt quá 20 MB. | Tải lên tài liệu buổi học lớn hơn 20 MB |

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
| MSG-HT-01 | Trống | Bạn chưa học lớp nào (mô tả: Nhờ gia sư thêm bạn vào lớp và gửi link liên kết tài khoản.) | Lớp tôi học: không có lớp |
| MSG-HT-02 | Trống | Không tìm thấy lớp học (mô tả: Lớp không tồn tại hoặc bạn không học lớp này.) | Mở chi tiết lớp không thuộc phạm vi |
| MSG-HT-03 | Trống | Không tìm thấy buổi học (mô tả: Buổi học không tồn tại hoặc không thuộc lớp trong phạm vi của bạn.) | Mở buổi không thuộc phạm vi |
| MSG-HT-04 | Trống | Tháng này không có buổi học nào. | Quá trình học: không có buổi (lịch tuần dùng MSG-LD-12) |
| MSG-HT-05 | Trống | Con chưa học lớp nào | Con của tôi: con chưa có lớp |
| MSG-HT-06 | Cảnh báo | Buổi học đã hủy – lý do: `<lý do>`. | Xem buổi đã hủy (HS/PH) |
| MSG-HT-07 | Thông tin | Chưa điểm danh / Sắp tới | Trạng thái điểm danh của buổi chưa điểm danh (đã tới ngày / chưa tới ngày) |

### 2.12. MSG-BT – Bài tập

| Mã | Loại | Nội dung | Khi nào hiển thị |
|---|---|---|---|
| MSG-BT-01 | Trống | Không tìm thấy bài tập (mô tả: Bài tập không tồn tại hoặc không thuộc lớp của bạn.) | Gia sư mở bài không tồn tại / của gia sư khác |
| MSG-BT-02 | Trống | Không có bài tập còn hạn. / Không có bài tập hết hạn. / Không có bài tập nháp. | Danh sách bài tập của gia sư: tab không có bài |
| MSG-BT-03 | Thông tin | Đã nộp `<số đã nộp>`/`<số được giao>` · Chờ chấm `<số>` · Chưa giao | Mỗi bài trong danh sách của gia sư (bài nháp: "Chưa giao") |
| MSG-BT-04 | Trống / Thông tin | Lớp đã kết thúc nên bài tập chỉ xem được. | Chi tiết bài tập, mở trang Sửa bài của lớp đã kết thúc |
| MSG-BT-05 | Trống | Bạn chưa có lớp đang dạy nào (mô tả: Lớp đã kết thúc không tạo được bài tập mới. Hãy tạo lớp hoặc mở lại lớp trước.) | Mở Tạo bài tập khi không có lớp đang dạy |
| MSG-BT-06 | Gợi ý | Để trống sẽ tự đặt "Bài tập ngày `<dd/mm>`". | Ô Tiêu đề của form bài tập (tiêu đề trống khi lưu → tự đặt theo ngày lưu) |
| MSG-BT-07 | Lỗi | Tiêu đề tối đa 150 ký tự. | Tiêu đề dài hơn 150 ký tự |
| MSG-BT-08 | Gợi ý | Mặc định 7 ngày sau. Phải sau thời điểm hiện tại. | Ô Hạn nộp (mặc định 7 ngày sau lúc mở form, 21:00) |
| MSG-BT-09 | Lỗi | Hạn nộp phải sau thời điểm hiện tại. | Hạn nộp đã chọn ≤ hiện tại (khi tạo mới, đổi hạn nộp, giao bài) |
| MSG-BT-10 | Lỗi | Vui lòng thêm ít nhất 1 câu hỏi. | Trắc nghiệm: không còn câu hợp lệ (có nội dung và ≥ 2 đáp án) sau khi bỏ câu / đáp án trống |
| MSG-BT-11 | Lỗi | Vui lòng chọn đáp án đúng. | Trắc nghiệm: câu hợp lệ chưa chọn đáp án đúng (hiện dưới câu đó) |
| MSG-BT-12 | Gợi ý | Câu hỏi hoặc đáp án để trống sẽ tự bỏ qua khi lưu. / Thẻ để trống (hoặc thiếu 1 mặt) sẽ tự bỏ qua khi lưu. | Đầu phần nhập câu hỏi (Trắc nghiệm) / thẻ (Flashcard) |
| MSG-BT-13 | Lỗi | Vui lòng thêm ít nhất 1 thẻ. | Flashcard: không còn thẻ đủ mặt trước và mặt sau |
| MSG-BT-14 | Gợi ý | Nhập đề bài và/hoặc tải file đề (ít nhất 1 trong 2). | Phần Nội dung của bài Tự luận |
| MSG-BT-15 | Lỗi | Vui lòng nhập đề bài hoặc tải file đề. | Tự luận: bỏ trống Đề bài và chưa có file đề |
| MSG-BT-16 | Lỗi | Vui lòng chọn ít nhất 1 học sinh. | Giao cho "Chọn học sinh" mà chưa chọn ai |
| MSG-BT-17 | Cảnh báo | Bài tập đã có học sinh nộp bài nên chỉ sửa được Tiêu đề, Mô tả và Hạn nộp. | Sửa bài đã có bài nộp |
| MSG-BT-18 | Thông tin | Giao cho `<số>` học sinh đang trong lớp lúc giao bài. Học sinh vào lớp sau sẽ không có bài này. | Form bài tập, chọn "Cả lớp" |
| MSG-BT-19 | Toast | Đã lưu nháp / Đã giao bài tập / Đã lưu thay đổi | Bấm Lưu nháp / Giao bài / Lưu thay đổi thành công |
| MSG-BT-20 | Thông tin | Bài tập đang là bản nháp, học sinh chưa thấy. Bấm "Sửa" rồi "Giao bài" để giao cho học sinh. | Chi tiết bài nháp |
| MSG-BT-21 | Toast lỗi | Bài tập đã có học sinh nộp bài nên không xóa được. | Bấm Xóa bài đã có bài nộp |
| MSG-BT-22 | Xác nhận | Xóa bài tập "`<tiêu đề>`"? Thao tác này không hoàn tác được. | Bấm Xóa bài chưa có bài nộp |
| MSG-BT-23 | Toast | Đã xóa bài tập | Xóa thành công |
| MSG-BT-25 | Thông tin | Bài tập chưa giao cho học sinh nào. | Bảng theo dõi nộp bài trống |
| MSG-BT-26 | Nhãn | Chưa nộp / Đã nộp (chờ chấm) / Đã chấm / Quá hạn | Trạng thái bài làm của từng học sinh |
| MSG-BT-27 | Lỗi | Vui lòng nhập điểm. | Chấm bài: bỏ trống điểm |
| MSG-BT-28 | Lỗi | Điểm phải từ 0 đến 10, tối đa 1 chữ số thập phân. | Chấm bài: điểm sai |
| MSG-BT-29 | Gợi ý | Điểm hệ thống tự tính: `<điểm>`. Bạn có thể sửa. | Chấm bài trắc nghiệm |
| MSG-BT-30 | Toast | Đã lưu kết quả chấm bài của `<tên học sinh>` | Lưu chấm bài thành công |
| MSG-BT-31 | Lỗi | Chỉ nhận tệp PDF, DOCX, XLSX, PPTX, JPG, PNG. | Tải lên file bài làm tự luận sai định dạng |
| MSG-BT-32 | Lỗi | Tệp vượt quá 20 MB. | File bài làm / file đề / file đính kèm / tài liệu "Tạo bằng AI" lớn hơn 20 MB |
| MSG-BT-33 | Lỗi | Tệp quá lớn. Bản demo chỉ tải lên được tệp tối đa 1 MB. | Tệp lớn hơn 1 MB (file đề / file đính kèm, file bài làm) – giới hạn của bản chạy thử |
| MSG-BT-34 | Lỗi | Không đọc được tệp. Vui lòng thử lại. | Lỗi khi đọc tệp tải lên |
| MSG-BT-35 | Trống | Không có bài tập cần làm. / Chưa có bài tập đã nộp. / Không có bài tập quá hạn. | Bài tập của tôi / Bài tập của con: tab không có bài |
| MSG-BT-36 | Trống | Không tìm thấy bài tập (mô tả: Bài tập không tồn tại hoặc chưa được giao cho bạn.) | Học sinh mở bài không được giao |
| MSG-BT-37 | Lỗi | Đã quá hạn nộp bài. Bạn không làm và nộp bài được nữa. | Mở bài quá hạn chưa nộp |
| MSG-BT-38 | Thông tin | Lớp đã kết thúc nên bạn không nộp bài được. | Mở bài chưa nộp của lớp đã kết thúc |
| MSG-BT-39 | Gợi ý | Gõ câu trả lời và/hoặc tải lên file bài làm (ít nhất 1 trong 2). | Khung Làm bài / Sửa bài nộp của bài Tự luận |
| MSG-BT-40 | Lỗi | Vui lòng nhập câu trả lời hoặc tải file bài làm. | Tự luận: bấm Nộp bài / Lưu bài nộp khi chưa có câu trả lời lẫn file bài làm |
| MSG-BT-41 | Xác nhận | Bạn còn `<số>` câu chưa làm. Sau khi nộp sẽ không sửa được. | Nộp bài trắc nghiệm (câu đầu chỉ có khi còn câu chưa làm) |
| MSG-BT-42 | Xác nhận | Bạn đã thuộc `<x>`/`<y>` thẻ. Bạn có thể học lại bất cứ lúc nào. | Bấm "Hoàn thành" flashcard (lần đầu hoặc khi học lại) |
| MSG-BT-43 | Xác nhận | Bạn vẫn sửa được trước hạn nộp nếu gia sư chưa chấm. | Nộp bài tự luận |
| MSG-BT-44 | Toast | Đã nộp bài | Nộp bài thành công |
| MSG-BT-45 | Toast lỗi | Đã quá hạn nộp bài. Bạn không nộp được nữa. | Bấm nộp đúng lúc vừa hết hạn |
| MSG-BT-46 | Toast | Đã cập nhật bài nộp | Lưu bài nộp đã sửa |
| MSG-BT-47 | Toast lỗi | Không sửa được: đã hết hạn nộp hoặc gia sư đã chấm bài. | Lưu bài sửa khi vừa hết hạn / gia sư vừa chấm |
| MSG-BT-48 | Thông tin | Bài đã nộp, đang chờ gia sư chấm. | Kết quả: bài chưa chấm |
| MSG-BT-49 | Thông tin | Gia sư đã chấm bài nên bạn không sửa bài nộp được nữa. / Đã hết hạn nộp nên bạn không sửa bài nộp được nữa. | Bài tự luận đã khóa sửa |
| MSG-BT-50 | Thông tin | Nộp lúc `<dd/mm/yyyy HH:mm>` · Đã sửa lúc `<dd/mm/yyyy HH:mm>` | Bài làm đã nộp (phần "Đã sửa lúc" chỉ có khi đã sửa) |
| MSG-BT-51 | Thông tin | Chưa có nhận xét. | Kết quả: gia sư chưa nhận xét |
| MSG-BT-52 | Thông tin | Đúng `<x>`/`<y>` câu · (đã chọn) · (đáp án đúng) · Không trả lời | Xem bài trắc nghiệm đã nộp / nội dung bài của gia sư |
| MSG-BT-53 | Thông tin | Đã thuộc `<x>`/`<y>` thẻ (`<phần trăm>`%) / Thuộc `<x>`/`<y>` thẻ | Xem bài flashcard / cột Điểm |
| MSG-BT-54 | Thông tin | Đã rời lớp | Học sinh được giao bài nhưng sau đó bị gỡ khỏi lớp |
| MSG-BT-55 | Nhãn | Tự động chấm / Gia sư chấm / Không chấm điểm | Cạnh tên loại bài trong form (BR-BT-32) |
| MSG-BT-56 | Thông tin | Đề bài nằm trong file đề. | Chi tiết bài Tự luận không nhập đề bài, chỉ có file đề (gia sư) |
| MSG-BT-57 | Nút | ✨ Tạo bằng AI | Khung Nội dung của form bài tập (BR-BT-23) |
| MSG-BT-58 | Lỗi | Chỉ nhận tài liệu PDF, DOCX, TXT. | Tạo bằng AI – chọn tệp sai định dạng |
| MSG-BT-59 | Lỗi | Vui lòng chọn tài liệu. | Bấm "Phân tích tài liệu" khi chưa chọn tệp |
| MSG-BT-60 | Đang tải | Đang phân tích tài liệu... | Sau khi bấm "Phân tích tài liệu" (2 giây) |
| MSG-BT-61 | Lỗi | Chưa hỗ trợ tài liệu này. | Tạo bằng AI – hệ thống không phân tích được tài liệu (môn của lớp chưa có tài liệu mẫu) |
| MSG-BT-62 | Thông tin | Tài liệu: `<tên tệp>` – `<tên tài liệu>` (nút "Đổi tài liệu") | Bước 2, bước 3, kết quả của Tạo bằng AI |
| MSG-BT-63 | Lỗi | Vui lòng chọn ít nhất 1 phần. | Bước 2: chưa chọn phần nào |
| MSG-BT-64 | Lỗi | Vui lòng chọn mức độ. | Bước 3: chưa chọn mức độ |
| MSG-BT-65 | Lỗi | Số câu phải từ 1 đến 20. / Số thẻ phải từ 1 đến 20. | Bước 3: số câu / số thẻ sai |
| MSG-BT-66 | Thông tin | Tham khảo kết quả học tập – `<Cả lớp (n học sinh) / Học sinh <tên>>` · Điểm trung bình `<n>` bài gần nhất: `<điểm>`/10 · `<tên bài>`: `<điểm>`/10 · Gợi ý mức độ: `<mức độ>` (nút "Dùng gợi ý") | Bước 3 khi có bài đã chấm điểm |
| MSG-BT-67 | Thông tin | Chưa đủ dữ liệu (chưa có bài nào được chấm điểm). | Bước 3 khi chưa có bài nào được chấm điểm |
| MSG-BT-68 | Đang tải | AI đang tạo câu hỏi từ tài liệu... | Sau khi bấm "Đề xuất" / "Tạo lại" (2,5 giây) |
| MSG-BT-69 | Cảnh báo | Chỉ tìm được `<X>` câu phù hợp. Đã lấy thêm `<Y>` câu ở mức độ gần nhất. (Flashcard: "thẻ") | Kết quả ít hơn số yêu cầu ở đúng mức độ (câu thứ hai chỉ có khi Y > 0) |
| MSG-BT-70 | Lỗi | Vui lòng chọn ít nhất 1 câu. / Vui lòng chọn ít nhất 1 thẻ. | "Thêm vào bài" khi bỏ tick hết |
| MSG-BT-71 | Xác nhận | Thay nội dung hiện tại bằng đề xuất của AI? | "Thêm vào bài" (Tự luận) khi ô Đề bài đang có chữ |
| MSG-BT-72 | Xác nhận | Bỏ đề xuất này? | "Bỏ qua" / đóng hộp thoại khi đã có kết quả đề xuất |
| MSG-BT-73 | Toast | Đã thêm `<n>` câu hỏi do AI đề xuất. / Đã thêm `<n>` thẻ do AI đề xuất. / Đã điền đề bài do AI đề xuất. | Thêm đề xuất vào form thành công |
| MSG-BT-74 | Nhãn | AI | Câu hỏi / thẻ / ô Đề bài lấy từ AI trong form |
| MSG-BT-75 | Nhãn | ✨ AI đề xuất | Bài có dùng AI – danh sách và chi tiết bài tập (gia sư) |
| MSG-BT-76 | Thông tin | Nguồn AI: `<tên tài liệu>` (`<tên tệp>`) – `<các phần>` – `<mức độ>` | Chi tiết bài có dùng AI (gia sư) |
| MSG-BT-77 | Gợi ý | Luyện tập: `<tên các phần>` - `<mức độ>` | Tiêu đề được điền sẵn khi thêm đề xuất lúc tiêu đề đang trống |
| MSG-BT-78 | Thông tin | Không tìm được câu phù hợp. / Không tìm được thẻ phù hợp. | Kết quả đề xuất rỗng |
| MSG-BT-79 | Lỗi | Thời gian làm bài phải là số nguyên từ 1 đến 180 phút. | Tạo / Sửa bài trắc nghiệm: ô thời gian sai |
| MSG-BT-80 | Thông tin | Thời gian làm bài: `<số>` phút. Giờ bắt đầu tính khi bấm "Bắt đầu làm bài". | Bài trắc nghiệm có thời gian, học sinh chưa bắt đầu |
| MSG-BT-81 | Thông tin | Còn lại `<mm:ss>` | Đồng hồ đếm ngược khi làm bài trắc nghiệm có thời gian |
| MSG-BT-82 | Toast | Đã hết giờ làm bài. Hệ thống đã tự nộp bài. | Hết thời gian làm bài (hoặc tới hạn nộp) |
| MSG-BT-83 | Cảnh báo | Chỉ còn `<số>` phút tới hạn nộp, ít hơn thời gian làm bài (`<số>` phút). Hệ thống sẽ tự nộp bài lúc tới hạn. | Bài trắc nghiệm có thời gian, chưa bắt đầu, thời gian còn tới hạn nộp ít hơn thời gian làm bài (hiện trên nút "Bắt đầu làm bài") |
| MSG-BT-84 | Thông tin | Flashcard không có hạn nộp: học sinh học lại bao nhiêu lần cũng được, hệ thống lưu kết quả lần mới nhất. | Form Tạo / Sửa bài tập khi loại bài là Flashcard (thay ô Hạn nộp) |
| MSG-BT-85 | Thông tin | Đã học `<n>` lần · Lần gần nhất: `<dd/mm/yyyy HH:mm>` / Thuộc `<x>`/`<y>` thẻ · `<n>` lần / Hạn nộp: Không giới hạn | Kết quả flashcard của học sinh; cột Điểm của gia sư (khi học từ 2 lần); hạn nộp của bài flashcard |
| MSG-BT-86 | Toast | Đã lưu kết quả học lại | Hoàn thành khi học lại flashcard |
| MSG-BT-87 | Nút | Học lại | Khung Kết quả của bài flashcard đã làm (lớp đang dạy) |

`<hạn nộp>` có dạng `Thứ 4, 30/09/2026 21:00`.

### 2.13. MSG-HP – Học phí

| Mã | Loại | Nội dung | Khi nào hiển thị |
|---|---|---|---|
| MSG-HP-01 | Trống | Không có học phí nào trong tháng `<mm/yyyy>`. | Trang Học phí / tab Học phí: tháng không có dòng nào |
| MSG-HP-02 | Nhãn | Phải thu · Đã thu · Còn nợ · Số học sinh còn nợ | 4 thẻ số của trang Học phí |
| MSG-HP-03 | Nhãn | Tạm tính / Chưa đóng / Đóng một phần / Đã đóng đủ | Trạng thái học phí (BR-HP-11) |
| MSG-HP-04 | Thông tin | Chưa chốt được học phí của tháng sau tháng hiện tại. | Trang Học phí đang xem tháng tương lai |
| MSG-HP-05 | Cảnh báo | Có buổi đã tới ngày nhưng chưa điểm danh, chưa được tính tiền. | Bảng học phí có dòng tạm tính còn buổi chưa điểm danh |
| MSG-HP-06 | Xác nhận | Chốt học phí tháng `<mm/yyyy>` lớp `<tên lớp>`? Sau khi chốt, sửa điểm danh hoặc mức phí không làm đổi số tiền của tháng này. (kèm danh sách `<học sinh>` – `<phải thu>`) | Bấm "Chốt học phí tháng" theo lớp |
| MSG-HP-07 | Cảnh báo | Còn `<n>` buổi chưa điểm danh, chưa được tính tiền. Bạn vẫn có thể chốt. | Trong hộp xác nhận chốt theo lớp |
| MSG-HP-08 | Toast | Đã chốt học phí tháng `<mm/yyyy>` lớp `<tên lớp>` / Đã chốt học phí tháng `<mm/yyyy>` | Chốt theo lớp / chốt 1 học sinh thành công |
| MSG-HP-09 | – | (Bỏ từ GĐ5g: gửi qua hộp thoại Gửi qua Zalo dùng chung – xem MSG-ZL-03 đến MSG-ZL-09) | – |
| MSG-HP-10 | – | (Bỏ từ GĐ5g: gửi qua hộp thoại Gửi qua Zalo dùng chung – xem MSG-ZL-07, MSG-ZL-08) | – |
| MSG-HP-11 | – | (Bỏ từ GĐ5g: gửi qua hộp thoại Gửi qua Zalo dùng chung – xem MSG-ZL-14) | – |
| MSG-HP-12 | Trống | Không tìm thấy học phí (mô tả: Học sinh hoặc lớp không tồn tại, hoặc lớp không thuộc về bạn.) | Mở Chi tiết học phí không thuộc gia sư |
| MSG-HP-13 | Thông tin | Học sinh đã bị gỡ khỏi lớp ngày `<dd/mm/yyyy>`; học phí không phát sinh từ tháng sau thời điểm đó. | Chi tiết học phí của học sinh đã bị gỡ |
| MSG-HP-14 | Thông tin | Không có – dùng mức phí của lớp · Mức phí riêng chỉ ảnh hưởng các tháng chưa chốt. | Khung Mức phí của Chi tiết học phí |
| MSG-HP-15 | Trống | Chưa phát sinh học phí | Chi tiết học phí khi chưa có tháng nào |
| MSG-HP-16 | Thông tin | Đã chốt ngày `<dd/mm/yyyy>`. Sửa điểm danh hoặc mức phí sau khi chốt không làm đổi số tiền tháng này. | Tháng đã chốt |
| MSG-HP-17 | Thông tin | Tạm tính – chưa chốt. Chỉ ghi nhận thanh toán được sau khi chốt học phí tháng. | Tháng chưa chốt (gia sư) |
| MSG-HP-18 | Cảnh báo | Còn `<n>` buổi đã tới ngày nhưng chưa điểm danh, chưa được tính tiền. | Tháng chưa chốt có buổi chưa điểm danh |
| MSG-HP-19 | Thông tin | Có mặt `<x>` · Vắng có phép `<y>` · Vắng không phép `<z>` · Chưa điểm danh `<n>` / Tính tiền / Không tính / Chưa điểm danh / Không có buổi học nào trong tháng. / Điểm danh hiện tại; số buổi tính tiền lấy theo số đã chốt. | Bảng điểm danh trong tháng (lớp theo buổi) |
| MSG-HP-20 | Xác nhận | Chốt học phí tháng `<mm/yyyy>` của `<tên>`: phải thu `<số tiền>`? Sau khi chốt, sửa điểm danh hoặc mức phí không làm đổi số tiền tháng này. Lưu ý: còn `<n>` buổi chưa điểm danh, chưa được tính tiền. | Bấm "Chốt học phí tháng này" (câu "Lưu ý" chỉ có khi còn buổi chưa điểm danh) |
| MSG-HP-21 | Xác nhận | Mở chốt học phí tháng `<mm/yyyy>`? Số tiền sẽ quay về tạm tính theo điểm danh, mức phí và điều chỉnh hiện tại. | Bấm "Mở chốt" |
| MSG-HP-22 | Toast | Đã mở chốt học phí tháng `<mm/yyyy>` | Mở chốt thành công |
| MSG-HP-23 | Thông tin | Tháng đã có khoản thu nên không mở chốt được. | Tháng đã chốt và có khoản thu |
| MSG-HP-24 | Xác nhận | Xóa khoản thu `<số tiền>` ngày `<dd/mm/yyyy>`? Thao tác này không hoàn tác được. | Bấm "Xóa" ở lịch sử thanh toán |
| MSG-HP-25 | Toast | Đã xóa khoản thu | Xóa khoản thu thành công |
| MSG-HP-26 | Xác nhận | Xóa điều chỉnh `<±số tiền>` (`<lý do>`)? | Bấm xóa 1 điều chỉnh của tháng chưa chốt |
| MSG-HP-27 | Toast | Đã xóa điều chỉnh | Xóa điều chỉnh thành công |
| MSG-HP-28 | Lỗi | Mức phí phải là số nguyên từ 0 trở lên. | Mức phí riêng sai |
| MSG-HP-29 | Toast | Đã lưu mức phí riêng / Đã bỏ mức phí riêng, dùng mức phí của lớp | Lưu mức phí riêng (có nhập / để trống) |
| MSG-HP-30 | Lỗi | Vui lòng nhập số tiền. | Điều chỉnh / Ghi nhận thanh toán: bỏ trống số tiền |
| MSG-HP-31 | Lỗi | Số tiền phải là số nguyên khác 0 (số âm là khoản trừ). | Điều chỉnh: số tiền = 0 hoặc không phải số nguyên |
| MSG-HP-32 | Lỗi | Khoản trừ làm phải thu nhỏ hơn 0. | Điều chỉnh: khoản trừ lớn hơn số phải thu hiện tại |
| MSG-HP-33 | Lỗi | Vui lòng nhập lý do điều chỉnh. | Điều chỉnh: bỏ trống lý do |
| MSG-HP-34 | Toast | Đã thêm điều chỉnh | Thêm điều chỉnh thành công |
| MSG-HP-35 | Lỗi | Số tiền phải là số nguyên lớn hơn 0. | Ghi nhận thanh toán: số tiền ≤ 0 hoặc không phải số nguyên |
| MSG-HP-36 | Lỗi | Số tiền không được vượt số còn nợ (`<số tiền>`). | Ghi nhận thanh toán: số tiền > còn nợ |
| MSG-HP-37 | Lỗi | Vui lòng chọn ngày đóng. / Ngày đóng không được sau hôm nay. | Ghi nhận thanh toán: ngày đóng sai |
| MSG-HP-38 | Toast | Đã ghi nhận thanh toán | Ghi nhận thanh toán thành công |
| MSG-HP-39 | Thông tin | Chưa có khoản thu nào. / Không có (điều chỉnh) | Tháng chưa có khoản thu / chưa có điều chỉnh |
| MSG-HP-40 | Thông tin | Tổng còn nợ (các tháng đã chốt) · Tạm tính các tháng chưa chốt · Tạm tính - có thể thay đổi · Học phí đóng trực tiếp cho gia sư, hệ thống không có thanh toán online. | Học phí của tôi / Học phí của con |
| MSG-HP-41 | Trống | Chưa có học phí nào. | Học phí của tôi / của con khi chưa có tháng nào |
| MSG-HP-42 | Thông tin | Mã QR nhận học phí (tiêu đề) · Tải ảnh mã QR ngân hàng để nhận học phí. · Tệp: `<tên tệp>` · Tải lên lúc `<dd/mm/yyyy HH:mm>` · Ảnh PNG, JPG. Bản demo tối đa 1 MB. / (phía HS/PH) Mã QR chuyển khoản học phí · Gia sư `<tên>` · Quét mã để chuyển khoản. Chuyển xong gia sư sẽ ghi nhận khoản đã đóng. | Khung mã QR ở trang Học phí (gia sư) / Học phí của tôi, của con |
| MSG-HP-43 | Toast | Đã lưu mã QR / Đã đổi mã QR / Đã xóa mã QR | Tải lên lần đầu / đổi ảnh / xóa mã QR |
| MSG-HP-44 | Xác nhận | Xóa mã QR nhận học phí? Học sinh, phụ huynh sẽ không thấy mã này nữa. | Bấm "Xóa mã QR" |
| MSG-HP-45 | Lỗi | Chỉ nhận ảnh PNG, JPG. | Chọn tệp không phải ảnh PNG / JPG |
| MSG-HP-46 | Lỗi | Tệp quá lớn. Bản demo chỉ tải lên được tệp tối đa 1 MB. | Ảnh QR lớn hơn 1 MB (bản demo) |
| MSG-HP-47 | Thành công | Đã chốt học phí. Bạn có thể gửi thông báo học phí cho học sinh / phụ huynh qua Zalo. | (Bỏ 02/10/2026 – chốt xong không mở hộp Gửi qua Zalo nữa) |
| MSG-HP-48 | Toast | Đã gửi thông báo học phí qua Zalo tới `<n>` người. / … Không có SĐT: `<tên, ...>`. (vd: Đã gửi thông báo học phí qua Zalo tới 2 người. Không có SĐT: Lê Minh Khoa.) | Bấm "Gửi qua Zalo" ở trang Học phí (theo lớp) hoặc Chi tiết học phí |
| MSG-HP-49 | Nút | Gửi qua Zalo / Gửi qua Zalo – `<tên lớp>` (khi đang xem nhiều lớp) | Tháng đã chốt còn học sinh nợ |

### 2.14. MSG-NX – Nhận xét

| Mã | Loại | Nội dung | Khi nào hiển thị |
|---|---|---|---|
| MSG-NX-01 | Trống | Chưa có nhận xét nào. | Trang Nhận xét không có dòng nào (hoặc bộ lọc không có kết quả) |
| MSG-NX-02 | Nhãn | Theo buổi / Theo giai đoạn | Loại nhận xét |
| MSG-NX-03 | Thông tin | Đã sửa lúc `<dd/mm/yyyy HH:mm>` | Nhận xét giai đoạn / nhận xét trong danh sách đã được sửa |
| MSG-NX-04 | Lỗi | Vui lòng chọn lớp. | Form nhận xét giai đoạn: chưa chọn lớp |
| MSG-NX-05 | Lỗi | Vui lòng chọn học sinh. | Chưa chọn học sinh |
| MSG-NX-06 | Lỗi | Vui lòng chọn từ ngày. / Vui lòng chọn đến ngày. | Bỏ trống ngày |
| MSG-NX-07 | Lỗi | Đến ngày phải bằng hoặc sau Từ ngày. | Đến ngày < Từ ngày |
| MSG-NX-08 | Lỗi | Vui lòng nhập nội dung nhận xét. | Bỏ trống Nội dung |
| MSG-NX-09 | Thông tin | Tóm tắt giai đoạn · Điểm danh: Có mặt `<x>` · Vắng có phép `<y>` · Vắng không phép `<z>` · Bài tập: đã nộp `<a>`/`<b>` bài được giao · Điểm trung bình các bài đã chấm: `<điểm>`/10 (hoặc Chưa có) / Chọn lớp, học sinh và khoảng ngày để xem tóm tắt. | Khung Tóm tắt giai đoạn |
| MSG-NX-10 | Toast | Đã lưu nhận xét giai đoạn / Đã cập nhật nhận xét giai đoạn | Lưu thêm mới / sửa thành công |
| MSG-NX-11 | Trống | Không tìm thấy nhận xét (mô tả: Nhận xét không tồn tại hoặc không thuộc lớp của bạn.) | Mở nhận xét không thuộc gia sư |
| MSG-NX-12 | Trống | Lớp đã kết thúc nên nhận xét chỉ xem được. | Mở trang Sửa nhận xét của lớp đã kết thúc |
| MSG-NX-13 | Trống | Bạn chưa có lớp đang dạy nào | Thêm nhận xét giai đoạn khi không có lớp đang dạy |
| MSG-NX-14 | Thông tin | Chọn "Lưu dưới dạng PDF" để tải về máy. | Trang phiếu nhận xét (không in ra) |
| MSG-NX-15 | Nội dung phiếu | Sổ Gia Sư · PHIẾU NHẬN XÉT GIAI ĐOẠN · Gia sư / Lớp / Học sinh / Giai đoạn · Tóm tắt giai đoạn · Nhận xét · Điểm mạnh · Cần cải thiện (trống: —) · Ngày lập: `<dd/mm/yyyy>` · Gia sư `<tên>` | Phiếu nhận xét khi in |
| MSG-NX-16 | Thông tin | Chưa có nhận xét giai đoạn. | Học sinh / phụ huynh: lớp chưa có nhận xét giai đoạn |
| MSG-NX-17 | Nhãn | Nhật ký học tập / Danh sách nhận xét | Tab của trang Nhận xét |
| MSG-NX-18 | Nhãn | Tốt / Khá / Trung bình / Chưa tốt / -- Chưa đánh giá -- | Ý thức của học sinh trong buổi |
| MSG-NX-19 | Trống | Bạn chưa có lớp nào (mô tả: Tạo lớp và thêm học sinh để ghi nhật ký học tập.) / Chọn học sinh để xem nhật ký học tập / Tháng này học sinh không có buổi học nào. / Không tìm thấy học sinh. / Lớp chưa có học sinh. | Tab Nhật ký học tập: chưa có lớp / chưa chọn học sinh / tháng không có buổi / tìm không có kết quả / lớp trống |
| MSG-NX-20 | Thông tin | BTVN: điểm trung bình các bài tập gắn buổi quy ra % (flashcard tính % thẻ đã thuộc, quá hạn chưa nộp = 0%). Chỉ sửa được buổi đã tới ngày học của lớp đang dạy. | Dưới bảng nhật ký |
| MSG-NX-21 | Gợi ý | Nhận xét đã lưu chỉ sửa được, không xóa được. / Nội dung đã dạy và bài tập sửa ở chi tiết buổi học. | Hộp sửa 1 dòng nhật ký |
| MSG-NX-22 | Lỗi | Không xóa được nhận xét đã lưu. Hãy sửa nội dung thay vì để trống. | Hộp sửa nhật ký: để trống nhận xét đã lưu |
| MSG-NX-23 | Toast | Đã lưu nhật ký buổi học | Lưu hộp sửa nhật ký |
| MSG-NX-24 | Toast | Đã xuất ảnh nhật ký / Đã xuất file Excel | Bấm Xuất ảnh / Xuất Excel thành công |
| MSG-NX-25 | Toast lỗi | Không xuất được ảnh. Vui lòng thử lại. | Trình duyệt không tạo được ảnh |
| MSG-NX-26 | Thông tin | Ý thức: `<Tốt / Khá / Trung bình / Chưa tốt>` | Xem buổi học của học sinh / phụ huynh (khi gia sư đã đánh giá) |

### 2.15. MSG-BC – Báo cáo thống kê

| Mã | Loại | Nội dung | Khi nào hiển thị |
|---|---|---|---|
| MSG-BC-01 | Lỗi | Vui lòng chọn Từ ngày và Đến ngày. / Đến ngày phải bằng hoặc sau Từ ngày. | Khoảng tùy chọn thiếu ngày / sai thứ tự |
| MSG-BC-02 | Lỗi | Khoảng thời gian tối đa 12 tháng. | Khoảng tùy chọn dài hơn 12 tháng |
| MSG-BC-03 | Đang tải | Đang tính số liệu... | Ngay sau khi đổi bộ lọc |
| MSG-BC-04 | Thông tin | Từ `<dd/mm/yyyy>` đến `<dd/mm/yyyy>` · Học sinh: `<tên>` | Dưới bộ lọc (phần Học sinh chỉ có khi chọn 1 học sinh) |
| MSG-BC-05 | Trống | Không có dữ liệu trong khoảng thời gian này | Tab không có số liệu |
| MSG-BC-06 | Cảnh báo | Có `<n>` buổi đã tới ngày nhưng chưa điểm danh, không tính vào báo cáo. | Tab Chuyên cần khi có buổi chưa điểm danh |
| MSG-BC-07 | Nhãn | Số buổi đã điểm danh · Tỷ lệ có mặt · Vắng có phép · Vắng không phép | 4 thẻ số tab Chuyên cần |
| MSG-BC-08 | Thông tin | Tỷ lệ có mặt dưới 80% được tô màu cảnh báo. Buổi bị hủy không tính. | Dưới bảng tab Chuyên cần |
| MSG-BC-09 | Nhãn | Phải thu · Đã thu · Còn nợ · Tỷ lệ đã thu | 4 thẻ số tab Học phí |
| MSG-BC-10 | Thông tin | Tháng chưa chốt là số tạm tính, có thể thay đổi. Tháng đã chốt lấy số tiền đã chốt. / Tạm tính | Dưới bảng tab Học phí / nhãn trạng thái |
| MSG-BC-11 | Nhãn | Số bài đã giao · Tỷ lệ nộp bài · Điểm trung bình · Số bài quá hạn chưa nộp | 4 thẻ số tab Kết quả học tập |
| MSG-BC-12 | Thông tin | Điểm trung bình chỉ tính bài đã chấm có điểm; flashcard không tính điểm, "Hoàn thành flashcard" là tỷ lệ thẻ đã thuộc trung bình của các bài flashcard đã nộp. | Dưới bảng tab Kết quả học tập |
| MSG-BC-13 | Tiêu đề | Tỷ lệ có mặt theo tháng (%) · Phải thu và Đã thu theo tháng · Điểm trung bình theo tháng · Phân bố điểm (số bài đã chấm) · Theo học sinh · Theo học sinh (còn nợ nhiều nhất lên đầu) · Chi tiết từng tháng · Chi tiết từng tháng (theo hạn nộp) | Tiêu đề biểu đồ và bảng |

### 2.16. MSG-TC – Trang chủ

| Mã | Loại | Nội dung | Khi nào hiển thị |
|---|---|---|---|
| MSG-TC-01 | Trống | Bạn chưa tham gia lớp học nào (mô tả: Bấm Tạo lớp nếu bạn muốn dạy, hoặc mở link mà gia sư gửi cho bạn.) | Trang chủ của tài khoản chưa có quan hệ nào |
| MSG-TC-02 | Thông tin | Hôm nay không có buổi dạy / Ngày mai: `<n>` buổi | Khối Dạy học – Lịch dạy hôm nay |
| MSG-TC-03 | Thông tin | Không có việc tồn đọng | Khối Dạy học – Việc cần làm khi mọi mục = 0 |
| MSG-TC-04 | Thông tin | Không có buổi học nào trong 7 ngày tới. / Không có bài tập cần làm. / Chưa có bài nào được chấm. / Tổng còn nợ các tháng đã chốt. | Khối Học tập |
| MSG-TC-05 | Nhãn | Buổi đã qua chưa điểm danh · Bài nộp chờ chấm · Lớp chưa chốt học phí tháng `<mm/yyyy>` · Học sinh còn nợ học phí: `<n>` · tổng `<số tiền>` · ... và `<n>` mục khác | Các mục Việc cần làm |
| MSG-TC-06 | Nhãn | Bình thường / Đã điểm danh (có mặt `<x>`/`<y>`) / Chưa điểm danh / Điểm danh / Xem | Dòng buổi dạy hôm nay |
| MSG-TC-07 | Nhãn | Lớp đang dạy · Tổng học sinh · Tỷ lệ có mặt · Đã thu / Phải thu | Tóm tắt tháng này |
| MSG-TC-08 | Nhãn | Sắp hết hạn · Làm bài · Nhận xét: `<nhận xét>` · Xem Học phí của tôi | Khối Học tập |
| MSG-TC-09 | Thông tin | Buổi học sắp tới · Tỷ lệ có mặt tháng này · Bài chưa nộp · Điểm mới nhất (Chưa có) · Học phí còn nợ · Không có trong 7 ngày tới · Con chưa học lớp nào | Thẻ của từng con |
| MSG-TC-10 | Nhãn | Đăng ký mới trong 30 ngày · Tính theo ngày tạo tài khoản · Tài khoản mới nhất · Xem tất cả · Chưa có tài khoản nào. | Tổng quan Admin |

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

### 3.3. Quên mật khẩu

(Bỏ 30/09/2026: không làm chức năng Quên mật khẩu / Đổi mật khẩu)

### 3.4. Thông tin cá nhân (`/tai-khoan`, `/admin/tai-khoan-ca-nhan`)

| Tên trường | Bắt buộc | Kiểu/định dạng | Quy tắc kiểm tra |
|---|---|---|---|
| Họ tên | Có | Chữ, tối đa 50 ký tự | BR-TK-01, BR-TK-11 |
| Tên đăng nhập | – (chỉ hiển thị) | – | Không được sửa – BR-TK-02 |
| Số điện thoại | Không | 10 chữ số, bắt đầu bằng 0 | BR-TK-04, BR-TK-06, BR-TK-11, BR-CHUNG-05, BR-CHUNG-06 |
| Ngày tạo tài khoản | – (chỉ hiển thị) | dd/mm/yyyy | – |

### 3.5. Đổi mật khẩu

(Bỏ 30/09/2026: không làm chức năng Quên mật khẩu / Đổi mật khẩu)

### 3.6. Tạo / Sửa lớp (`/tao-lop`, `/day-hoc/lop/:id/sua`)

| Tên trường | Bắt buộc | Kiểu/định dạng | Quy tắc kiểm tra |
|---|---|---|---|
| Tên lớp | Có | Chữ, tối đa 100 ký tự | BR-LH-04 (MSG-LH-01, MSG-LH-02) |
| Môn học | Không | Chữ, tối đa 50 ký tự (có gợi ý: Toán, Ngữ văn, Tiếng Anh...) | BR-LH-04, BR-CHUNG-05, BR-CHUNG-12 |
| Ngày bắt đầu | Không (mặc định hôm nay) | Ngày | BR-LH-04 |
| Ngày kết thúc dự kiến | Không | Ngày | ≥ Ngày bắt đầu – BR-LH-06 (MSG-LH-06) |
| Link học online | Không | Địa chỉ web `http(s)://...`, tối đa 300 ký tự | BR-LH-17 (MSG-LH-30) |
| Ghi chú | Không | Chữ nhiều dòng, tối đa 500 ký tự | BR-CHUNG-05, BR-CHUNG-12 |
| Lịch cố định (danh sách dòng) | Không (có thể 0 dòng) | Mỗi dòng: Thứ + Giờ bắt đầu + Giờ kết thúc; dòng chưa chọn giờ tự bỏ qua | BR-LH-07, BR-LH-08 (MSG-LH-32, 33, 09) |
| Hình thức học phí | Không (mặc định Theo buổi) | Chọn: Theo buổi / Theo tháng / Theo khóa | BR-LH-05 |
| Mức phí | Không (trống = chưa thiết lập học phí) | Số nguyên ≥ 0, hiển thị `150.000` + đ | BR-LH-05 (MSG-LH-31) |
| Vắng có phép | Có (khi Theo buổi, chọn sẵn) | Chọn: Không tính / Luôn tính / Chỉ tính khi vượt N buổi trong tháng (mặc định Không tính) | BR-LH-09 |
| Vắng không phép | Có (khi Theo buổi, chọn sẵn) | Như trên (mặc định Luôn tính) | BR-LH-09 |
| N (buổi/tháng) – riêng cho từng loại vắng | Có (khi chọn "Chỉ tính khi vượt N buổi") | Số nguyên 1–31, ô hiện ngay bên cạnh | BR-LH-09 (MSG-LH-10) |
| Học sinh – Chọn từ hồ sơ có sẵn (chỉ Tạo lớp) | Không | Ô đánh dấu, chọn nhiều; tìm theo họ tên / SĐT | BR-LH-19 |
| Học sinh – Tạo hồ sơ mới: Họ tên (chỉ Tạo lớp) | Có (khi bấm "Thêm") | Chữ, tối đa 50 ký tự | BR-LH-19 (MSG-LH-34) |
| Học sinh – Tạo hồ sơ mới: SĐT học sinh, SĐT phụ huynh | Không | 10 chữ số, bắt đầu bằng 0 | BR-LH-19 (MSG-LH-35) |
| Học sinh – Tạo hồ sơ mới: Tên phụ huynh | Không | Chữ, tối đa 50 ký tự | BR-LH-19 |
| Tự động gửi thông báo qua Zalo | Không | Ô tick, mặc định đã tick; chỉ form Sửa lớp đang dạy, gửi khi lịch cố định thay đổi | BR-ZL-12, BR-ZL-13 |

### 3.7. Thêm / Sửa hồ sơ học sinh (`/day-hoc/hoc-sinh/moi`, `/day-hoc/hoc-sinh/:id/sua`)

| Tên trường | Bắt buộc | Kiểu/định dạng | Quy tắc kiểm tra |
|---|---|---|---|
| Họ tên học sinh | Có | Chữ, tối đa 50 ký tự | BR-HS-02 |
| Năm sinh | Không | 4 chữ số, 1950 – năm hiện tại | BR-HS-02, BR-CHUNG-05, BR-CHUNG-06 |
| Trường | Không | Chữ, tối đa 100 ký tự | BR-CHUNG-05, BR-CHUNG-12 |
| Lớp/khối | Không | Chữ, tối đa 30 ký tự | BR-CHUNG-05, BR-CHUNG-12 |
| SĐT học sinh | Không | 10 chữ số, bắt đầu bằng 0 | BR-HS-03, BR-CHUNG-05, BR-CHUNG-06 |
| Tên phụ huynh | Không | Chữ, tối đa 50 ký tự | BR-HS-07, BR-CHUNG-05, BR-CHUNG-12 |
| SĐT phụ huynh | Không | 10 chữ số, bắt đầu bằng 0 | BR-HS-03, BR-HS-07, BR-CHUNG-05, BR-CHUNG-06 |
| Ghi chú | Không | Chữ nhiều dòng, tối đa 500 ký tự | BR-CHUNG-05, BR-CHUNG-12 |

### 3.8. Thêm học sinh vào lớp – Tạo hồ sơ mới (hộp thoại, bản rút gọn)

| Tên trường | Bắt buộc | Kiểu/định dạng | Quy tắc kiểm tra |
|---|---|---|---|
| Họ tên học sinh | Có | Chữ, tối đa 50 ký tự | BR-HS-02, BR-LH-13 |
| Lớp/khối | Không | Chữ, tối đa 30 ký tự | BR-CHUNG-05, BR-CHUNG-12 |
| SĐT học sinh | Không | 10 chữ số, bắt đầu bằng 0 | BR-HS-03 |
| Tên phụ huynh | Không | Chữ, tối đa 50 ký tự | BR-HS-07, BR-CHUNG-12 |
| SĐT phụ huynh | Không | 10 chữ số, bắt đầu bằng 0 | BR-HS-03 |

Cách "Chọn hồ sơ có sẵn": chọn ≥ 1 hồ sơ (ô đánh dấu, chọn được nhiều) – BR-LH-13.

### 3.9. Gửi qua Zalo (hộp thoại dùng chung – GĐ5g)

| Tên trường | Bắt buộc | Kiểu/định dạng | Quy tắc kiểm tra |
|---|---|---|---|
| Người nhận | Có (≥ 1) | Ô đánh dấu "Học sinh" / "Phụ huynh" của từng học sinh (SĐT đã che; không có SĐT thì không tick được), nút chọn tất cả | BR-ZL-03, BR-ZL-04 |
| SĐT khác | Không (chỉ link của 1 hồ sơ) | 10 chữ số, bắt đầu bằng 0 | BR-ZL-05 |
| Ghi chú thêm | Không | Chữ nhiều dòng, tối đa 200 ký tự | BR-ZL-02 |
| Xem trước nội dung | – (chỉ hiển thị) | Chữ; chọn người nhận để xem tin gửi cho người đó | BR-ZL-06 |

### 3.10. Mở link liên kết (`/lien-ket/:code`)

Không có ô nhập. Chỉ có nút "Xác nhận" (link hồ sơ, link phụ huynh) và "Hủy" – BR-LK-06 đến BR-LK-09.

### 3.11. Dời buổi học / Thêm buổi học bù (hộp thoại)

| Tên trường | Bắt buộc | Kiểu/định dạng | Quy tắc kiểm tra |
|---|---|---|---|
| Lớp | Có (chỉ khi thêm buổi bù ở trang Lịch) | Chọn trong các lớp đang dạy | BR-LD-05 |
| Ngày học / Ngày học mới | Có | Ngày (thêm buổi bù: mặc định hôm nay); không trước hôm nay | BR-LD-06 |
| Giờ bắt đầu | Có | Giờ | BR-LD-06 |
| Giờ kết thúc | Có | Giờ, sau giờ bắt đầu | BR-LD-06 |
| Lý do dời / Ghi chú | Không | Chữ, tối đa 200 ký tự | BR-LD-03, BR-LD-05, BR-CHUNG-05 |
| Tự động gửi thông báo qua Zalo | Không | Ô tick, mặc định đã tick | BR-ZL-12, BR-ZL-13 |

### 3.12. Hủy buổi học (hộp thoại)

| Tên trường | Bắt buộc | Kiểu/định dạng | Quy tắc kiểm tra |
|---|---|---|---|
| Lý do hủy | Không | Chữ, tối đa 200 ký tự | BR-LD-04, BR-CHUNG-05 |
| Tự động gửi thông báo qua Zalo | Không | Ô tick, mặc định đã tick | BR-ZL-12, BR-ZL-13 |

### 3.13. Chi tiết buổi học – các ô nhập của gia sư

| Tên trường | Bắt buộc | Kiểu/định dạng | Quy tắc kiểm tra |
|---|---|---|---|
| Điểm danh từng học sinh | Có (đủ mọi học sinh) | Chọn: Có mặt / Vắng có phép / Vắng không phép | BR-DD-01, BR-DD-02 |
| Nội dung đã dạy | Không | Chữ nhiều dòng, tối đa 2000 ký tự | BR-BH-03, BR-BH-02 |
| Tài liệu | Không | 1 tệp mỗi lần, mọi định dạng, tối đa 20 MB (bản demo 1 MB) | BR-BH-04 |
| Nhận xét từng học sinh | Không | Chữ nhiều dòng, tối đa 1000 ký tự | BR-BH-06, BR-BH-02 |

### 3.14. Tạo / Sửa bài tập (`/day-hoc/bai-tap/moi`, `/day-hoc/bai-tap/:id/sua`)

| Tên trường | Bắt buộc | Kiểu/định dạng | Quy tắc kiểm tra |
|---|---|---|---|
| Lớp | Có (chọn sẵn) | Chọn trong các lớp đang dạy; mặc định lớp / buổi đang mở, không có thì lớp đang dạy đầu tiên | BR-BT-01 (khóa khi đã có bài nộp – BR-BT-07) |
| Buổi học | Không | Chọn buổi chưa hủy của lớp đã chọn | BR-BT-01, BR-CHUNG-05 |
| Tiêu đề | Không | Chữ, tối đa 150 ký tự; trống → "Bài tập ngày `<dd/mm>`" | BR-BT-02 |
| Loại bài | Có (chọn sẵn) | Chọn: Trắc nghiệm / Tự luận / Flashcard (mặc định Trắc nghiệm) | BR-BT-01 |
| Mô tả | Không | Chữ nhiều dòng, tối đa 1000 ký tự | BR-BT-02, BR-CHUNG-05 |
| Hạn nộp | Có (mặc định 7 ngày sau, 21:00); Flashcard không có ô này | Ngày + giờ | Sau thời điểm hiện tại – BR-BT-02; Flashcard – BR-BT-36 |
| File đính kèm (Trắc nghiệm, Flashcard) / File đề (Tự luận) | Không (Tự luận: có nếu không nhập Đề bài) | Nhiều tệp, mọi định dạng, mỗi tệp tối đa 20 MB | BR-BT-02, BR-BT-03 |
| Thời gian làm bài (Trắc nghiệm) | Không | Số nguyên phút, từ 1 đến 180; để trống = không giới hạn | BR-BT-34 |
| Câu hỏi (Trắc nghiệm) | Có (≥ 1 câu hợp lệ; câu trống tự bỏ qua) | Chữ nhiều dòng, tối đa 500 ký tự | BR-BT-03 |
| Đáp án (Trắc nghiệm) | Có (2-4 đáp án / câu; đáp án trống tự bỏ qua) | Chữ, tối đa 200 ký tự | BR-BT-03 |
| Đáp án đúng (Trắc nghiệm) | Có (đúng 1 / câu) | Chọn nút tròn | BR-BT-03 |
| Đề bài (Tự luận) | Có nếu không có file đề | Chữ nhiều dòng, tối đa 3000 ký tự | BR-BT-03 |
| Thẻ (Flashcard) | Có (≥ 1 thẻ đủ 2 mặt; thẻ trống / thiếu mặt tự bỏ qua) | Mặt trước + Mặt sau, mỗi mặt tối đa 200 ký tự | BR-BT-03 |
| Giao cho | Có (chọn sẵn) | Chọn: Cả lớp / Chọn học sinh (mặc định Cả lớp) | BR-BT-04 |
| Học sinh được giao | Có (khi Chọn học sinh, ≥ 1) | Ô đánh dấu các học sinh đang trong lớp | BR-BT-04 |
| Tự động gửi thông báo qua Zalo | Không | Ô tick, mặc định đã tick; chỉ bài mới / bài nháp, gửi khi bấm "Giao bài" | BR-ZL-12, BR-ZL-13 |

Bài đã có bài nộp: chỉ sửa Tiêu đề, Mô tả, Hạn nộp – BR-BT-07. Nút "✨ Tạo bằng AI" điền câu hỏi / thẻ / đề bài vào các ô nội dung – xem 3.17 và BR-BT-23 đến BR-BT-31.

### 3.15. Làm bài tập (`/hoc-tap/bai-tap/:id`)

| Tên trường | Bắt buộc | Kiểu/định dạng | Quy tắc kiểm tra |
|---|---|---|---|
| Đáp án từng câu (Trắc nghiệm) | Không (câu bỏ trống tính sai) | Chọn 1 đáp án | BR-BT-13, BR-BT-15 |
| Đánh dấu từng thẻ (Flashcard) | Không (không đánh dấu = chưa thuộc) | Chọn: Đã thuộc / Chưa thuộc | BR-BT-15 |
| Câu trả lời (Tự luận) | Có nếu không có file bài làm | Chữ nhiều dòng, tối đa 5000 ký tự | BR-BT-15 |
| File bài làm (Tự luận) | Có nếu không có câu trả lời | PDF, DOCX, XLSX, PPTX, JPG, PNG; tối đa 20 MB (bản demo 1 MB) mỗi tệp | BR-BT-16 |

### 3.16. Chấm bài (hộp thoại)

| Tên trường | Bắt buộc | Kiểu/định dạng | Quy tắc kiểm tra |
|---|---|---|---|
| Điểm | Có (Trắc nghiệm, Tự luận); không có (Flashcard) | Số 0-10, tối đa 1 chữ số thập phân (vd 8 hoặc 8.5); trắc nghiệm điền sẵn điểm tự tính | BR-BT-12, BR-BT-13 |
| Nhận xét | Không | Chữ nhiều dòng, tối đa 1000 ký tự | BR-BT-12, BR-CHUNG-05 |

### 3.17. Tạo bằng AI (hộp thoại trong form Tạo / Sửa bài tập)

| Tên trường | Bắt buộc | Kiểu/định dạng | Quy tắc kiểm tra |
|---|---|---|---|
| Tài liệu (bước 1) | Có | 1 tệp PDF, DOCX hoặc TXT, tối đa 20 MB (không lưu lại) | BR-BT-24 |
| Phần nội dung (bước 2) | Có (≥ 1 phần) | Ô đánh dấu các phần của tài liệu | BR-BT-25 |
| Mức độ (bước 3) | Có | Chọn: Dễ / Trung bình / Khó (không chọn sẵn; có nút "Dùng gợi ý") | BR-BT-26, BR-BT-27 |
| Số câu / Số thẻ (bước 3) | Có (chỉ Trắc nghiệm, Flashcard) | Số nguyên 1-20, mặc định 5 | BR-BT-26 |
| Câu / thẻ đề xuất (kết quả) | Có (≥ 1, chỉ Trắc nghiệm, Flashcard) | Ô đánh dấu, mặc định chọn hết | BR-BT-29, BR-BT-30 |

### 3.18. Mức phí riêng (hộp thoại trong Chi tiết học phí)

| Tên trường | Bắt buộc | Kiểu/định dạng | Quy tắc kiểm tra |
|---|---|---|---|
| Mức phí riêng (đồng) | Không (để trống = dùng mức phí lớp) | Số nguyên ≥ 0 (nhận cả dạng `130.000`) | BR-HP-06 |

### 3.19. Thêm điều chỉnh (hộp thoại trong Chi tiết học phí)

| Tên trường | Bắt buộc | Kiểu/định dạng | Quy tắc kiểm tra |
|---|---|---|---|
| Số tiền (đồng) | Có | Số nguyên khác 0; dương = cộng, âm = trừ (vd `-100000`) | Phải thu sau điều chỉnh ≥ 0 – BR-HP-07 |
| Lý do | Có | Chữ, tối đa 200 ký tự | BR-HP-07 |

### 3.20. Ghi nhận thanh toán (hộp thoại trong Chi tiết học phí)

| Tên trường | Bắt buộc | Kiểu/định dạng | Quy tắc kiểm tra |
|---|---|---|---|
| Số tiền (đồng) | Có | Số nguyên > 0 (điền sẵn số còn nợ) | ≤ số còn nợ của tháng – BR-HP-10 |
| Ngày đóng | Có | Ngày (mặc định hôm nay) | Không sau hôm nay – BR-HP-10 |
| Hình thức | Không | Chọn: Tiền mặt / Chuyển khoản | BR-HP-10, BR-CHUNG-05 |
| Ghi chú | Không | Chữ, tối đa 200 ký tự | BR-HP-10, BR-CHUNG-05 |

### 3.20a. Mã QR nhận học phí (khung trong trang Học phí của gia sư)

| Tên trường | Bắt buộc | Kiểu/định dạng | Quy tắc kiểm tra |
|---|---|---|---|
| Ảnh mã QR | Không | Tệp ảnh PNG, JPG (bản demo tối đa 1 MB); mỗi gia sư 1 ảnh, tải ảnh mới thì thay ảnh cũ | BR-HP-17 (MSG-HP-45, MSG-HP-46) |

### 3.21. Thêm / Sửa nhận xét giai đoạn (`/day-hoc/nhan-xet/moi`, `/day-hoc/nhan-xet/:id/sua`)

| Tên trường | Bắt buộc | Kiểu/định dạng | Quy tắc kiểm tra |
|---|---|---|---|
| Lớp | Có | Chọn trong các lớp đang dạy (khi sửa: không đổi) | BR-NX-02, BR-NX-03 |
| Học sinh | Có | Chọn trong học sinh đang trong lớp (khi sửa: không đổi) | BR-NX-03 |
| Từ ngày | Có | Ngày (mặc định ngày 1 tháng hiện tại) | BR-NX-03 |
| Đến ngày | Có | Ngày (mặc định hôm nay) | ≥ Từ ngày – BR-NX-03 |
| Nội dung | Có | Chữ nhiều dòng, tối đa 2000 ký tự | BR-NX-03 |
| Điểm mạnh | Không | Chữ nhiều dòng, tối đa 1000 ký tự | BR-NX-03, BR-CHUNG-05 |
| Cần cải thiện | Không | Chữ nhiều dòng, tối đa 1000 ký tự | BR-NX-03, BR-CHUNG-05 |
| Tóm tắt giai đoạn | – (tự tính) | Số buổi theo điểm danh, số bài đã nộp / được giao, điểm trung bình | BR-NX-04 |

### 3.24. Sửa 1 dòng Nhật ký học tập (hộp thoại, tab Nhật ký học tập)

| Tên trường | Bắt buộc | Kiểu/định dạng | Quy tắc kiểm tra |
|---|---|---|---|
| Ý thức | Không | Chọn: Tốt / Khá / Trung bình / Chưa tốt (mặc định -- Chưa đánh giá --) | BR-NX-14 |
| Nhận xét | Không (đã lưu thì không để trống được) | Chữ nhiều dòng, tối đa 1000 ký tự | BR-NX-14 (MSG-NX-22) |
| Ghi chú | Không | Chữ nhiều dòng, tối đa 500 ký tự | BR-NX-14 |

### 3.22. Gửi thông báo (`/day-hoc/gui-zalo`) – BỎ 01/10/2026

Không còn trang Gửi qua Zalo riêng; các ô gửi nằm trong hộp Gửi qua Zalo (mục 3.9) mở tại màn hình chức năng.

### 3.23. Bộ lọc Báo cáo thống kê (`/day-hoc/bao-cao`)

| Tên trường | Bắt buộc | Kiểu/định dạng | Quy tắc kiểm tra |
|---|---|---|---|
| Lớp | Không (mặc định Tất cả lớp) | Chọn: Tất cả lớp / 1 lớp của gia sư (gồm lớp đã kết thúc) | BR-BC-02 |
| Học sinh | Không (chỉ hiện khi đã chọn 1 lớp) | Chọn: Tất cả học sinh của lớp / 1 học sinh từng ở trong lớp | BR-BC-02, BR-BC-10 |
| Khoảng thời gian | Có (mặc định Tháng này) | Chọn: Tháng này / Tháng trước / 3 tháng gần nhất / 6 tháng / 12 tháng / Tùy chọn | BR-BC-03 |
| Từ ngày | Có (khi Tùy chọn) | Ngày (mặc định ngày 1 tháng hiện tại) | BR-BC-03 |
| Đến ngày | Có (khi Tùy chọn) | Ngày (mặc định cuối tháng hiện tại) | ≥ Từ ngày, khoảng tối đa 12 tháng – BR-BC-03 |
