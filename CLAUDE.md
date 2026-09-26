1. TÀI LIỆU BUSINESS RULE
- Tạo file docs/business-rules.md, cập nhật sau MỖI giai đoạn.
- Phần 1 - Business Rule: bảng gồm Mã BR | Use Case | Quy tắc | Màn hình áp dụng.
  Mã theo nhóm: BR-TK (tài khoản), BR-LK (liên kết), BR-QT (quản trị), BR-LH (lớp học), BR-HS (học sinh), BR-LI (lịch), BR-BH (buổi học), BR-DD (điểm danh), BR-BT (bài tập), BR-HP (học phí), BR-NX (nhận xét), BR-ZL (Zalo), BR-BC (báo cáo).
  Use Case dùng đúng tên UC1-UC17 trong CLAUDE.md.
- Phần 2 - Danh sách thông báo: bảng gồm Mã MSG | Loại (Lỗi/Cảnh báo/Thành công/Xác nhận) | Nội dung | Khi nào hiển thị.
  Nội dung phải khớp chính xác chữ hiển thị trên giao diện.
- Ghi ngay các quy tắc và thông báo của Giai đoạn 2 và 3 (đăng nhập, đăng ký, quên mật khẩu, OTP demo 123456, khóa tài khoản, thông tin cá nhân, đổi mật khẩu).
- Chỉ ghi quy tắc đã có trong CLAUDE.md hoặc đã được code. Không tự nghĩ thêm nghiệp vụ.

2. TRƯỜNG BẮT BUỘC / KHÔNG BẮT BUỘC
- Mọi form: chỉ trường thiết yếu mới bắt buộc (có dấu * đỏ). Trường phụ được bỏ trống, không báo lỗi.
- Trường bỏ trống lưu là null. Khi hiển thị, giá trị null hiện "Chưa cập nhật" (chữ xám). Tạo 1 hàm dùng chung cho việc này.
- Trường không bắt buộc nhưng có nhập thì vẫn phải đúng định dạng.
- Khi làm form mới, liệt kê trường bắt buộc / không bắt buộc trong docs/business-rules.md.

Làm xong: commit "Thêm business rules", liệt kê file đã tạo/sửa.
# CLAUDE.md – Sổ Gia Sư (Front-end prototype)

Đồ án tốt nghiệp: "Phân tích và thiết kế hệ thống hỗ trợ quản lý công việc cho gia sư tự do".
Vai trò của Claude: Senior Front-end Developer + Business Analyst + UI/UX Designer.
Luôn trả lời người dùng bằng tiếng Việt, ngắn gọn, trực tiếp.

## Quy tắc làm việc (bắt buộc)

- Người dùng mới học lập trình: code đơn giản, dễ hiểu, có chú thích tiếng Việt, không over-engineering.
- CHỈ Front-end. Không Backend/API/Database thật. Dữ liệu: mock data + LocalStorage.
- Không tự đổi công nghệ, cấu trúc thư mục. Không làm hỏng chức năng đang chạy.
- Mỗi lần sửa: nói rõ sửa file nào, làm gì.
- Không tự thêm/bỏ/đổi nghiệp vụ. Gặp mâu thuẫn hoặc chỗ chưa rõ → nêu ra + đề xuất phương án, chờ người dùng xác nhận.
- Kiểm tra nhất quán: Actor → Use Case → Business Rule → UI Flow → Chức năng.
- Làm chức năng mới theo thứ tự: nghiệp vụ → luồng thao tác → UI → mock data → tương tác → kiểm tra quyền.
- Làm từng giai đoạn một, không xây cả hệ thống cùng lúc.

## Công nghệ và cấu trúc

React 18 + Vite 5 + React Router 6 + Tailwind CSS 4 (plugin @tailwindcss/vite) + lucide-react. Font Be Vietnam Pro.
Màu: brand-* (xanh bảng đen), chalk-* (vàng phấn), ink, paper – khai báo trong src/index.css.

```
src/data/mockData.js        Mock data gốc (tăng DATA_VERSION khi đổi cấu trúc)
src/utils/storage.js        LocalStorage
src/utils/relations.js      getRelations(db, userId) -> { tutor, student, parent }
src/utils/validation.js     Regex + hàm kiểm tra dùng chung (họ tên, tên đăng nhập, mật khẩu, SĐT, email)
src/utils/auth.js           DEMO_OTP, checkLogin, findRecoveryPhone, maskPhone, createUser, wait
src/context/                DataContext (db, setDb, resetDb), AuthContext (currentUser, login, logout), ToastContext (showToast)
src/components/common/      Button, LinkButton, Modal, ConfirmDialog, EmptyState, Loading, ErrorState, Badge, Card, PageHeader,
                            FormField, TextInput, PasswordInput, Alert (error/warning/info/success)
src/components/layout/      menuConfig.js (menu + phase), Sidebar, Header (menu avatar + Đăng xuất), AppLayout, UserLayout, AdminLayout, AuthLayout
src/routes/guards.jsx       GuestOnly, RequireUser, RequireAdmin, RequireRelation
src/pages/                  Các trang; pages/auth/ (Đăng nhập, Đăng ký, Quên mật khẩu); pages/account/ (Thông tin cá nhân, Đổi mật khẩu – dùng chung cho Admin); PlaceholderPage cho màn hình chưa làm
```

Thêm bảng mock mới thì thêm vào initialData, không sửa cấu trúc bảng cũ khi chưa hỏi.

## Actor

- 4 nhóm người dùng + 1 hệ thống ngoài: Admin, Gia sư, Học sinh, Phụ huynh + Hệ thống Zalo.
- Admin: tài khoản do hệ thống tạo sẵn (không đăng ký). Đăng nhập vào giao diện quản trị riêng. Chỉ xem, tra cứu, khóa/mở khóa tài khoản. Không xem dữ liệu nghiệp vụ, không có nút Tạo lớp.
- Zalo: chỉ mô phỏng gửi thông báo MỘT CHIỀU. Không chat.

## Đa vai trò – KHÔNG có nút chuyển vai trò

- Mọi người đăng ký 1 tài khoản chung. Một tài khoản có thể đồng thời dạy, học, làm phụ huynh.
- Một giao diện duy nhất; menu tự hiện theo quan hệ suy ra từ dữ liệu:
  - "Dạy học": khi đã tạo ≥ 1 lớp. Nút "Tạo lớp" luôn hiện với mọi người dùng thường.
  - "Học tập": khi đã xác nhận tham gia ≥ 1 lớp.
  - "Con của tôi": khi đã xác nhận liên kết ≥ 1 học sinh (có bộ chọn con).
  - "Trang chủ" gộp các khối theo quan hệ; "Tài khoản" luôn hiện.
- Quyền: Dạy học chỉ thấy lớp mình tạo; Học tập chỉ thấy dữ liệu của mình; Con của tôi chỉ thấy con đã liên kết. Sai quyền → trang 403.

## Tài khoản

- Đăng ký: bắt buộc Họ tên, Tên đăng nhập (duy nhất), Mật khẩu (≥ 8 ký tự, có chữ và số). SĐT và Email KHÔNG bắt buộc (nếu nhập phải đúng định dạng; SĐT 10 số, bắt đầu bằng 0).
- Không nhập SĐT → nhắc: sau này chỉ khôi phục mật khẩu qua phụ huynh đã liên kết.
- Đăng nhập: tên đăng nhập HOẶC SĐT + mật khẩu. Tài khoản bị khóa không đăng nhập được.
- Quên mật khẩu: OTP mô phỏng gửi về SĐT của tài khoản; không có SĐT → gửi SĐT phụ huynh đã liên kết; không có cả hai → báo không thể khôi phục. KHÔNG hiện mã OTP trên giao diện (chỉ hiện SĐT đã che, vd 0935***333); mã demo cố định 123456 = DEMO_OTP trong utils/auth.js, ghi trong README.
- Có Đổi mật khẩu, xem/cập nhật thông tin cá nhân, đăng xuất.
- Admin khóa = khóa toàn bộ tài khoản đó.

## Liên kết

- Gia sư tạo hồ sơ học sinh (thuộc riêng gia sư đó). Hồ sơ vào lớp NGAY, vẫn điểm danh và tính học phí được dù chưa có/chưa liên kết tài khoản.
- Gia sư gửi lời mời bằng tên đăng nhập hoặc SĐT. Lời mời hiện ở mục "Lời mời liên kết" của người nhận. Nút "Gửi qua Zalo" chỉ hiện khi người nhận có SĐT.
- Học sinh xác nhận tham gia lớp → tài khoản HS mới được xem dữ liệu lớp đó.
- Phụ huynh xác nhận liên kết với học sinh → mới được xem. Một phụ huynh liên kết được nhiều con.
- Học sinh nhỏ có thể không cần tài khoản; phụ huynh theo dõi thay.

## Lớp học và lịch

- Gia sư tạo, xem, sửa, kết thúc lớp; thêm và gỡ học sinh (gỡ = không xóa cứng).
- Form lớp: môn, loại 1-1/lớp ghép, hình thức học phí, mức phí, quy tắc tính phí, LỊCH CỐ ĐỊNH (chọn thứ + giờ cụ thể).
- Màn hình Lịch: dời, hủy, thêm buổi học bù, xem lịch dạy tổng hợp các lớp. (Không thiết lập lịch cố định ở đây.)
- Học sinh/Phụ huynh chỉ xem lịch trong phạm vi của mình (có buổi dời/hủy/bù).

## Buổi học, điểm danh, nhận xét

- Chi tiết buổi: ghi nội dung đã dạy, tải lên/tải xuống/xóa tài liệu, điểm danh, nhận xét theo buổi, bài tập gắn buổi.
- Điểm danh 3 trạng thái: Có mặt / Vắng có phép / Vắng không phép. Gia sư sửa được; HS/PH chỉ xem.
- Nhận xét theo buổi và tổng kết theo giai đoạn; gửi qua Zalo hoặc tải về máy.

## Bài tập

- Gia sư: tạo, sửa, xóa, giao cả lớp hoặc từng học sinh, theo dõi nộp bài, nhắc nộp, chấm (0–10), nhận xét. Danh sách mặc định bài còn hạn, lọc xem bài hết hạn.
- 4 dạng, mỗi dạng có giao diện tạo và làm riêng: Trắc nghiệm, Tự luận, Flashcard, Nộp bài bằng file.
- Nút tải đề chỉ hiện khi bài có file đính kèm.
- Bài đã có bài nộp không được xóa; bài làm đã nộp không sửa được.
- AI đề xuất (mô phỏng): dựa trên kết quả, lịch sử, chủ đề, mức độ. Luồng: yêu cầu → xem đề xuất → chỉnh sửa → Lưu/Giao hoặc Bỏ qua. AI KHÔNG tự giao bài.

## Học phí

- Hình thức: theo buổi / theo tháng / theo khóa. Kỳ tính phí theo tháng.
- Theo buổi – gia sư TỰ thiết lập cho từng lớp:
  - Có mặt: luôn tính.
  - Vắng có phép: chọn Không tính / Luôn tính / Chỉ tính khi vượt N buổi trong tháng.
  - Vắng không phép: chọn riêng, 3 lựa chọn như trên.
  - Buổi bị hủy: không tính. Buổi bù: tính theo điểm danh như buổi thường.
- Theo tháng/khóa: phí cố định, vắng không tự trừ.
- Điều chỉnh theo từng học sinh: mức phí riêng (ghi đè mức lớp) + khoản cộng/trừ từng kỳ (bắt buộc lý do).
- Gia sư ghi nhận khoản đã thu, theo dõi công nợ, nhắc học phí qua Zalo. HS/PH chỉ xem. KHÔNG thanh toán online.

## Gửi Zalo và báo cáo

- Sau mỗi sự kiện (lời mời, dời/hủy/bù, giao bài, nhắc nộp, nhắc học phí, nhận xét) hiện nút "Gửi qua Zalo" để gia sư bấm thủ công. Có thêm màn hình gửi chủ động: chọn người nhận → chọn mẫu → xem trước → Gửi (mô phỏng). Người nhận không có SĐT → báo lỗi. HS không có SĐT → gửi SĐT phụ huynh đã liên kết.
- Báo cáo: chuyên cần, học phí, kết quả học tập; lọc theo lớp, học sinh, khoảng thời gian.

## Ngoài phạm vi (không làm)

Backend/API/DB thật, thanh toán online, chat hai chiều, video call/dạy online, marketplace tìm gia sư, mạng xã hội học tập, đánh giá/xếp hạng gia sư, phụ huynh tạo tài khoản cho con.

## UI/UX

Hiện đại, sạch, responsive (≥ 360px, điện thoại và máy tính). Form có validation. Có Loading, Empty, Error, Success (toast), Confirm Dialog khi cần. Mock data nhất quán giữa các màn hình.

## Tiến độ

Lưu ý git: commit đầu tiên 6359caf tên "Giai đoạn 2" nhưng thực chất chỉ chứa code GĐ1. Code GĐ2 thật nằm ở commit "Giai đoạn 2" kế tiếp.

- [x] GĐ1: Project, layout, routing, mock data gốc, component chung.
- [x] GĐ2: Đăng nhập, Đăng ký, Quên mật khẩu (OTP SĐT), Đăng xuất; đã xóa ô "Tài khoản demo" và nút đặt lại dữ liệu.
- [x] GĐ3: Thông tin cá nhân, Đổi mật khẩu (cả người dùng thường và Admin).
- [ ] GĐ4: Dashboard (Trang chủ gộp + Admin).
- [ ] GĐ5a: Admin quản lý tài khoản.
- [ ] GĐ5b: Lớp học, hồ sơ học sinh, lời mời, xác nhận liên kết.
- [ ] GĐ5c: Lịch, buổi học, điểm danh, nhận xét buổi; lịch và quá trình học của HS/PH.
- [ ] GĐ5d: Bài tập 4 dạng, làm bài, chấm.
- [ ] GĐ5e: AI đề xuất bài tập.
- [ ] GĐ5f: Học phí.
- [ ] GĐ5g: Nhận xét giai đoạn, Gửi Zalo.
- [ ] GĐ5h: Báo cáo thống kê.
- [ ] GĐ6: Rà soát validation, trạng thái giao diện, responsive, quyền.
