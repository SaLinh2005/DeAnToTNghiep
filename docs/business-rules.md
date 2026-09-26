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

---

## 1. Quy tắc nghiệp vụ (BR)

### 1.1. BR-CHUNG – Quy tắc toàn hệ thống

| Mã | Use Case | Quy tắc | Màn hình áp dụng |
|---|---|---|---|
| BR-CHUNG-01 | Tất cả | Mọi người dùng thường dùng MỘT tài khoản chung và MỘT giao diện; KHÔNG có nút chuyển vai trò. Menu tự hiện theo quan hệ suy ra từ dữ liệu: "Dạy học" khi đã tạo ≥ 1 lớp; "Học tập" khi đã xác nhận tham gia ≥ 1 lớp; "Con của tôi" khi đã xác nhận liên kết ≥ 1 học sinh. "Trang chủ" và "Tài khoản" luôn hiện. | Menu bên trái (Sidebar) của người dùng thường |
| BR-CHUNG-02 | Tất cả | Nút "Tạo lớp" luôn hiện với mọi người dùng thường (không hiện với Admin). | Sidebar, Trang chủ (`/`) |
| BR-CHUNG-03 | Tất cả | Vào trang của nhóm menu mà tài khoản không có quan hệ tương ứng (Dạy học / Học tập / Con của tôi) → hiện trang 403 (MSG-CHUNG-01). Người dùng thường vào trang Admin → trang 403. | Trang 403 |
| BR-CHUNG-04 | Tất cả | Admin có giao diện riêng (`/admin/...`), chỉ có menu quản trị và tài khoản cá nhân; không có nút "Tạo lớp", không có biểu tượng lời mời. Admin vào trang của người dùng thường → tự chuyển về `/admin`. | Toàn bộ khu vực `/admin` |
| BR-CHUNG-05 | Tất cả | Trường không bắt buộc bỏ trống → lưu `null` và hiển thị "Chưa cập nhật". | Thông tin cá nhân, Quản lý tài khoản (danh sách, chi tiết) |
| BR-CHUNG-06 | Tất cả | Trường không bắt buộc nếu có nhập vẫn phải đúng định dạng (vd SĐT, Email). | Mọi form có trường không bắt buộc |
| BR-CHUNG-07 | Tất cả | Đường dẫn không tồn tại → trang không tìm thấy (MSG-CHUNG-02). | Trang 404 |

### 1.2. BR-TK – Tài khoản

| Mã | Use Case | Quy tắc | Màn hình áp dụng |
|---|---|---|---|
| BR-TK-01 | UC1 Quản lý tài khoản cá nhân | Họ tên bắt buộc, tối đa 50 ký tự. | Đăng ký, Thông tin cá nhân |
| BR-TK-02 | UC1 Quản lý tài khoản cá nhân | Tên đăng nhập bắt buộc, 4–30 ký tự, chỉ gồm chữ thường không dấu, số, dấu chấm, gạch dưới; không trùng. Không được sửa sau khi tạo. | Đăng ký, Thông tin cá nhân (chỉ hiển thị) |
| BR-TK-03 | UC1 Quản lý tài khoản cá nhân | Mật khẩu ≥ 8 ký tự, có cả chữ và số. Nhập lại mật khẩu phải khớp. | Đăng ký, Quên mật khẩu (bước 3), Đổi mật khẩu |
| BR-TK-04 | UC1 Quản lý tài khoản cá nhân | SĐT không bắt buộc; nếu nhập: 10 số, bắt đầu bằng 0, không trùng tài khoản khác. | Đăng ký, Thông tin cá nhân |
| BR-TK-05 | UC1 Quản lý tài khoản cá nhân | Email không bắt buộc; nếu nhập: đúng định dạng, không trùng tài khoản khác (không phân biệt hoa thường). | Đăng ký, Thông tin cá nhân |
| BR-TK-06 | UC1 Quản lý tài khoản cá nhân | Bỏ trống SĐT → hiện cảnh báo vàng MSG-TK-06. | Đăng ký, Thông tin cá nhân (chế độ sửa) |
| BR-TK-07 | UC1 Quản lý tài khoản cá nhân | Đăng nhập bằng tên đăng nhập HOẶC SĐT + mật khẩu. Admin vào `/admin`, người dùng thường vào `/`. | Đăng nhập (`/dang-nhap`) |
| BR-TK-08 | UC1 Quản lý tài khoản cá nhân | Tài khoản bị khóa không đăng nhập được và không khôi phục mật khẩu được (MSG-TK-02). | Đăng nhập, Quên mật khẩu |
| BR-TK-09 | UC1 Quản lý tài khoản cá nhân | Quên mật khẩu: mã gửi về SĐT tài khoản; không có → SĐT phụ huynh đã liên kết; không có cả hai → không thể khôi phục (MSG-TK-10). | Quên mật khẩu (`/quen-mat-khau`) |
| BR-TK-10 | UC1 Quản lý tài khoản cá nhân | Mã OTP mô phỏng KHÔNG hiện trên giao diện; chỉ hiện SĐT đã che (vd `0935***333`). Mã demo cố định `123456`. "Gửi lại mã" chỉ hiện thông báo. | Quên mật khẩu (bước 2) |
| BR-TK-11 | UC1 Quản lý tài khoản cá nhân | Áp dụng cho MỌI tài khoản, kể cả Admin. Sửa Họ tên, SĐT, Email theo BR-TK-01, 04, 05; kiểm tra trùng bỏ qua chính tài khoản đang sửa. Đổi SĐT không cần OTP. "Hủy" trả lại giá trị cũ. | Thông tin cá nhân: `/tai-khoan` (người dùng thường), `/admin/tai-khoan-ca-nhan` (Admin) |
| BR-TK-12 | UC1 Quản lý tài khoản cá nhân | Áp dụng cho MỌI tài khoản, kể cả Admin. Mật khẩu hiện tại phải đúng; mật khẩu mới theo BR-TK-03 và khác mật khẩu hiện tại. Đổi xong vẫn giữ đăng nhập, xóa trắng form. | Đổi mật khẩu: `/doi-mat-khau` (người dùng thường), `/admin/doi-mat-khau` (Admin) |
| BR-TK-13 | UC1 Quản lý tài khoản cá nhân | Chưa đăng nhập → không vào được trang bên trong (chuyển về `/dang-nhap`). Đã đăng nhập → không vào lại trang Đăng nhập/Đăng ký/Quên mật khẩu (chuyển vào trong). | Mọi trang |
| BR-TK-14 | UC1 Quản lý tài khoản cá nhân | Tài khoản bị khóa trong lúc đang đăng nhập → coi như đã đăng xuất (kể cả ở tab trình duyệt khác). | Mọi trang bên trong |
| BR-TK-15 | UC1 Quản lý tài khoản cá nhân | Đăng xuất nằm trong menu khi bấm avatar trên header. | Header |

### 1.3. BR-QT – Quản trị tài khoản

| Mã | Use Case | Quy tắc | Màn hình áp dụng |
|---|---|---|---|
| BR-QT-01 | UC3 Quản lý tài khoản người dùng | Chỉ Admin truy cập được. Tài khoản Admin do hệ thống tạo sẵn, không đăng ký được. | Khu vực `/admin` |
| BR-QT-02 | UC3 Quản lý tài khoản người dùng | Danh sách hiện mọi tài khoản trừ Admin, mới tạo xếp trước. Cột: Họ tên, Tên đăng nhập, SĐT, Email, Ngày tạo, Trạng thái, Thao tác. SĐT/Email trống hiện "Chưa cập nhật". Máy tính: bảng; điện thoại (< 768px): thẻ. | Quản lý tài khoản (`/admin/tai-khoan`) |
| BR-QT-03 | UC3 Quản lý tài khoản người dùng | Tìm kiếm theo họ tên, tên đăng nhập, SĐT, email; không phân biệt hoa thường, bỏ dấu tiếng Việt khi so sánh. | Quản lý tài khoản |
| BR-QT-04 | UC3 Quản lý tài khoản người dùng | Lọc trạng thái: Tất cả / Đang hoạt động / Đã khóa. Phân trang 10 tài khoản/trang. | Quản lý tài khoản |
| BR-QT-05 | UC3 Quản lý tài khoản người dùng | Chi tiết chỉ hiện thông tin tài khoản (Họ tên, Tên đăng nhập, SĐT, Email, Ngày tạo, Trạng thái). Admin KHÔNG xem dữ liệu nghiệp vụ (lớp học, học sinh, học phí...). | Chi tiết tài khoản (`/admin/tai-khoan/:id`) |
| BR-QT-06 | UC3 Quản lý tài khoản người dùng | Mã tài khoản không tồn tại hoặc là tài khoản Admin → hiện "không tìm thấy" (MSG-QT-06). | Chi tiết tài khoản |
| BR-QT-07 | UC3 Quản lý tài khoản người dùng | Khóa/Mở khóa phải qua hộp xác nhận. Làm được ở cả danh sách và trang chi tiết. | Quản lý tài khoản, Chi tiết tài khoản |
| BR-QT-08 | UC3 Quản lý tài khoản người dùng | Khóa là khóa toàn bộ tài khoản (mọi quan hệ dạy/học/phụ huynh). Chỉ đổi trạng thái, KHÔNG xóa dữ liệu lớp học, học sinh... | Quản lý tài khoản, Chi tiết tài khoản |
| BR-QT-09 | UC3 Quản lý tài khoản người dùng | Tài khoản bị khóa đang đăng nhập → bị đăng xuất (BR-TK-14). Mở khóa → đăng nhập lại được bằng mật khẩu cũ. | Mọi trang bên trong |
| BR-QT-10 | UC3 Quản lý tài khoản người dùng | Tổng quan Admin hiện 3 số: Tổng tài khoản, Đang hoạt động, Đã khóa; bấm vào số → mở danh sách đã lọc sẵn trạng thái đó. | Tổng quan Admin (`/admin`) |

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
| MSG-TK-05 | Lỗi | Email đã được sử dụng bởi tài khoản khác. | Đăng ký / Thông tin cá nhân: Email trùng |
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
| MSG-TK-25 | Lỗi | Email không đúng định dạng. | Email sai định dạng |
| MSG-TK-26 | Lỗi | Vui lòng nhập tên đăng nhập hoặc số điện thoại. | Đăng nhập / Quên mật khẩu bước 1: bỏ trống ô tài khoản |
| MSG-TK-27 | Lỗi | Không tìm thấy tài khoản với tên đăng nhập/SĐT này. | Quên mật khẩu bước 1: không có tài khoản khớp |
| MSG-TK-28 | Lỗi | Vui lòng nhập đủ 6 chữ số. | Quên mật khẩu bước 2: mã chưa đủ 6 số |
| MSG-TK-29 | Thành công | Đã gửi lại mã xác thực tới số `<SĐT che>`. | Quên mật khẩu bước 2: bấm "Gửi lại mã" |
| MSG-TK-30 | Lỗi | Vui lòng nhập mật khẩu hiện tại. | Đổi mật khẩu: bỏ trống mật khẩu hiện tại |
| MSG-TK-31 | Toast | Bạn đã đăng xuất | Bấm Đăng xuất trong menu avatar |

### 2.3. MSG-QT – Quản trị

| Mã | Loại | Nội dung | Khi nào hiển thị |
|---|---|---|---|
| MSG-QT-01 | Xác nhận | Khóa tài khoản `<tên>`? Người dùng sẽ không đăng nhập được cho tới khi được mở khóa. | Bấm "Khóa" (danh sách) hoặc "Khóa tài khoản" (chi tiết) |
| MSG-QT-02 | Xác nhận | Mở khóa tài khoản `<tên>`? Người dùng sẽ đăng nhập lại được. | Bấm "Mở khóa" (danh sách) hoặc "Mở khóa tài khoản" (chi tiết) |
| MSG-QT-03 | Toast | Đã khóa tài khoản | Xác nhận khóa thành công |
| MSG-QT-04 | Toast | Đã mở khóa tài khoản | Xác nhận mở khóa thành công |
| MSG-QT-05 | Trống | Không tìm thấy tài khoản phù hợp (mô tả: Thử đổi từ khóa tìm kiếm hoặc bộ lọc trạng thái.) | Danh sách tài khoản: không có kết quả theo tìm kiếm/bộ lọc |
| MSG-QT-06 | Trống | Không tìm thấy tài khoản (mô tả: Tài khoản không tồn tại hoặc đường dẫn không đúng.) | Chi tiết tài khoản: mã không tồn tại hoặc là tài khoản Admin |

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
| Email | Không | ten@tenmien.duoi | BR-TK-05, BR-CHUNG-05, BR-CHUNG-06 |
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
| Email | Không | ten@tenmien.duoi | BR-TK-05, BR-TK-11, BR-CHUNG-05, BR-CHUNG-06 |
| Ngày tạo tài khoản | – (chỉ hiển thị) | dd/mm/yyyy | – |

### 3.5. Đổi mật khẩu (`/doi-mat-khau`, `/admin/doi-mat-khau`)

| Tên trường | Bắt buộc | Kiểu/định dạng | Quy tắc kiểm tra |
|---|---|---|---|
| Mật khẩu hiện tại | Có | Mật khẩu (ẩn/hiện) | Đúng mật khẩu đang dùng – BR-TK-12 |
| Mật khẩu mới | Có | ≥ 8 ký tự, có chữ và số | BR-TK-03, khác mật khẩu hiện tại – BR-TK-12 |
| Nhập lại mật khẩu mới | Có | Giống Mật khẩu mới | BR-TK-03 |
