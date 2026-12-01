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
- 21/10/2026: ĐÃ XÓA TOÀN BỘ thư mục docs/ (business-rules, đặc tả, UCD, sơ đồ lớp, activity, sequence) theo yêu cầu người dùng.
  Không còn bắt buộc cập nhật docs/business-rules.md; các mã BR-xx / MSG-xx nhắc trong tệp này và chú thích code chỉ còn để tham khảo.

## Công nghệ và cấu trúc

React 18 + Vite 5 + React Router 6 + Tailwind CSS 4 (plugin @tailwindcss/vite) + lucide-react + recharts (biểu đồ, GĐ5h) + html-to-image (Xuất ảnh nhật ký học tập, 01/10/2026)
+ docx-preview (từng dùng xem tệp Word trong Thư viện – Thư viện đã bỏ 21/10/2026, gói còn trong package.json nhưng không dùng). Font Be Vietnam Pro.
Màu: brand-* (xanh bảng đen), chalk-* (vàng phấn), ink, paper – khai báo trong src/index.css.

```
src/data/mockData.js        Mock data gốc (tăng DATA_VERSION khi đổi cấu trúc)
src/data/demoFee.js         Dữ liệu demo học phí theo NGÀY HÔM NAY (DATA_VERSION 17): điểm danh buổi đã qua của lớp đang dạy, chốt tháng trước
                            (trừ lớp c6 Tiếng Anh 7) + thanh toán mẫu (em 1 đóng đủ, em 2 một phần, còn lại nợ); gọi trong storage.js getInitialData
src/data/demoTutor.js       Tài khoản demo 3 vai trò thutrang (u13, DATA_VERSION 18): bài tập, bài nộp, nhận xét buổi / nhận xét tháng của 4 lớp c7-c10,
                            sinh theo ngày hôm nay (chạy sau withFeeDemo); lớp c7-c10 chốt đủ mọi tháng đã qua
src/data/demoBaiTap.js      Chạy CUỐI getInitialData (24/10/2026, DATA_VERSION 33): tạo kho bài tập từ bài đã giao, gắn bài đã giao chưa có buổi vào buổi gần nhất
src/data/aiSampleDocs.js    Tài liệu mẫu theo môn cho "Tạo bằng AI" (GĐ5e): Tiếng Anh, Toán, Hóa học
src/data/aiQuestionBank.js  Bộ câu hỏi soạn sẵn theo phần × mức độ × loại bài (GĐ5e)
src/utils/storage.js        LocalStorage
src/utils/relations.js      getRelations(db, userId) -> { tutor, student, parent }; getChildren(db, parentUserId) -> danh sách con
src/utils/format.js         formatDate, todayISO, normalizeText, formatMoney, formatFee, dayLabel, formatSchedule
src/utils/classes.js        Kiểm tra lịch cố định, trùng lịch, trạng thái học sinh trong lớp
src/utils/inviteLinks.js    Link liên kết: tạo mã, tạo link (1 lần), kiểm tra link, xác nhận link, nội dung tin nhắn
src/utils/dates.js          Ngày 'YYYY-MM-DD': addDays, startOfWeek, monthRange, formatDayDate...; ngày giờ 'YYYY-MM-DDTHH:mm': nowLocal, formatDateTime
src/utils/sessions.js       Buổi học: suy ra buổi theo lịch, dời/hủy/thêm buổi, điểm danh, nhận xét, tài liệu của buổi
src/utils/download.js       downloadText (tải tệp .txt về máy)
src/utils/documents.js      Tài liệu của gia sư (menu Tài liệu, 24/10/2026): danh sách, tìm, thêm, xóa (bỏ luôn khỏi buổi học), đếm số buổi đang dùng
src/utils/assignments.js    Bài tập (GĐ5d): kho bài tập, giao (createAssignedCopy), trạng thái, hạn nộp, kiểm tra form, tự chấm trắc nghiệm, nộp bài
src/utils/files.js          Tệp tải lên của bài tập: kiểm tra định dạng / dung lượng, đọc thành dataUrl
src/utils/fee.js            Học phí (GĐ5f): tính 1 học sinh / 1 lớp / 1 tháng, chốt, kiểm tra form điều chỉnh / thanh toán
src/utils/comments.js       Nhận xét (GĐ5g): nhận xét tháng (monthComments – 24/10/2026), nhật ký học tập (studentJournal, homeworkPercent)
src/utils/report.js         Báo cáo thống kê (GĐ5h): chuyên cần, học phí, kết quả học tập theo phạm vi lớp / học sinh / khoảng thời gian
src/utils/dashboard.js      Trang chủ (GĐ4): gom số liệu khối Dạy học / Học tập / Con của tôi bằng các hàm tính sẵn có
src/utils/ai.js             AI đề xuất (mô phỏng): kiểm tra tài liệu, phân tích theo môn, tham khảo kết quả, sinh đề xuất
src/utils/validation.js     Regex + hàm kiểm tra dùng chung (họ tên, tên đăng nhập, mật khẩu, SĐT, năm sinh, link học online)
src/utils/auth.js           checkLogin, maskPhone, createUser, wait
src/context/                DataContext (db, setDb, resetDb), AuthContext (currentUser, login, logout), ToastContext (showToast)
src/components/common/      Button, LinkButton, Modal, ConfirmDialog, EmptyState, Loading, ErrorState, ErrorBoundary (GĐ6), Badge, Card, PageHeader,
                            FormField, TextInput, PasswordInput, Select, TextArea, Alert, Tabs, InfoRow, CopyButton, OnlineLinkText
src/components/layout/      menuConfig.js (menu + phase), Sidebar, Header (menu avatar + Đăng xuất), AppLayout, UserLayout, AdminLayout, AuthLayout
src/routes/guards.jsx       GuestOnly, RequireUser, RequireAdmin, RequireRelation
src/pages/                  Các trang; pages/dang-nhap/ (Đăng nhập, Đăng ký); pages/tai-khoan/ (Thông tin cá nhân – dùng chung cho Admin); pages/lop-hoc/, pages/hoc-sinh/, pages/lien-ket/ (GĐ5b: link liên kết, trang mở link /lien-ket/:code); pages/lich-buoi-hoc/ (GĐ5c: lịch dạy, chi tiết buổi của gia sư); pages/hoc-tap/ (GĐ5c: Học tập, Con của tôi); pages/bai-tap/ (GĐ5d: bài tập của gia sư, học sinh, phụ huynh); pages/hoc-phi/ (GĐ5f: học phí); pages/nhan-xet/ (GĐ5g: nhận xét); pages/bao-cao/ (GĐ5h: Báo cáo thống kê, tải riêng bằng React.lazy); pages/tai-lieu/ (24/10/2026: trang Tài liệu); pages/trang-chu/ (GĐ4: các khối Trang chủ); TrangChuaLam cho màn hình chưa làm
                            22/10/2026: tên tệp + thư mục trong src/pages ĐỔI SANG TIẾNG VIỆT KHÔNG DẤU (vd fees/StudentFeeDetailPage -> hoc-phi/ChiTietHocPhi);
                            tên hàm component bên trong vẫn giữ tiếng Anh. Tệp trang mới đặt tên tiếng Việt theo cùng kiểu.
```

Thêm bảng mock mới thì thêm vào initialData, không sửa cấu trúc bảng cũ khi chưa hỏi.

## Use Case

Danh sách UC con RÚT GỌN (01/10/2026) – mỗi UC là 1 mục tiêu trọn vẹn của actor; bước nhỏ / biến thể (xem danh sách, tải,
sửa lại, tìm...) nằm trong Main / Alternative flows. Dùng đúng mã này trong docs/business-rules.md (cột Use Case) và docs/dac-ta/.
- UC1 Quản lý tài khoản cá nhân: 1.1 Đăng ký tài khoản, 1.2 Đăng nhập, 1.3 Đăng xuất, 1.4 Cập nhật thông tin cá nhân
  (KHÔNG có quên mật khẩu, đổi mật khẩu – bỏ 30/09/2026)
- UC2 Xác nhận liên kết (1 UC, gồm xem lời mời; include 1.2 Đăng nhập; 1.1 Đăng ký extend UC2)
- UC3 Quản lý tài khoản người dùng (Admin) – LÀM LẠI 19/11/2026 theo yêu cầu giảng viên (bỏ 17/11 rồi thêm lại): 3.1 Xem / tìm tài khoản, 3.2 Khóa / Mở khóa tài khoản; + trang Tổng quan
- UC4 Quản lý lớp học (13/10/2026 – 7 UC con theo UCD mới, actor Gia sư nối thẳng từng UC con): 4.1 Tạo lớp học (5.1 extend),
  4.2 Xem lớp học, 4.3 Cập nhật lớp học (sửa thông tin / lịch / học phí; UC16 extend: đổi lịch cố định),
  4.4 Thêm học sinh vào lớp học (chọn hồ sơ có sẵn hoặc tạo mới; gồm thêm lại học sinh đã gỡ), 4.5 Xóa học sinh khỏi lớp học
  (= nút "Xóa khỏi lớp" trên giao diện – trước 21/10/2026 là "Gỡ"; chỉ đổi trạng thái, giữ dữ liệu, "Thêm lại" được), 4.6 Mở lại lớp học, 4.7 Kết thúc lớp học. KHÔNG có Xóa lớp (bỏ 13/10/2026).
  Đặc tả riêng: docs/dac-ta/UC4.html (đã viết lại theo 7 UC con 13/10/2026)
- UC5 Quản lý thông tin học sinh: 5.1 Thêm hồ sơ học sinh, 5.2 Xem hồ sơ học sinh, 5.3 Cập nhật hồ sơ, 5.4 Chia sẻ link liên kết. 5.5 Xóa hồ sơ học sinh ĐÃ BỎ 25/10/2026
  23/11/2026: 5.5 GỠ LIÊN KẾT TÀI KHOẢN (dùng lại số 5.5): ở Chi tiết học sinh, nút "Gỡ liên kết" cạnh tài khoản học sinh và từng phụ huynh đã liên kết
  (khi liên kết nhầm) -> hộp xác nhận "Gỡ liên kết tài khoản @<tên> khỏi hồ sơ <tên>?" -> bỏ liên kết, dữ liệu học tập của hồ sơ giữ nguyên;
  gỡ tài khoản học sinh thì GIỮ link hồ sơ, ĐỔI MÃ MỚI (link cũ người nhầm giữ không dùng được; mỗi hồ sơ vẫn 1 link hồ sơ – khớp UNIQUE CSDL; link phụ huynh không đổi mã). inviteLinks.js unlinkStudentAccount, unlinkParent.
- UC6 Quản lý lịch dạy (chỉ thao tác): 6.1 Thay đổi buổi học (gồm dời – kể cả buổi đã hủy – và hủy buổi), 6.2 Thêm buổi học
  (13/10/2026: đổi tên từ "Thêm buổi học bù"; 6.1, 6.2 extend UC15 Xem lịch – thao tác từ lịch; UC16 extend 6.1, 6.2)
- UC7 Quản lý buổi học (17/11/2026 – 4 UC con): 7.1 Xem chi tiết buổi học, 7.2 Xem nội dung buổi học, 7.3 Thêm nội dung buổi học (lần đầu – nút "Thêm nội dung"; 17/11/2026 trước tên "Ghi nhận nội dung"),
  7.4 Sửa nội dung buổi học (đã có nội dung / tài liệu / bài tập – nút "Sửa nội dung"); trước 17/11: chỉ 7.1–7.3
  (gộp 7.2 Tạo / 7.4 Cập nhật / 7.5 Xóa cũ; bỏ "Tạo bài tập mới" và quan hệ 9.1 extend 7.2) (nội dung buổi học = nội dung đã dạy + tài liệu + bài tập của buổi; 24/10/2026: tài liệu chọn từ menu Tài liệu, bài tập chọn từ menu Bài tập rồi giao luôn = 9.3)
- UC8 Điểm danh (26/10/2026 – còn 2 UC con): 8.1 Điểm danh buổi học (gồm sửa lại: chọn lại trạng thái rồi bấm "Lưu"), 8.2 Xem điểm danh (bảng điểm danh cả lớp theo tháng).
  BỎ 8.3 Cập nhật điểm danh (không còn nút "Cập nhật điểm danh")
- UC9 Quản lý bài tập (24/10/2026): 9.1 Tạo bài tập (ở menu Bài tập – chỉ soạn nội dung, bài CHƯA GẮN LỚP NÀO),
  9.2 Đề xuất bài tập bằng AI (UC riêng; trên giao diện là nút "✨ Tạo bằng AI" trong form bài tập), 9.3 Giao bài tập (ở Nội dung buổi học, hoặc nút "Giao bài" ở chi tiết bài trong menu Bài tập – 30/10/2026:
  "Giao bài" -> hộp "Giao bài tập": hạn nộp, cả lớp / chọn học sinh; bài đã giao BẮT BUỘC gắn lớp + buổi),
  9.4 Cập nhật bài tập, 9.5 Xóa bài tập, 9.6 Theo dõi nộp bài (tab "Bài làm của học sinh" ở menu Bài tập + bảng nộp bài ở Chi tiết bài tập),
  9.7 Chấm và nhận xét bài làm
- UC10 Làm bài tập: 10.1 Làm bài tập (gồm xem danh sách, xem / tải đề, nộp, sửa bài trước hạn khi chưa chấm, làm lại trắc nghiệm nếu còn lượt),
  10.2 Xem điểm và nhận xét (học sinh; phụ huynh xem bài tập của con)
- UC11 Quản lý học phí (02/10/2026): 11.1 Xem học phí và công nợ (xem ai còn nợ, bao nhiêu), 11.2 Ghi nhận thanh toán học phí (ghi nhận thanh toán),
  11.3 Tính học phí (cách tính theo buổi / tháng / khóa; gồm điều chỉnh cộng / trừ trước khi chốt, và sửa học phí đã chốt)
- UC12 Xem báo cáo thống kê (1 UC)
- UC13 Quản lý nhận xét học sinh (17/11/2026 – 4 UC con): 13.1 Xem nhận xét, 13.2 Thêm nhận xét (buổi / tổng kết tháng chưa có),
  13.3 Sửa nhận xét (đã có), 13.4 Tải nhận xét (PNG). Nút "+ Thêm nhận xét" (tháng chưa có nhận xét) / "Sửa nhận xét" mở ô nhập ngay trong bảng. KHÔNG có xóa nhận xét (chỉ sửa, không để trống). HS/PH xem nhận xét thuộc UC14.
  (Cũ: 1 UC Đánh giá nhận xét học sinh – nhận xét buổi, tổng kết tháng, sửa, tải là các luồng)
- UC14 Theo dõi quá trình học tập (1 UC – học sinh, phụ huynh)
- UC15 Xem lịch (1 UC – actor Người dùng: gia sư, học sinh, phụ huynh; 1 lịch chung gộp lịch dạy, lịch học, lịch của con – 01/10/2026,
  thay cho 6.1 Xem lịch dạy và UC15 Theo dõi lịch học cũ)
- UC16 Gửi thông báo qua Zalo – ĐÃ BỎ 21/10/2026 (ngoài phạm vi). Mô tả cũ: extend tới: 4.3, 5.4, 6.1, 6.2, 9.3, 11.1, 11.3, UC13 (bỏ 9.6 – 15/10/2026).
  2 kiểu kích hoạt: theo sự kiện (gửi tự động khi lưu, hoặc gia sư gửi thủ công ngay tại màn hình) và theo thời gian (nhắc hạn nộp 3 giờ trước hạn).
  Không có trang Gửi qua Zalo / Lịch sử gửi riêng.
- UC17 Theo dõi học phí (1 UC – học sinh, phụ huynh: chỉ xem)
- UC18 Quản lý thư viện – ĐÃ BỎ 21/10/2026 (xóa trang, menu, bảng libraryDocuments / libraryAssignments). Mô tả cũ: (1 UC – gia sư, 06/10/2026; rút gọn 10/10/2026): tải lên, tìm, xem tài liệu, tải xuống, xóa (KHÔNG có sửa thông tin); "Chọn từ thư viện" ở 7.3 (tài liệu buổi) và 9.1 / 9.4 (file bài tập).
  13/10/2026: thư viện có thêm BÀI TẬP (tab "Bài tập": tạo, xem, sửa, xóa bài mẫu); "Chọn bài tập từ thư viện" ở 9.1 / 9.4 và 7.3
(Đã xóa 21/10/2026) Đặc tả cũ: docs/dac-ta/UC4.html (UC4 đủ 4.1–4.7), UC9.html (UC9 riêng, mỗi UC con 1 bảng 9.1–9.7 – 13/10/2026; UC9 CHỈ đặc tả ở tệp này,
bản trọng tâm và phụ lục 2 không còn bảng UC9), trong-tam.html (UC2, 4.1, 6.1, UC8 gồm 8.1–8.3, 10.1, 11.1, 11.2, UC16), phu-luc-1.html (UC1–UC7 còn lại),
phu-luc-2.html (UC10–UC18 còn lại, gồm UC13 gộp 1 đặc tả, UC18 Thư viện), phu-luc-rut-gon.html (bảng tóm tắt). Sơ đồ: docs/dac-ta/ucd-can-sua.md, docs/ucd/.

## Actor

- 3 nhóm người dùng: Gia sư, Học sinh, Phụ huynh + Admin (quản lý tài khoản – có lại 19/11/2026) (đã bỏ actor Hệ thống Zalo – 21/10/2026).
- 19/11/2026: CÓ LẠI ADMIN (giảng viên yêu cầu; đã bỏ 17/11 rồi làm lại – DATA_VERSION 54). Tài khoản quản trị RIÊNG u1 admin / admin123
  (users.isAdmin = true; không dạy / học / làm phụ huynh – relations.js trả toàn false). Đăng nhập cùng trang, vào thẳng /admin (AdminLayout, adminMenu,
  RequireAdmin; admin mở trang người dùng / link liên kết -> chuyển /admin). Chức năng: Tổng quan (4 thẻ: Tổng tài khoản, Đang hoạt động, Đã khóa,
  Đăng ký mới 30 ngày + số lớp đang hoạt động; 5 tài khoản mới nhất) · Quản lý tài khoản (tìm họ tên / tên đăng nhập / email, lọc ?trang-thai=hoat-dong|da-khoa,
  10 / trang, Xem, Khóa / Mở khóa có hộp xác nhận) · Chi tiết tài khoản (thông tin + con số Lớp đang dạy / Hồ sơ đã tạo / Lớp đang học / Con đã liên kết – KHÔNG xem
  chi tiết dữ liệu dạy học) · Thông tin cá nhân (/admin/thong-tin-ca-nhan, dùng ThongTinCaNhan.jsx). Khóa: users.status = 'locked' (không có = hoạt động);
  đăng nhập báo auth.js LOCKED_MESSAGE; đang đăng nhập mà bị khóa thì AuthContext tự đăng xuất; khóa không xóa dữ liệu. Tài khoản mẫu bị khóa u11 vantung.
  Mã: pages/quan-tri/ (TongQuanAdmin, DanhSachTaiKhoan, ChiTietTaiKhoan, HopKhoaTaiKhoan), utils/admin.js.
- Không gửi Zalo / SMS / email (bỏ Zalo 21/10/2026). Không có thông báo trong hệ thống (chuông làm rồi BỎ 17/11/2026).

## Đa vai trò – KHÔNG có nút chuyển vai trò

- Mọi người đăng ký 1 tài khoản chung. Một tài khoản có thể đồng thời dạy, học, làm phụ huynh.
- Một giao diện duy nhất; menu tự hiện theo quan hệ suy ra từ dữ liệu:
  - "Dạy học": LUÔN HIỆN với mọi người dùng thường (14/11/2026: ai đăng ký cũng là gia sư – relations.js tutor = mọi tài khoản không phải Admin;
    trước đó: khi đã tạo ≥ 1 lớp). Nút "Tạo lớp" luôn hiện. Trang chủ luôn là trang dạy học (chưa có lớp -> hướng dẫn Tạo lớp).
  - "Học tập": khi đã xác nhận tham gia ≥ 1 lớp.
  - "Con của tôi": khi đã xác nhận liên kết ≥ 1 học sinh (có bộ chọn con).
  - "Trang chủ" gộp các khối theo quan hệ (thứ tự Dạy học -> Học tập -> Con của tôi, GĐ4); "Tài khoản" luôn hiện.
- Quyền: Dạy học chỉ thấy lớp mình tạo; Học tập chỉ thấy dữ liệu của mình; Con của tôi chỉ thấy con đã liên kết. Sai quyền → trang 403.

## Tài khoản

- Đăng ký: bắt buộc Họ tên, Tên đăng nhập (duy nhất), Mật khẩu (≥ 8 ký tự, có chữ và số). Email KHÔNG bắt buộc (29/10/2026; nếu nhập: đúng định dạng, không trùng).
  17/11/2026: TÀI KHOẢN KHÔNG CÒN SĐT (bỏ ô SĐT ở Đăng ký / Thông tin cá nhân, users.phone, validation.validatePhone, auth.maskPhone – DATA_VERSION 52).
  SĐT học sinh / SĐT phụ huynh trong HỒ SƠ HỌC SINH vẫn giữ (validatePhoneFormat).
- Đăng nhập: tên đăng nhập HOẶC EMAIL (17/11/2026 bỏ SĐT; auth.js findUserByLogin; email không phân biệt hoa thường) + mật khẩu; ô "Tên đăng nhập hoặc email". (Không còn khóa tài khoản – bỏ Admin 17/11/2026.)
- KHÔNG có Quên mật khẩu và Đổi mật khẩu (bỏ 30/09/2026, không làm nữa; không còn actor Dịch vụ SMS, không cảnh báo khi bỏ trống SĐT).
- Có xem/cập nhật thông tin cá nhân, đăng xuất.

## Liên kết

- Gia sư tạo hồ sơ học sinh (thuộc riêng gia sư đó). Hồ sơ vào lớp NGAY, vẫn điểm danh và tính học phí được dù chưa có/chưa liên kết tài khoản.
- LIÊN KẾT BẰNG LINK. KHÔNG có cách mời bằng tên đăng nhập/SĐT, KHÔNG có mục menu "Lời mời liên kết", KHÔNG có icon thư trên header.
- Chỉ còn 2 loại link, đều nằm ở hồ sơ học sinh: link hồ sơ và link phụ huynh. ĐÃ BỎ "Link tham gia lớp" (link loại 'class', 01/10/2026):
  mã link lớp cũ hoặc không tồn tại -> "Link không hợp lệ hoặc đã hết hiệu lực."
- Học sinh vào lớp: gia sư thêm hồ sơ vào lớp (khi tạo lớp hoặc ở Chi tiết lớp), rồi chia sẻ link hồ sơ (UC 5.4).
  Tài khoản đã gắn hồ sơ thì thấy mọi lớp đang học của hồ sơ đó, kể cả lớp được thêm sau.
  Học sinh KHÔNG tự vào lớp được; hệ thống KHÔNG tự tạo hồ sơ từ tài khoản.
  + Link hồ sơ: mỗi hồ sơ chưa liên kết tài khoản có 1 link riêng, để gắn tài khoản vào đúng hồ sơ cũ. Tài khoản xem được mọi lớp đang học của hồ sơ.
  + Link phụ huynh: mỗi hồ sơ có 1 link cho phụ huynh. Một phụ huynh liên kết được nhiều con; một hồ sơ có nhiều phụ huynh.
  + Mỗi hồ sơ chỉ có 1 link hồ sơ và 1 link phụ huynh, dùng nhiều lần, không hết hạn, KHÔNG có chức năng tạo lại link.
  + Người mở link phải đăng nhập (hoặc đăng ký rồi đăng nhập) và bấm Xác nhận.
- Học sinh đã liên kết (hồ sơ có userId) → xem được dữ liệu các lớp đang học của hồ sơ đó. Phụ huynh đã liên kết → xem được dữ liệu của con.
- "Con của tôi": các hồ sơ gắn cùng 1 tài khoản học sinh gộp thành 1 con; hồ sơ chưa có tài khoản thì mỗi hồ sơ là 1 con.
- Học sinh nhỏ có thể không cần tài khoản; phụ huynh theo dõi thay.
- 20/11/2026: HỒ SƠ HỌC SINH CÓ NHIỀU PHỤ HUYNH (thông tin liên hệ): studentProfiles.parents = [{ id, name, phone }] thay parentName / parentPhone
  (DATA_VERSION 55; mẫu: p2 Khang có 2 phụ huynh). Form hồ sơ (hoc-sinh/TruongHoSoHocSinh.jsx ParentRows): mỗi dòng Tên + SĐT, "Thêm phụ huynh"
  (tối đa 5), nút thùng rác xóa dòng, dòng trống tự bỏ; SĐT kiểm tra validatePhoneFormat từng dòng. Chi tiết học sinh: ô "Phụ huynh" liệt kê
  "Tên · SĐT"; tìm hồ sơ theo SĐT mọi phụ huynh (DanhSachHocSinh, FormLopHoc). profileParents(profile) đọc được cả dữ liệu cũ.
  KHÁC tài khoản phụ huynh đã liên kết (parentLinks). ERD: bảng PhuHuynh (ID, Ho_So_ID FK, Ho_Ten, So_Dien_Thoai), HoSoHocSinh bỏ
  Ten_Phu_Huynh / Sdt_Phu_Huynh (thay quyết định 19/11 "mỗi hồ sơ 1 phụ huynh").

## Lớp học và lịch

- Gia sư tạo, xem, sửa, kết thúc lớp, MỞ LẠI lớp đã kết thúc; thêm và gỡ học sinh (gỡ = không xóa cứng).
- KHÔNG có Xóa lớp (bỏ 13/10/2026 – lớp không dạy nữa thì Kết thúc lớp; đã gỡ nút, deleteClass, countUnpaidStudents, provisionalFees).
  KHÔNG có Xóa hồ sơ học sinh (5.5 – bỏ 25/10/2026: gỡ nút "Xóa hồ sơ", hàm classes.deleteStudentProfile); học sinh không học nữa thì
  "Xóa khỏi lớp" (chỉ đổi trạng thái, giữ dữ liệu). Gỡ / Kết thúc chỉ đổi trạng thái.
- Form lớp: tên, hình thức học phí, mức phí, quy tắc tính phí, ngày bắt đầu, ngày kết thúc dự kiến, LỊCH CỐ ĐỊNH (chọn thứ + giờ cụ thể).
  KHÔNG có loại lớp 1-1/ghép: lớp thêm bao nhiêu học sinh cũng được.
  CHỈ "Tên lớp" bắt buộc (30/09/2026). Mặc định: ngày bắt đầu hôm nay, hình thức Theo buổi. 24/10/2026: BỎ ô Môn học (classes không còn subject).
  Mức phí trống -> feeAmount null = "Chưa thiết lập học phí", không phát sinh học phí (fee.js). Lịch cố định được 0 dòng ->
  không sinh buổi, "Chưa có lịch cố định"; dòng chưa chọn giờ tự bỏ qua. Quy tắc tính phí khi vắng chỉ với Theo buổi, mỗi loại vắng
  có N riêng, đếm riêng. Lỗi lớp chỉ dùng MSG-LH-01, 02, 06, 09, 10, 30-33 (xem docs/business-rules.md).
  Form TẠO lớp có phần "Học sinh" (không bắt buộc): CHỈ chọn hồ sơ có sẵn (26/10/2026 bỏ tạo hồ sơ mới trong form); chỉ lưu khi bấm "Tạo lớp"
  và lớp hợp lệ, thêm vào lớp giống thêm học sinh ở UC 4.4 (utils/classes.js addMembersToClass). Form SỬA lớp không có phần này.
  Toast "Đã tạo lớp" / "Đã tạo lớp và thêm <n> học sinh" rồi chuyển Chi tiết lớp.
- Link học online (không bắt buộc): gia sư dán link Google Meet/Zoom... khi tạo/sửa lớp, cho học sinh học online. Học sinh/phụ huynh xem link này ở màn hình lớp của mình (GĐ5c).
  Link CHỈ HIỆN dạng chữ + nút "Sao chép link" (components/common/OnlineLinkText.jsx) – KHÔNG bấm mở trang; người dùng tự dán vào trình duyệt.
- Lịch cố định của các lớp ĐANG HOẠT ĐỘNG của cùng 1 gia sư không được trùng giờ → không cho lưu (kiểm tra cả khi mở lại lớp).
- Màn hình LỊCH CHUNG /lich (menu "Lịch" ngay dưới Trang chủ, pages/lich-buoi-hoc/TrangLich.jsx – 01/10/2026): gộp lịch dạy, lịch học,
  lịch của con trên 1 lịch tuần; màu theo vai trò (dạy xanh lá, học xanh dương, mỗi con 1 màu); ô tick bật / tắt từng lịch (chỉ hiện
  vai trò đang có, nhớ trên máy – localStorage 'sogiasu_schedule_filter'); lọc lớp dạy; nút "Thêm buổi học" khi có lớp đang dạy.
  Bấm ca dạy -> Chi tiết buổi (nội dung buổi học, dời, hủy – 14/11/2026 không còn điểm danh ở đây); ca học / ca của con -> chỉ xem. Đã bỏ 3 trang Lịch dạy, Lịch học, Lịch học của con
  (đường dẫn cũ chuyển về /lich). (Không thiết lập lịch cố định ở đây.)
  Máy tính dạng lưới tuần giống Google Calendar (điện thoại: danh sách). 15/10/2026: thêm XEM THEO THÁNG – nút "Tuần" / "Tháng"
  (pages/lich-buoi-hoc/LichThang.jsx, BR-LD-15): lưới tháng, mỗi ngày tối đa 3 ca + "+n ca nữa", bấm số ngày -> về lịch tuần đó. Ca dạy ghi "Buổi số mấy" (không đánh số buổi hủy).
  Tab Buổi học của lớp và quá trình học sắp xếp thời gian giảm dần.
- Học sinh/Phụ huynh chỉ xem lịch trong phạm vi của mình (có buổi dời/hủy/thêm) – trong trang Lịch chung.
- Cách lưu buổi học: buổi theo lịch cố định được TỰ SUY RA (buổi "ảo", id 'v~<lớp>~<ngày>~<giờ>'); chỉ lưu vào bảng sessions khi có thay đổi
  (dời, hủy, điểm danh, nội dung, tài liệu, nhận xét). Buổi gia sư tự thêm ("Thêm buổi học", nhãn "Buổi thêm" – trước 13/10/2026 gọi là buổi học bù) luôn lưu (type 'makeup'). Xem utils/sessions.js.
- Hủy: chỉ buổi chưa hủy, chưa điểm danh, lớp đang dạy. Dời: buổi chưa điểm danh, lớp đang dạy – buổi ĐÃ HỦY vẫn dời được
  (11/10/2026: dời sang ngày giờ khác thì buổi được học lại, hết trạng thái Đã hủy; sessions.js canMove, rescheduleSession). Dời / thêm buổi không được trùng giờ với buổi khác của gia sư.
  Buổi đã hủy vẫn hiện trên lịch với nhãn "Đã hủy". KHÔNG có Xóa buổi học (bỏ 26/10/2026 – trước đó xóa được buổi tự thêm chưa điểm danh).
  Sửa lịch cố định: lịch mới áp dụng TỪ NGÀY LƯU (buổi trước đó giữ theo lịch cũ – sessions.keepPastSessions + classes.scheduleFrom).
  Mở lại lớp: buổi theo lịch sinh lại từ ngày mở lại. Lớp đã kết thúc không hiện buổi nào sau ngày kết thúc (05/10/2026).
  Dời / thêm buổi không được vào ngày trước hôm nay (chốt 29/09/2026 – code chưa làm, xem docs/dac-ta/danh-sach-lech.md).

## Buổi học, điểm danh, nhận xét

- 14/11/2026: Chi tiết buổi (gia sư) KHÔNG còn tab, CHỈ khung Nội dung buổi học + nút Dời / Hủy / Xóa buổi; điểm danh ở tab Điểm danh của Chi tiết lớp
  (Trang chủ "buổi chưa điểm danh" mở /day-hoc/lop/:id?tab=diem-danh&ngay=). HS/PH: "Điểm danh: <trạng thái>" ở đầu trang + Nội dung buổi học.
- (Cũ) Chi tiết buổi có 2 tab: Điểm danh / Nội dung buổi học (27/10/2026: BỎ tab Nhận xét, xóa NhanXetBuoi.jsx – gia sư nhận xét buổi CHỈ ở Nhật ký học tập;
  trang buổi học của HS/PH bỏ khung "Nhận xét của gia sư").
- (Đã bỏ 27/10/2026) Tab Nhận xét (22/10/2026, pages/lich-buoi-hoc/NhanXetBuoi.jsx): giống Nội dung buổi học và Nhật ký học tập – mặc định chế độ xem,
  mỗi học sinh có Ý thức / Nhận xét (cùng dữ liệu Nhật ký, lưu bằng saveSessionLog; BỎ Ghi chú 22/10/2026); "Sửa nhận xét" -> ô nhập từng học sinh,
  "Lưu" (không thay đổi thì thoát chế độ sửa); "Tải nhận xét" tải ngay ảnh PNG các nhận xét đã lưu (thay tệp .txt).
- Nội dung buổi học (15/10/2026, pages/lich-buoi-hoc/NoiDungBuoiHoc.jsx, BR-BH-03, 04, 05, 08, 09): 1 khung gồm nội dung đã dạy + tài liệu + bài tập.
  Mặc định CHẾ ĐỘ XEM (UC7.2); bấm "Sửa nội dung buổi học" -> CHẾ ĐỘ SỬA CẢ 3 PHẦN (UC7.3, 21/10/2026 – bỏ Thư viện): gõ nội dung đã dạy;
  tài liệu: "Chọn từ Tài liệu" (hộp lich-buoi-hoc/HopChonTaiLieu.jsx – tick nhiều tài liệu đã tải lên ở menu Tài liệu, 24/10/2026), "Xóa" (chỉ bỏ khỏi buổi);
  bài tập (24/10/2026): "Giao bài" (hộp lich-buoi-hoc/HopChonBaiTap.jsx – bài trong menu Bài tập) -> bấm "Chọn" mở NGAY hộp "Giao bài tập"
  (pages/bai-tap/HopGiaoBaiTap.jsx: hạn nộp ngày giờ, người nhận, (trắc nghiệm) số lần làm, thời gian) -> "Xác nhận giao" lưu ngay bài ĐÃ GIAO gắn buổi này;
  "Sửa" (form sửa bài đã giao), "Xóa". Nội dung / tài liệu / xóa CHƯA lưu (nhãn "Chưa lưu"); bấm "Lưu" mới ghi hết rồi về chế độ xem;
  còn thay đổi chưa lưu thì CHỈ "Sửa" bài tập bị khóa (14/11/2026: "Giao bài" vẫn bấm được – bài giao lưu ngay, nội dung / tài liệu chờ "Lưu";
  ChiTietBuoiHoc key SessionContent theo id đường dẫn để không mất thay đổi khi buổi ảo được lưu thật). Không còn bài "Chưa giao" ở buổi học.
  TaiLieuBuoiHoc.jsx chỉ còn để học sinh / phụ huynh xem + tải tài liệu.
- Điểm danh 2 TRẠNG THÁI (29/10/2026): Có mặt ('present') / Vắng ('absent') – bỏ Vắng có phép / Vắng không phép. Gia sư sửa được; HS/PH chỉ xem.
  Quy tắc tính phí khi vắng (lớp theo buổi) chỉ còn 1: feeRules = { absent: { mode: 'none' | 'always' | 'over', limit } } (mặc định Không tính;
  dữ liệu mẫu lấy quy tắc "không phép" cũ). Báo cáo Chuyên cần: 4 thẻ Số buổi đã điểm danh / Tỷ lệ có mặt / Có mặt / Vắng.
  KHÓA THÁNG ĐÃ CHỐT HỌC PHÍ (15/10/2026, BR-DD-06, fee.js isFeeClosed): học sinh đã chốt học phí tháng của buổi (chốt theo học sinh × lớp × tháng)
  thì không điểm danh / sửa điểm danh em đó (Chi tiết buổi: chỉ hiện trạng thái + "Đã chốt học phí"; bảng điểm danh lớp: ô nền xám, không bấm được);
  muốn sửa phải bấm "Sửa học phí" kỳ đó trước (kỳ đang sửa thì mở khóa).
  Bảng điểm danh của lớp (10/10/2026, BR-DD-05): tab "Điểm danh" ở Chi tiết lớp (pages/lop-hoc/TabDiemDanhLop.jsx) – học sinh × buổi theo tháng;
  bấm Ô của 1 học sinh -> hiện 3 trạng thái của riêng em đó, chọn xong ô có viền vàng (chưa lưu), bấm "Lưu điểm danh" / "Cập nhật điểm danh" mới lưu, có "Hủy thay đổi" (sessions.js setStudentAttendance);
  buổi đang sửa phải đủ mọi học sinh mới lưu ("Vui lòng điểm danh đủ tất cả học sinh."); dòng "Tất cả có mặt" cho buổi chưa điểm danh ai. (14/11/2026: Chi tiết buổi KHÔNG điểm danh nữa – chỉ ở bảng này.)
  Chỉ điểm danh / nhận xét khi đã tới ngày học (nội dung buổi học và tài liệu ghi trước được – 10/10/2026); phải điểm danh đủ mọi học sinh mới lưu.
- Tài liệu (menu Tài liệu): 24/11/2026 CHỈ PDF, DOCX, JPG, PNG, tối đa 20 MB/tệp – sai thì "Tệp phải có định dạng PDF, DOCX, JPG, PNG và không quá 20MB"
  (files.js checkDocumentFile; trước: mọi định dạng); bản demo lưu dataUrl trong trình duyệt nên tối đa 1 MB.
  24/10/2026: MENU "TÀI LIỆU" (/day-hoc/tai-lieu, nhóm Dạy học, pages/tai-lieu/TaiLieu.jsx): gia sư tải lên, tìm, tải xuống, xóa (hỏi xác nhận,
  ghi số buổi đang dùng; xóa thì bỏ khỏi mọi buổi). Buổi học KHÔNG tải tệp từ máy nữa, chỉ CHỌN từ Tài liệu. Bảng documents
  {id, tutorId, name, size, mimeType, dataUrl, uploadedAt}; sessionDocuments chỉ còn {id, sessionId, documentId, addedAt} (DATA_VERSION 32).
  sessions.js getDocuments ghép thông tin tệp từ documents. /day-hoc/kho-tai-lieu/* chuyển về /day-hoc/tai-lieu.
- HS/PH chỉ thấy điểm danh và nhận xét của CHÍNH học sinh đó.
- 25/10/2026: học sinh VẮNG buổi nào (có phép / không phép) thì KHÔNG nhận xét buổi đó (ý thức + nhận xét): tab Nhận xét của buổi và Nhật ký học tập
  chỉ hiện "Vắng ... – không nhận xét"; sessions.js isAbsent, saveSessionLog báo lỗi; getComment trả null khi vắng (nhận xét cũ bị ẩn ở mọi màn hình,
  sửa điểm danh thành Có mặt thì hiện lại). Buổi chưa điểm danh vẫn nhận xét được.
- Nhận xét theo buổi và nhận xét tháng; tải về máy dạng ảnh PNG.

## Nhận xét (UC13 Đánh giá nhận xét học sinh, GĐ5g)

- 20/11/2026 – NHẬN XÉT GIAI ĐOẠN THAY TỔNG KẾT THÁNG (người dùng chốt; các dòng "Tổng kết tháng" / monthComments bên dưới chỉ còn là lịch sử):
  bảng periodComments { id, tutorId, classId, studentId, fromDate, toDate, content, createdAt, updatedAt } (DATA_VERSION 56; tổng kết tháng mẫu
  chuyển thành giai đoạn trọn tháng khi nạp – comments.js withPeriodComments, gọi trong storage.js getInitialData). Khung "Nhận xét giai đoạn"
  (nhan-xet/NhanXetGiaiDoan.jsx) dưới bảng nhận xét buổi của trang Nhận xét: liệt kê mọi giai đoạn của học sinh ở lớp đó (mới nhất trước),
  "+ Thêm nhận xét giai đoạn" / "Sửa" mở form ngay trong khung (Từ ngày – gợi ý ngay sau giai đoạn gần nhất / ngày vào lớp, Đến ngày – gợi ý hôm nay,
  Nhận xét ≤ 2000 ký tự) -> "Lưu" / "Hủy" (thêm / sửa riêng, không đi chung nút "Lưu" của nhận xét buổi). Kiểm tra: đủ 2 ngày, đến ≥ từ, đến ≤ hôm nay,
  KHÔNG TRÙNG NGÀY với giai đoạn khác, nội dung không trống. Không xóa. Lớp đã kết thúc chỉ xem. Có trong ảnh "Tải nhận xét" (nút ẩn).
  HS/PH (hoc-tap/NhatKyXem.jsx): dưới bảng tháng đang xem hiện các giai đoạn có ngày trong tháng đó (comments.js getPeriodCommentsInMonth).
  ERD: tách NhanXetBuoi (ID, Thanh_Vien_ID, Buoi_Hoc_ID, Y_Thuc, Noi_Dung, Ngay_Nhan_Xet) và NhanXetGiaiDoan (ID, Thanh_Vien_ID, Tu_Ngay, Den_Ngay,
  Noi_Dung, Ngay_Nhan_Xet) – ERD 20 bảng, 28 quan hệ.

- 20/11/2026: NÚT "TẢI NHẬN XÉT" MỞ HỘP CHỌN TỪ NGÀY – ĐẾN NGÀY (nhan-xet/HopTaiNhanXet.jsx; mặc định trọn tháng đang xem; đến ≥ từ) -> tải 1 ảnh PNG
  vẽ riêng ở khung ẩn: tiêu đề học sinh – lớp | khoảng ngày, dòng Chuyên cần, bảng các buổi trong khoảng (chỉ xem, nội dung đầy đủ), các nhận xét
  giai đoạn có ngày trong khoảng (comments.js studentJournalRange, getPeriodCommentsInRange). Tên tệp Nhan-xet-<ten>-<tu>-den-<den>.png.
  Bảng trên trang KHÔNG còn được chụp trực tiếp (bỏ tableRef / exporting).
- 20/11/2026: đã thử cho bảng Nhận xét chỉ hiện buổi đã tới ngày rồi BỎ theo yêu cầu – bảng hiện mọi buổi trong tháng như cũ.
  Khung Nhận xét giai đoạn của gia sư CHỈ HIỆN GIAI ĐOẠN CÓ NGÀY TRONG THÁNG ĐANG XEM (getPeriodCommentsInMonth; trống: "Tháng này chưa có nhận xét giai đoạn.")
  – trước liệt kê mọi giai đoạn nên xem tháng 11 lại thấy giai đoạn tháng 10.
- 20/11/2026: nút mở ô nhập nhận xét LUÔN ghi "VIẾT NHẬN XÉT" (bỏ "Thêm nhận xét" / "Sửa nhận xét"); hộp Tải nhận xét bỏ dòng mô tả.
- 17/11/2026: nút "+ Thêm nhận xét" / "Sửa nhận xét" mở ô nhập trong bảng, Ý thức bấm nút, ô đổi tô vàng, khung "Lưu" dính dưới màn hình – xem Tiến độ.
- Trang /day-hoc/nhan-xet chỉ có "Nhật ký học tập" (pages/nhan-xet/NhatKyHocTap.jsx):
  cột trái học sinh theo lớp (tìm, lọc lớp); bảng 1 học sinh × 1 lớp × 1 tháng, mỗi buổi 1 dòng:
  STT (buổi, giờ, học phí/buổi) | Ngày | Nội dung (đã dạy + BTVN) | BTVN (Đã làm / Chưa làm) | Điểm (TB bài đã chấm) | Ý thức | Nhận xét.
  Ý thức (Tốt/Khá/Trung bình/Chưa tốt) lưu ở sessionComments (attitude; cột note cũ không dùng nữa). Nút "Sửa nhật ký"
  -> sửa ngay trong bảng (buổi đã tới ngày, lớp đang dạy) -> "Lưu"; còn thay đổi chưa lưu thì không chuyển học sinh / tháng.
  Nút "Tải nhận xét" (ảnh PNG, html-to-image). Tính toán ở utils/comments.js (studentJournal, homeworkPercent).
- NHẬN XÉT THÁNG (24/10/2026 – THAY NHẬN XÉT GIAI ĐOẠN, đã xóa bảng periodComments, form / chi tiết / phiếu in, nút "Thêm nhận xét giai đoạn"
  ở trang Nhận xét, Chi tiết học sinh, tab Học sinh của lớp; /day-hoc/nhan-xet/* chuyển về /day-hoc/nhan-xet):
  ô "Tổng kết tháng mm/yyyy" (25/10/2026: đổi chữ từ "Nhận xét tháng") ngay dưới bảng nhật ký – gia sư nhận xét chung cả tháng của 1 học sinh ở 1 lớp. Sửa cùng lúc khi bấm "Sửa nhật ký"
  (lớp đang dạy), lưu chung nút "Lưu"; có trong ảnh "Tải nhận xét". Bảng monthComments {id, tutorId, classId, studentId, month 'YYYY-MM', content,
  createdAt, updatedAt} (comments.js getMonthComment, saveMonthComment, getMonthComments; tối đa 2000 ký tự).
- Cập nhật: sửa được nhận xét buổi và nhận xét tháng, lưu updatedAt, hiện "Đã sửa lúc <giờ>". KHÔNG có chức năng xóa nhận xét
  (nhận xét đã lưu không được để trống).
- Học sinh, phụ huynh xem BẢNG NHẬT KÝ HỌC TẬP chỉ xem (27/10/2026, pages/hoc-tap/NhatKyXem.jsx) ở tab Tổng quan của trang Học tập: theo tháng,
  Buổi | Ngày (bấm mở buổi học – nội dung, tài liệu) | Nội dung + BTVN | BTVN % | Điểm danh | Ý thức | Nhận xét + ô Tổng kết tháng của tháng đó
  (thay danh sách "Các buổi học" và khung Tổng kết tháng cũ – xóa XemNhanXetThang.jsx; LichSuHocLop.jsx chỉ còn StudentAttendanceBadge).
  Phụ huynh có bộ chọn con; học sinh chỉ thấy của mình.

## Bài tập (UC9 Quản lý bài tập, UC10 Làm bài tập)

- 24/10/2026 – MENU "BÀI TẬP" LÀ KHO BÀI TẬP của gia sư (/day-hoc/bai-tap, pages/bai-tap/BaiTapGiaSu.jsx), 2 tab:
  + "Bài tập" (mặc định, DanhSachBaiTap.jsx): bài gia sư tạo ra, CHƯA GẮN LỚP NÀO (assignments.classId = null, sessionId = null, status 'draft');
    tìm theo tiêu đề, lọc loại bài, mỗi dòng ghi "Đã giao n lần". Nút "Tạo bài tập" (/day-hoc/bai-tap/moi). Chi tiết bài trong kho: nội dung, Sửa, Xóa,
    danh sách các buổi đã giao bài này (xóa bài trong kho KHÔNG xóa bài đã giao).
  + "Bài làm của học sinh" (?tab=bai-lam, DanhSachBaiLam.jsx): mỗi dòng 1 học sinh × 1 bài đã giao (mọi lớp); lọc lớp, trạng thái (mặc định Chờ chấm);
    nút "Chấm bài" / "Xem / sửa" (Tự luận), "Xem bài làm" (Trắc nghiệm) mở GradeModal.
- GIAO BÀI Ở NỘI DUNG BUỔI HỌC (30/10/2026: hoặc nút "Giao bài" ở chi tiết bài trong kho – chọn lớp + buổi): "Giao bài" -> hộp "Giao bài tập" -> tạo 1 bản ĐÃ GIAO (assignments.js createAssignedCopy): BẮT BUỘC thuộc 1 lớp
  + 1 buổi học, status 'assigned', sourceId = bài trong kho. 1 bài trong kho giao được cho nhiều buổi / nhiều lớp, mỗi lần giao là 1 bản riêng
  (hạn nộp, người nhận, bài nộp, điểm riêng). Không còn bài nháp của lớp, không còn nút "Giao bài" ở Chi tiết bài tập.
- Bài đã giao: Chi tiết bài tập có theo dõi nộp bài, chấm; quay lại / xóa xong về tab Nội dung của buổi học. Sửa bài đã giao: đổi được Buổi học
  (bắt buộc, trong lớp đó), Hạn nộp, số lần làm, thời gian, Giao cho; Lớp không đổi được. CHỈ BÀI TỰ LUẬN được gia sư chấm (0–10) và nhận xét (BR-BT-12).
- 2 loại (bỏ "Nộp bằng file", gộp vào Tự luận; Tổng hợp và Flashcard BỎ 15/10/2026 – BR-BT-36, 37; DATA_VERSION 24), mỗi loại có giao diện tạo và làm riêng:
  + Trắc nghiệm: nhiều câu (tối đa 100), mỗi câu 2-8 đáp án (A–H), đúng 1 đáp án đúng. Hệ thống tự chấm: số câu đúng / tổng câu × 10
    (làm tròn 1 chữ số thập phân). Gia sư KHÔNG sửa điểm, KHÔNG nhận xét: Chi tiết bài tập có nút "Xem bài làm" mở hộp chỉ xem (GradeModal, MSG-BT-106).
  + Tự luận ("Gia sư chấm"): gia sư nhập đề bài và/hoặc tải file đề (ít nhất 1 trong 2). Học sinh gõ trả lời và/hoặc
    tải file bài làm (ít nhất 1 trong 2; PDF, DOCX, XLSX, PPTX, JPG, PNG, tối đa 20 MB; bản demo 1 MB). Chấm 0-10 + nhận xét.
    17/11/2026: TỰ LUẬN NHIỀU CÂU – content = { questions: [{ id, text, ai? }] } (tối đa 100 câu, câu trống tự bỏ); học sinh trả lời
    TỪNG CÂU (submissions.answers = { questionId: chữ }), file bài làm chung cả bài; gia sư chấm 1 ĐIỂM CHUNG 0–10 + nhận xét như cũ;
    "Tạo bằng AI" đề xuất nhiều câu (tick chọn, thêm thành câu mới). Dữ liệu cũ { prompt } / answers chuỗi vẫn đọc được
    (assignments.js essayQuestions, essaySlots, essayAnswers) – không đổi DATA_VERSION.
    17/11/2026 (sau đó): BỎ FILE ĐỀ và BỎ FILE BÀI LÀM của bài tự luận. Gia sư chỉ nhập câu hỏi, bắt buộc ≥ 1 câu ("Vui lòng nhập ít nhất 1 câu hỏi");
    lưu lại bài thì attachments = []. Học sinh chỉ gõ câu trả lời, ≥ 1 câu ("Vui lòng trả lời ít nhất 1 câu."). File đề / file bài làm
    của dữ liệu mẫu cũ vẫn hiện để tải (chỉ xem). Các dòng nhắc "file đề", "file bài làm" ở mục Bài tập / AI bên dưới chỉ còn là lịch sử.
- 20/11/2026 – ĐIỂM THEO TỪNG CÂU + TỰ LUẬN MÁY CHẤM (assignments.js, SoanNoiDungBaiTap.jsx, FormBaiTap.jsx, HopChamBai.jsx, XemBaiLam.jsx, LamBaiTap.jsx):
  + Mỗi câu (trắc nghiệm và tự luận) có ô Điểm; TỔNG CÁC CÂU PHẢI = 10. Gia sư chưa sửa ô điểm nào thì hệ thống tự CHIA ĐỀU 10 điểm khi thêm / xóa câu
    (3 câu = 3,33 / 3,33 / 3,34 – câu cuối nhận phần dư); sửa 1 ô thì form.customPoints = true, giữ điểm gia sư nhập; nút "Chia đều 10 điểm";
    lỗi "Tổng điểm các câu phải bằng 10 (hiện là …)". Câu lưu points (số, tối đa 2 chữ số thập phân); bài cũ chưa có points -> chia đều (questionPoints).
  + ĐIỂM BÀI = CỘNG ĐIỂM CÁC CÂU: trắc nghiệm cộng điểm câu chọn đúng (quizScore, trước là số câu đúng / tổng × 10).
  + Trắc nghiệm luôn máy chấm. Tự luận có ô tick "MÁY CHẤM" (content.autoGrade) theo từng bài: bật thì mỗi câu BẮT BUỘC nhập Đáp án
    ("Vui lòng nhập đáp án (bài bật Máy chấm)"); học sinh nộp xong máy chấm ngay: câu trả lời GIỐNG đáp án – bỏ qua chữ hoa / thường, khoảng trắng
    thừa, dấu câu ở cuối (normalizeAnswer, isAnswerMatch; KHÔNG bỏ dấu tiếng Việt) – thì đủ điểm câu, khác thì 0; submissions.questionScores,
    autoGraded = true. Bài máy chấm: học sinh KHÔNG sửa bài nộp; đáp án của gia sư chỉ hiện cho HS/PH khi HẾT HẠN NỘP (canSeeEssayKey) – 2 điểm này
    Claude tự chọn, chưa hỏi người dùng. Không tick: gia sư tự chấm.
  + Hộp Chấm bài tự luận: chấm TỪNG CÂU (0 đến điểm câu, tối đa 2 chữ số thập phân) + nhận xét chung, tổng tự cộng; bài máy chấm điền sẵn kết quả máy,
    gia sư sửa được (lưu thì autoGraded = false). Bài nộp cũ chỉ có 1 điểm chung: hiện "Điểm cũ", lưu lại thì chấm theo từng câu.
  + Sửa đề sau khi có bài nộp: trắc nghiệm / tự luận máy chấm (chưa bị gia sư sửa) chấm lại; tự luận đã chấm tay giữ điểm từng câu, cộng lại.
  Không đổi DATA_VERSION (trường mới không bắt buộc, dữ liệu cũ vẫn đọc được). Đã bỏ assignments.validateScore (không dùng nữa).
- KHÔNG có Sao chép bài tập (bỏ 13/10/2026 – BR-BT-38, nút "Sao chép", ?saoChep, formFromCopy).
- TẠO BÀI TẬP CHỈ LÀ SOẠN NỘI DUNG: form tạo (/day-hoc/bai-tap/moi) chỉ có tiêu đề, loại bài, mô tả, nội dung, "Tạo bằng AI"; không có lớp / buổi /
  hạn nộp / giao cho / số lần làm / thời gian; nút "Lưu" -> bài trong kho. Form /day-hoc/bai-tap/:id/sua sửa bài trong kho (giống tạo) hoặc bài đã giao.
- Giao cho CẢ LỚP (các học sinh đang trong lớp LÚC GIAO) – 25/10/2026 bỏ chọn từng học sinh. Học sinh chỉ thấy bài đã giao cho mình. Quá hạn không nộp được.
- Form Tạo/Sửa bài tập giảm bắt buộc, dùng mặc định: TIÊU ĐỀ BẮT BUỘC (14/10/2026 – không còn tự đặt "Bài tập ngày dd/mm"); hạn nộp mặc định
  7 ngày sau (chỉ báo lỗi khi chọn thời điểm đã qua); câu hỏi / đáp án / thẻ trống tự bỏ qua khi lưu; giao cho mặc định Cả lớp.
  GIỚI HẠN (13/10/2026, BR-BT-43): tối đa 100 câu hỏi / 100 thẻ mỗi bài, đề tự luận ≤ 10000 ký tự; KHÔNG bắt buộc ≥ 1 câu / thẻ khi tạo, lưu thư viện, lưu nháp
  (chỉ chặn khi GIAO: hộp Giao bài tập khóa nút, form Sửa báo lỗi – assignments.js validateAssignmentForm requireContent, isEmptyContent).
  Kiểm tra form (14/10/2026, theo đặc tả 9.1 7a–7i): "Vui lòng nhập tiêu đề"; "Tiêu đề tối đa 150 ký tự"; "Không được vượt quá 100 câu" (thẻ: "... 100 thẻ");
  "Vui lòng chọn đáp án"; "Mỗi câu có từ 2 đến 8 đáp án" (câu có nội dung); "Vui lòng nhập đề bài hoặc tải đề"; "Không được vượt quá 10000 ký tự";
  file đề > 20 MB "Vượt quá 20MB"; ngoài ra hạn nộp đã qua, giao bài mà chưa có câu hỏi, chọn học sinh mà chưa tick (MSG-BT trong docs/business-rules.md).
  Nút lưu của form tạo bài là "Lưu".
- Trạng thái của từng học sinh: Chưa nộp / Đã nộp (chờ chấm) / Đã chấm / Quá hạn.
  Trắc nghiệm được hệ thống tự chấm ngay khi nộp nên chuyển thẳng sang Đã chấm. Học sinh / phụ huynh chỉ thấy "Nhận xét của gia sư" ở bài Tự luận.
- TRẮC NGHIỆM LÀM NHIỀU LẦN (13/10/2026, BR-BT-42): khi GIAO bài trắc nghiệm (hộp Giao bài tập) gia sư đặt Số lần làm bài (1-10, mặc định 1 –
  assignments.maxAttempts) và Thời gian làm bài (phút); sửa 2 ô này ở form Sửa bài của lớp; form TẠO bài không có 2 ô này. Học sinh còn lượt + chưa hết hạn
  thì có nút "Làm lại (còn n lần)"; lưu kết quả LẦN MỚI NHẤT (submissions.attempts, assignments.js retakeSubmission); chỉ XEM ĐÁP ÁN khi đã làm hết số lần
  hoặc hết hạn nộp (canSeeAnswers). Mẫu: bài as1 cho làm 3 lần (DATA_VERSION 22).
- Sửa bài đã nộp: Trắc nghiệm không sửa bài đã nộp (chỉ làm lại nếu còn lượt). Tự luận được sửa khi CHƯA ĐẾN HẠN NỘP
  VÀ GIA SƯ CHƯA CHẤM (ghi đè bài cũ, hiện "Đã sửa lúc ...").
- Bài đã có bài nộp (13/10/2026, BR-BT-07): VẪN XÓA ĐƯỢC (15/10/2026, BR-BT-08 – hộp xác nhận ghi số bài nộp, xóa luôn bài làm, điểm; assignments.js deleteAssignment); VẪN SỬA ĐƯỢC nội dung đề, tiêu đề, mô tả, hạn nộp (gia hạn = Sửa -> đổi Hạn nộp), buổi học;
  chỉ khóa Lớp, Loại bài, Giao cho (KHÔNG hiện dòng cảnh báo trong form – bỏ theo yêu cầu). Gia hạn nộp bài thuộc UC 9.4 (alt flow 3b). Sửa đề xong: học sinh thấy đề MỚI;
  bài ĐÃ NỘP giữ nguyên câu trả lời, còn ĐIỂM tự chấm được CHẤM LẠI theo đề mới (BR-BT-41, assignments.js contentChanged + regradeSubmissions):
  trắc nghiệm tính lại theo đáp án đúng mới (câu mới = chưa làm, câu xóa = bỏ),
  tự luận giữ điểm gia sư chấm. KHÔNG lưu bản đề cũ (đã thử snapshot rồi bỏ trong ngày 13/10). Toast "Đã lưu thay đổi, đã chấm lại bài đã nộp". Chưa ai nộp thì sửa và xóa thoải mái.
- File của đề: CHỈ bài Tự luận có ô "File đề" trong form (13/10/2026: bỏ ô "File đính kèm" của Trắc nghiệm; lưu bài loại khác thì attachments = []).
  Nút tải file của đề chỉ hiện khi bài có file. File đề tối đa 20 MB/tệp (bản demo 1 MB).
- Trắc nghiệm có thể đặt Thời gian làm bài (phút) LÚC GIAO bài; 1-180 phút; học sinh bấm "Bắt đầu làm bài" mới tính giờ (sát hạn nộp thì hiện cảnh báo, không cần xác nhận),
  HẾT GIỜ thì tự nộp; TỚI HẠN NỘP mà chưa nộp thì KHÔNG tự nộp, bỏ lượt đang làm,
  tính là không làm – Quá hạn (26/10/2026, assignments.js attemptEndsByTimeLimit; đang làm lại thì giữ kết quả lần trước). Code: assignments.timeLimit (phút | null), bảng quizAttempts
  {assignmentId, studentId, startedAt, startedMs, answers} lưu giờ bắt đầu + đáp án đang chọn (DATA_VERSION 13).
- Nộp xong học sinh thấy điểm; trắc nghiệm thấy đáp án đúng và đáp án đã chọn.
- KHÔNG có nhắc nộp (thủ công hay tự động) và KHÔNG gửi thông báo khi giao bài (bỏ Zalo 21/10/2026).
- Phụ huynh chỉ xem (bộ chọn con); bài con ĐÃ NỘP có nút "Xem bài làm" mở hộp xem bài làm của con (14/10/2026, BR-BT-44 – cùng điều kiện xem đáp án như học sinh). Lớp đã kết thúc: không giao bài mới, bài đã giao chỉ xem (gia sư vẫn chấm được bài đã nộp).

## AI đề xuất bài tập (UC9 – 9.2, GĐ5e)

- AI là một phần của hệ thống (hệ thống tự huấn luyện), KHÔNG phải actor bên ngoài. Front-end chỉ MÔ PHỎNG, không gọi API thật.
- AI nằm NGAY TRONG form Tạo/Sửa bài tập (nút "✨ Tạo bằng AI" ở phần nội dung), không có màn hình riêng.
  Nút hiện với loại Trắc nghiệm, Tự luận (bài đã có bài nộp vẫn dùng được vì nội dung không còn bị khóa).
- Luồng (rút gọn 13/10/2026 – hộp thoại 2 màn hình, bớt thao tác): MÀN HÌNH 1 chọn tài liệu (PDF, DOCX, TXT, tối đa 20 MB) + mức độ
  (Dễ / Trung bình / Khó – CHỌN SẴN theo gợi ý kết quả học tập, không có thì Trung bình) + số câu / số thẻ (1-20) → bấm "Đề xuất": hệ thống tự phân tích
  tài liệu và ra câu trên TOÀN BỘ nội dung (KHÔNG còn nút "Phân tích tài liệu", KHÔNG còn bước chọn phần nội dung) → MÀN HÌNH 2 gia sư chọn câu muốn lấy
  → thêm vào form → chỉnh sửa → lưu. AI KHÔNG tự giao bài. Khung tham khảo kết quả học tập chỉ hiện khi sửa bài đã giao (bài thuộc 1 lớp); bài trong kho không có.
- Chỉ áp dụng cho 2 loại bài (Trắc nghiệm; Tự luận – AI đề xuất đề bài). Không thêm loại bài mới.
  Không phân tích được tài liệu -> "Chưa hỗ trợ tài liệu này."; tài liệu quá dung lượng -> "Tệp vượt quá 20 MB.".
- Mô phỏng: tài liệu tải lên được "phân tích" bằng cách ĐOÁN MÔN TỪ TÊN TỆP (24/10/2026 – lớp không còn Môn học; ai.js analyzeDocument,
  không đoán được thì dùng tài liệu mẫu đầu tiên) rồi lấy tài liệu mẫu của môn đó (src/data/aiSampleDocs.js);
  câu hỏi lấy từ bộ câu hỏi soạn sẵn theo từng phần và mức độ (src/data/aiQuestionBank.js). Tệp tải lên không được lưu.
- Câu / thẻ / đề bài thêm từ AI có nhãn nhỏ "AI" trong form; bài có dùng AI lưu aiGenerated = true + aiSource,
  hiện badge "AI đề xuất" ở danh sách và chi tiết bài tập. Chỉ gia sư thấy; học sinh, phụ huynh không thấy.

## Thư viện (UC18) – ĐÃ BỎ 21/10/2026

- Đã xóa trang Thư viện (pages/library/), utils/library.js, AssignFromLibraryButton.jsx, menu "Thư viện", nút "Chọn từ thư viện" / "Chọn bài tập từ thư viện",
  bảng libraryDocuments, libraryAssignments (DATA_VERSION 26). Tài liệu tải lên trực tiếp ở buổi học / file đề bài tập; bài tập tạo ở lớp / buổi học.

## Học phí (UC11 Quản lý học phí – gia sư, UC17 Theo dõi học phí – học sinh / phụ huynh)

- Hình thức: theo buổi / theo tháng / theo khóa. KHÔNG thanh toán online.
- 29/10/2026 – LUỒNG CHUNG CHO CẢ 3 HÌNH THỨC: Chọn kỳ (từ ngày – đến ngày) -> Tính tiền gốc (CHỈ bước này khác nhau) ->
  Phải thu = tiền gốc + điều chỉnh -> Chốt ("Đã chốt", "Chưa đóng") -> Ghi nhận các khoản thu (Đóng một phần / Đã đóng đủ).
  Mọi kỳ lưu fromDate (+ toDate khi chốt), month = null (DATA_VERSION 44). Khác nhau:
  + Theo buổi: MucPhi = đơn giá 1 buổi; kỳ tự chọn ("Chốt tới ngày"); tiền gốc = số buổi tính tiền × đơn giá; phụ thuộc điểm danh.
  + Theo tháng: MucPhi = phí 1 tháng; kỳ = trọn 1 tháng hoặc nhiều tháng liền ("Chốt tới tháng"); tiền gốc = phí tháng × số tháng;
    không phụ thuộc điểm danh nhưng HIỆN SỐ BUỔI ĐÃ HỌC (bảng Học phí "n học", Chi tiết học phí, hộp chốt, phiếu học phí).
  + Theo khóa: MucPhi = phí cả khóa; 1 kỳ duy nhất "Học phí cả khóa"; tiền gốc = phí khóa; CÓ CHỐT (bỏ "không chốt" của 27/10/2026);
    nằm chung tab "Học phí" như mọi lớp (29/10/2026: BỎ tab "Theo khóa", xóa HocPhiTheoKhoa.jsx, fee.js listCourseFees);
    kỳ xếp vào tháng của ngày cuối kỳ (chưa chốt: tháng này); khi CHỈ xem lớp theo khóa (lọc 1 lớp theo khóa, tab Học phí của lớp đó)
    thì ẨN nút chuyển tháng, hiện mọi kỳ "Học phí cả khóa" của lớp (BangHocPhiThang onlyCourse); hộp "Chốt học phí" cả lớp chốt cả khóa (không có ô chọn kỳ); điểm danh không bị khóa.
  fee.js: calcPeriodFee (mọi hình thức), isMonthly, monthEnd, closeClassPeriods; đã bỏ calcMonthFee, closeClassMonth.
  Các dòng bên dưới nói "tháng" / "đợt" là mô tả cũ, nay hiểu là "kỳ".
  NGÀY BẮT ĐẦU kỳ tự lấy ngay sau lần chốt trước (lần đầu: ngày vào lớp); NGÀY KẾT THÚC gia sư chọn lúc chốt.
  BẢNG HỌC PHÍ (29/10/2026, BangHocPhiThang.jsx): KHÔNG chọn tháng, MỖI HỌC SINH 1 DÒNG (học sinh × lớp): Chưa chốt (từ ngày nào, tạm tính
  bao nhiêu, số buổi / số tháng) · Trạng thái Còn nợ / Chưa chốt / Đã đóng đủ (30/10/2026: bỏ cột Còn nợ và nút "Ghi nhận thanh toán" trên dòng –
  ghi nhận ở Chi tiết học phí, xem nợ ở tab Công nợ);
  lọc lớp + trạng thái (mặc định "Tất cả"; 30/10/2026 bỏ lựa chọn "Cần xử lý"); 3 thẻ số Tạm tính / Còn nợ / Số học sinh còn nợ;
  bấm dòng -> Chi tiết học phí xem từng kỳ. Trang Học phí bỏ ?thang (chỉ còn ?lop=, ?tab=cong-no). Báo cáo thống kê vẫn theo tháng (kỳ xếp vào tháng của ngày cuối kỳ).
- KỲ TÍNH PHÍ (22/10/2026): lớp theo tháng / theo khóa: THÁNG ('YYYY-MM', bản ghi lưu month).
  Lớp THEO BUỔI: theo ĐỢT từ ngày – đến ngày (bản ghi lưu fromDate = ngày bắt đầu đợt, bản chốt thêm toDate, month = null; DATA_VERSION 28):
  - Đợt đầu bắt đầu từ ngày học sinh vào lớp; đợt sau bắt đầu ngay sau ngày cuối đợt trước (không sót, không trùng buổi). Đợt chưa chốt = Tạm tính tới hôm nay.
  - Lúc chốt gia sư chọn "Chốt tới ngày" (≤ hôm nay): hộp chốt cả lớp ở trang Học phí, hoặc ô cạnh nút "Chốt học phí đợt này" ở Chi tiết học phí; số buổi, tiền tính lại ngay.
  - Chi tiết học phí 1 học sinh: bấm "Chốt học phí" là chốt NGAY, không có hộp xác nhận (22/10/2026); hộp chốt cả lớp vẫn giữ (có danh sách + điều chỉnh).
  - Sửa học phí: chỉ ĐỢT CUỐI đổi được ngày cuối đợt (đợt giữa giữ nguyên để các đợt nối liền). Khóa điểm danh theo ngày nằm trong đợt đã chốt (fee.js isFeeClosed(db, classItem, studentId, date)).
  - Trang Học phí / Báo cáo / Trang chủ: mỗi đợt xếp vào tháng của ngày cuối đợt (đợt tạm tính -> tháng này). Mỗi kỳ có key, label, month (fee.js calcFee, listStudentFees).
  - Nút "Tải phiếu học phí" ở Chi tiết học phí (mọi hình thức): bấm là tải ngay ảnh PNG, không xem trước (pages/hoc-phi/PhieuHocPhi.jsx, html-to-image) – từng buổi, ngày, giờ, điểm danh, tính tiền, tổng, mã QR.
- Theo buổi – gia sư TỰ thiết lập cho từng lớp (feeRules):
  - Chỉ tính buổi ĐÃ ĐIỂM DANH trong đợt. Có mặt: luôn tính.
  - Vắng có phép / Vắng không phép: mỗi loại chọn Không tính / Luôn tính / Chỉ tính khi vượt N buổi trong đợt (trước 22/10/2026: trong tháng)
    (N buổi đầu không tính, từ buổi thứ N+1 trở đi mới tính).
  - Buổi bị hủy: không tính. Buổi thêm: tính theo điểm danh như buổi thường.
  - Buổi đã tới ngày mà chưa điểm danh: chưa tính tiền, hiện cảnh báo.
- Theo tháng: mỗi tháng học sinh còn trong lớp tính đủ 1 tháng (kể cả vào / rời lớp giữa tháng); vắng không tự trừ.
  15/10/2026: Chi tiết học phí lớp theo tháng / khóa vẫn liệt kê điểm danh trong tháng, bảng Học phí hiện "<n> học"; học sinh rời lớp trong tháng có
  "Rời lớp dd/mm" – gia sư tự "Thêm điều chỉnh" nếu muốn giảm, hệ thống không tự trừ. 17/11/2026: BỎ khung cảnh báo vàng
  "Học sinh rời lớp ngày …, đã học n buổi trong tháng…" ở Chi tiết học phí (theo yêu cầu).
- Theo khóa: tính 1 lần vào tháng học sinh vào lớp; đóng nhiều đợt được (ghi nhận nhiều khoản thu cho tháng đó).
  27/10/2026: LỚP THEO KHÓA KHÔNG CHỐT, KHÔNG HIỆN THÁNG – nhãn "Học phí cả khóa" (fee.js isCourse: closed luôn true, bỏ qua feeClosings,
  isFeeClosed = false, closeClassMonth bỏ qua; listCourseFees). Trang Học phí có tab "Theo khóa" (?tab=theo-khoa, pages/hoc-phi/HocPhiTheoKhoa.jsx,
  chỉ hiện khi có lớp theo khóa; tab Học phí theo tháng chỉ còn lớp theo buổi / tháng): mỗi học sinh 1 dòng Phải thu · Đã thu · Còn nợ · Trạng thái +
  "Ghi nhận thanh toán"; (tab Học phí của Chi tiết lớp – đã bỏ 14/11/2026). Chi tiết học phí lớp theo khóa: không chọn tháng, không Lưu / Sửa học phí,
  không bảng điểm danh, điều chỉnh sửa lúc nào cũng được (phải thu không nhỏ hơn số đã đóng), lịch sử thanh toán ghi từng lần đóng.
- Gỡ khỏi lớp / kết thúc lớp: không phát sinh học phí từ tháng sau thời điểm đó (classMembers thêm removedAt).
  Mở lại lớp / thêm lại học sinh thì tính tiếp.
- ĐÃ BỎ mức phí riêng (22/10/2026, DATA_VERSION 29): mọi học sinh tính theo mức phí của lớp; classMembers.customFee giữ cột nhưng luôn null.
  Muốn tăng / giảm cho 1 em (vd vào giữa khóa) thì thêm điều chỉnh lúc chốt (hệ thống không tự giảm).
  Điều chỉnh cộng / trừ theo tháng (feeAdjustments), bắt buộc lý do. 22/10/2026: nhập NGAY TRÊN trang Chi tiết học phí (khung "Thêm điều chỉnh"
  cạnh nút Chốt – hoc-phi/HopHocPhi.jsx AdjustmentForm), không mở hộp thoại; hộp "Chốt học phí tháng" cả lớp (BangHocPhiThang.jsx)
  cũng có nút "Điều chỉnh" ở từng học sinh, mở khung này ngay trong hộp, số tiền cập nhật ngay.
- Chốt học phí tháng (feeClosings), gia sư chốt theo lớp:
  - Chưa chốt = Tạm tính (tính trực tiếp từ điểm danh, mức phí, điều chỉnh).
  - Chốt = lưu cố định số tiền; sửa điểm danh hoặc mức phí sau đó KHÔNG làm đổi tháng đã chốt.
  - Chỉ ghi nhận thanh toán cho kỳ đã chốt.
  - ĐÃ BỎ MỞ CHỐT (22/10/2026, DATA_VERSION 30) – thay bằng "SỬA HỌC PHÍ" ở Chi tiết học phí, bấm là vào chế độ sửa (không hỏi xác nhận):
    feeClosings ghi editingAt -> trạng thái "Đang sửa", mở khóa điểm danh, thêm / xóa điều chỉnh, số tiền tính lại theo dữ liệu hiện tại, khung "Số đã lưu trước";
    bấm "Lưu học phí" -> ghi số mới vào CHÍNH bản chốt đó (giữ id, closedAt, ghi updatedAt; khoản đã thu giữ nguyên) – fee.js startEditClosing, saveEditedClosing.
    Kỳ đã có khoản thu vẫn sửa được; phải thu không được nhỏ hơn số đã đóng (validateEditedFee). Kỳ đang sửa không vào hộp chốt cả lớp.
- Thanh toán (payments): nhiều lần, mỗi lần > 0 và không vượt số còn nợ của tháng. Nhập nhầm thì xóa (có xác nhận).
- Trạng thái mỗi học sinh / lớp / tháng: Tạm tính / Chưa đóng / Đóng một phần / Đã đóng đủ.
- Trang Học phí của gia sư có 2 TAB (15/10/2026, BR-HP-23): "Học phí" (mặc định – theo tháng, chốt, thanh toán) và "Công nợ" (?tab=cong-no – DebtSummary, hiện đủ mọi học sinh).
- Công nợ dồn nhiều tháng (09/10/2026, BR-HP-21, 22 – fee.js studentDebt / tutorDebts, pages/hoc-phi/CongNo.jsx): tab Công nợ có khung
  "Công nợ học sinh" (MỖI HỌC SINH 1 DÒNG = tổng nợ mọi lớp, các tháng ĐÃ CHỐT; 30/10/2026 có lọc lớp – chỉ tính nợ ở lớp đó – và ô tìm theo tên; bấm ▸ mở từng lớp; kể cả em đã gỡ / lớp đã kết thúc – nợ cũ vẫn phải thu; fee.js tutorDebtsByStudent);
  Chi tiết học phí có khung "Tổng còn nợ" + nút từng tháng nợ.
- Gia sư theo dõi công nợ (không gửi thông báo / nhắc học phí trong hệ thống – bỏ Zalo). Học sinh, phụ huynh chỉ xem. Chốt xong KHÔNG mở hộp nào.
- 25/10/2026: TÀI KHOẢN NGÂN HÀNG + MÃ QR TỰ TẠO (users[].bankAccount, utils/bankQr.js – VietQR) thay cho ảnh QR tải lên; xem mục Tiến độ.
  Cũ: Mã QR nhận học phí (01/10/2026): mỗi gia sư 1 mã QR dùng chung mọi lớp, lưu users[].paymentQr = { dataUrl, name, uploadedAt } | null
  (pages/hoc-phi/MaQrNhanHocPhi.jsx). Gia sư tải / đổi / xóa ở khung "Mã QR nhận học phí" trang THÔNG TIN CÁ NHÂN (15/10/2026: chuyển từ trang Học phí; chỉ hiện khi đã tạo ≥ 1 lớp,
  pages/tai-khoan/ThongTinCaNhan.jsx) (ảnh PNG, JPG, bản demo ≤ 1 MB).
  HS/PH thấy mã QR của gia sư các lớp đang học ở Học phí của tôi / của con.

## Gửi thông báo qua Zalo (UC16) – ĐÃ BỎ 21/10/2026

- Ngoài phạm vi đề tài (trao đổi hằng ngày dùng ứng dụng ngoài như Zalo, hệ thống không nhắn tin). Đã xóa utils/zalo.js, ZaloComposer, ZaloSendModal,
  AutoZaloCheckbox; bỏ ô "Tự động gửi thông báo qua Zalo" (dời / hủy / thêm lịch, sửa lịch cố định, giao bài), nút "Gửi qua Zalo" (nhận xét buổi /
  giai đoạn, chi tiết bài tập, học phí, link liên kết), tự nhắc hạn nộp 3 giờ trước hạn; bảng zaloMessages, deadlineReminders (DATA_VERSION 27).
- Link liên kết chỉ còn nút "Sao chép link" – gia sư tự gửi qua Zalo, Messenger, SMS...
- Đặc tả: không còn actor Hệ thống Zalo. KHÔNG làm lại Zalo (nhắc lại 24/10/2026). 17/11/2026: người dùng yêu cầu THÔNG BÁO TRONG HỆ THỐNG (chuông) – xem mục dưới.
  Các dòng nhắc Zalo trong mục Tiến độ chỉ là lịch sử.

## Thông báo trong hệ thống – ĐÃ BỎ 17/11/2026 (cùng ngày làm)

- ĐÃ XÓA: utils/notifications.js, layout/ChuongThongBao.jsx, data/demoThongBao.js, bảng notifications, mọi lời gọi notify* (DATA_VERSION 53);
  ThongBao bỏ khỏi sơ đồ lớp + ERD. KHÔNG có thông báo nào trong hệ thống. Các dòng dưới chỉ còn là lịch sử.

- Chuông ở thanh trên, cạnh ô tên (components/layout/ChuongThongBao.jsx; Admin không có): số đỏ = chưa đọc; bấm -> danh sách (tối đa 30 mới nhất),
  chưa đọc nền xanh nhạt; bấm 1 thông báo -> đã đọc + mở Học tập của tôi / Học tập của con đúng lớp, đúng tab; "Đánh dấu đã đọc tất cả".
- Người nhận: tài khoản HỌC SINH đã liên kết hồ sơ + PHỤ HUYNH đã liên kết (không gửi cho chính gia sư). Không Zalo / SMS / email.
- Gửi khi gia sư (utils/notifications.js): thêm buổi ("Buổi học mới – <lớp>": "Gia sư <tên> đã thêm một buổi học cho lớp <lớp> vào <Thứ>, ngày dd/mm/yyyy,
  từ <giờ> đến <giờ>. Lý do: <lý do>."), dời buổi, hủy buổi (HopDoiThemLich, HopHuyLich – cả lớp); giao bài (HopGiaoBaiTap – học sinh được giao);
  chấm bài tự luận / đổi điểm (HopChamBai); lưu nhận xét buổi / tổng kết tháng (NhatKyHocTap – 1 thông báo / lần lưu);
  chốt học phí (BangHocPhiThang cả lớp, ChiTietHocPhi 1 em – kỳ có số tiền > 0); ghi nhận khoản thu (HopHocPhi PaymentModal).
- Bảng notifications { id, userId, title, content, link, createdAt, read } (DATA_VERSION 50); thông báo mẫu data/demoThongBao.js
  (bài giao / chấm 7 ngày gần đây, tổng kết tháng trước, 1 buổi thêm 3 ngày tới cho mỗi lớp có người nhận; cũ hơn 2 ngày = đã đọc).

## Báo cáo thống kê (UC12 Xem báo cáo thống kê, GĐ5h)

- 14/11/2026 (HIỆN TẠI): Trang chủ có 4 THẺ SỐ (Lớp đang dạy · Học sinh tổng + đang học · Học phí còn nợ · Tỷ lệ có mặt tháng này);
  phần báo cáo bên dưới KHÔNG tiêu đề, KHÔNG tab – chỉ bộ lọc + Kết quả học tập. Đã BỎ tab Chuyên cần, tab Học phí (xóa BaoCaoChuyenCan.jsx,
  BaoCaoHocPhi.jsx); các dòng mô tả tab Chuyên cần / Học phí bên dưới chỉ còn là lịch sử.
- 25/10/2026: KHÔNG còn trang riêng – Báo cáo nằm trên TRANG CHỦ của gia sư (dưới Lịch dạy hôm nay | Việc cần làm); /day-hoc/bao-cao chuyển về "/".
  Chỉ gia sư, chỉ số liệu các lớp mình dạy. Biểu đồ vẽ bằng recharts. Tính toán ở src/utils/report.js
  (không thêm bảng mới; tính từ buổi học, điểm danh, bài tập, bài nộp, học phí), dùng useMemo.
- Bộ lọc áp dụng cho cả 3 tab: Lớp ("Tất cả lớp" hoặc 1 lớp, gồm cả lớp đã kết thúc); Học sinh (không bắt buộc, chỉ hiện khi
  đã chọn 1 lớp); Khoảng thời gian: Tháng này (mặc định) / Tháng trước / 3 tháng gần nhất / 6 tháng / 12 tháng / Tùy chọn
  (Từ ngày, Đến ngày >= Từ ngày, tối đa 12 tháng). Đổi bộ lọc thì cập nhật ngay, có Loading ngắn.
- Tab Chuyên cần: 4 thẻ số (Số buổi đã điểm danh, Tỷ lệ có mặt %, Vắng có phép, Vắng không phép); biểu đồ đường tỷ lệ có mặt
  theo tháng; bảng theo học sinh (tỷ lệ < 80% tô cảnh báo). Buổi hủy và buổi chưa điểm danh không tính (ghi chú số buổi chưa điểm danh).
- Tab Học phí (dùng src/utils/fee.js): 4 thẻ số (Phải thu, Đã thu, Còn nợ, Tỷ lệ đã thu %); biểu đồ cột Phải thu / Đã thu theo tháng;
  bảng theo học sinh (còn nợ nhiều nhất lên đầu), tháng chưa chốt gắn nhãn "Tạm tính".
- Tab Kết quả học tập (bài đã giao có hạn nộp trong khoảng): 4 thẻ số (Số bài đã giao, Tỷ lệ nộp bài %, Điểm trung bình – chỉ bài
  đã chấm có điểm, Số bài quá hạn chưa nộp); biểu đồ đường điểm TB theo tháng; biểu đồ cột phân bố điểm (< 5 / 5 đến < 6,5 /
  6,5 đến < 8 / >= 8); bảng theo học sinh.
- Chọn 1 học sinh: cả 3 tab chỉ tính của học sinh đó; bảng hiện chi tiết từng tháng thay cho danh sách học sinh.
- Không có dữ liệu: EmptyState "Không có dữ liệu trong khoảng thời gian này". Tiền dạng 1.200.000đ; phần trăm làm tròn 1 chữ số.

## Ngoài phạm vi (không làm)

Backend/API/DB thật, thanh toán online, chat hai chiều, video call/dạy online, marketplace tìm gia sư, mạng xã hội học tập, đánh giá/xếp hạng gia sư, phụ huynh tạo tài khoản cho con.

## UI/UX

Hiện đại, sạch, responsive (≥ 360px, điện thoại và máy tính). Form có validation. Có Loading, Empty, Error, Success (toast), Confirm Dialog khi cần.
KHÔNG hiện toast khi LƯU thành công / thất bại (bỏ 21/10/2026: "Đã lưu...", "Đã cập nhật...", lỗi bộ nhớ đầy – chỉ ghi console); toast của các thao tác khác
(tạo lớp, giao bài, xóa, dời / hủy buổi...) giữ nguyên. Mock data nhất quán giữa các màn hình.

## Tiến độ

Thứ tự làm: 1 → 2 → 3 → 5a → 5b → 5c → 5d → 5e → 5f → 5g → 5h → 4 → 6.

Lưu ý git: commit đầu tiên 6359caf tên "Giai đoạn 2" nhưng thực chất chỉ chứa code GĐ1. Code GĐ2 thật nằm ở commit "Giai đoạn 2" kế tiếp.

- [x] GĐ1: Project, layout, routing, mock data gốc, component chung.
- [x] GĐ2: Đăng nhập, Đăng ký, Quên mật khẩu (OTP SĐT – đã bỏ 30/09/2026), Đăng xuất; đã xóa ô "Tài khoản demo" và nút đặt lại dữ liệu.
- [x] GĐ3: Thông tin cá nhân, Đổi mật khẩu (đã bỏ 30/09/2026) (cả người dùng thường và Admin).
- [x] GĐ5a: Admin quản lý tài khoản (UC3): danh sách, tìm kiếm, lọc, phân trang, chi tiết, khóa/mở khóa.
- [x] GĐ5b: Lớp học (UC4), hồ sơ học sinh (UC5), liên kết bằng link (UC2). Bảng inviteLinks thay invitations, zaloMessages, bỏ type lớp và confirmed của classMembers.
- [x] GĐ5c: Lịch dạy (UC6), buổi học (UC7), điểm danh (UC8), nhận xét buổi; Lớp tôi học, Lịch học, Lịch học của con, Quá trình học tập. Bảng sessions, attendance, sessionComments, sessionDocuments (DATA_VERSION 5).
- [x] GĐ5d: Bài tập 4 loại (UC9, UC10): tạo/sửa/xóa/giao, nháp, theo dõi nộp, nhắc nộp Zalo, chấm; học sinh làm/nộp/sửa bài nộp; phụ huynh xem. Bảng assignments, submissions (DATA_VERSION 6).
- [x] GĐ5e: AI đề xuất bài tập (UC9 9.2) ngay trong form bài tập: hộp thoại "Tạo bằng AI" 3 bước, tài liệu mẫu + bộ câu hỏi soạn sẵn, gợi ý mức độ theo kết quả học tập, nhãn/badge AI. assignments thêm aiGenerated, aiSource (DATA_VERSION 7).
- [x] GĐ5f: Học phí (UC11, UC17): tính theo tháng, chốt / mở chốt, mức phí riêng, điều chỉnh, ghi nhận / xóa thanh toán, nhắc Zalo; HS/PH chỉ xem. Bảng feeAdjustments, feeClosings, payments; classMembers thêm removedAt; sinh buổi + điểm danh lớp hè c5 (DATA_VERSION 8).
- [x] GĐ5g: Nhận xét (UC13, 14.4): danh sách, nhận xét giai đoạn + tóm tắt, sửa (không xóa), phiếu in; HS/PH xem. Gửi qua Zalo (UC16): 6 mẫu, trang 3 bước + lịch sử, hộp thoại dùng chung thay mọi nút gửi cũ. Bảng periodComments; zaloMessages thêm classId, template, recipientType (DATA_VERSION 9).
- [x] GĐ5h: Báo cáo thống kê (UC12): bộ lọc lớp / học sinh / khoảng thời gian, 3 tab Chuyên cần, Học phí, Kết quả học tập với thẻ số, biểu đồ recharts, bảng; utils/report.js. Bổ sung buổi + điểm danh lớp Toán 6 tháng 8, bài tập tháng 7–8 (DATA_VERSION 10).
- [x] GĐ4: Dashboard – Trang chủ gộp khối Dạy học (lịch hôm nay, việc cần làm, tóm tắt tháng) / Học tập / Con của tôi theo quan hệ; Tổng quan Admin thêm đăng ký mới 30 ngày + tài khoản mới nhất. utils/dashboard.js dùng lại hàm tính sẵn có; trang Học phí nhận ?thang=&lop=.
- [x] GĐ6: Rà soát – quét quyền mọi trang × mọi loại tài khoản (không lỗi); ErrorBoundary bọc nội dung trang; toast khi LocalStorage đầy; giới hạn độ dài ô chữ còn thiếu (validation.js); nút điểm danh xuống dòng trên điện thoại. Tài khoản nam.le đủ 3 vai trò + tài khoản tuankiet (DATA_VERSION 11).
- [x] Sau GĐ6 (30/09/2026): Bài tập 3 loại (bỏ Nộp bằng file, gộp vào Tự luận), giảm bắt buộc form bài tập, đánh lại mã MSG-BT (DATA_VERSION 12).
- [x] 30/09/2026: Thời gian làm bài trắc nghiệm (BR-BT-34): ô số phút, nút "Bắt đầu làm bài", đồng hồ đếm ngược, tự nộp; bảng quizAttempts (DATA_VERSION 13).
- [x] 30/09/2026: Tạo lớp chỉ bắt buộc Tên lớp, mức phí / lịch cố định / môn học được để trống, thêm học sinh ngay trong form tạo lớp.
- [x] 30/09/2026: Bỏ Quên mật khẩu và Đổi mật khẩu (route, trang, menu, link, hàm OTP; tài liệu đánh dấu Bỏ).
- [x] 01/10/2026: Nhận xét dạng bảng "Nhật ký học tập" (ý thức, ghi chú, BTVN %, xuất ảnh / Excel); Flashcard không hạn nộp, học lại không giới hạn (DATA_VERSION 14).
- [x] 01/10/2026: Rút gọn use case con (tài liệu: CLAUDE.md, business-rules, đặc tả trọng tâm / phụ lục 1, 2 / rút gọn, UCD).
- [x] 01/10/2026: Bỏ "Link tham gia lớp": chỉ còn link hồ sơ, link phụ huynh; bỏ mẫu Zalo link lớp; UC16 không còn extend 4.5 (DATA_VERSION 15).
- [x] 01/10/2026: Gộp 6.2 Dời buổi học + 6.3 Hủy buổi học thành 6.2 Thay đổi buổi học; Thêm buổi học bù đổi thành 6.3 (chỉ tài liệu).
- [x] 01/10/2026: Zalo gửi tự động (dời / hủy / bù, sửa lịch cố định, giao bài; ô tick mặc định) và nhắc hạn nộp 3 giờ trước hạn; Lịch sử gửi thêm Cách gửi, Trạng thái. Bảng deadlineReminders, assignments.assignedAt (DATA_VERSION 16).
- [x] 01/10/2026: Lịch chung /lich (UC15 Xem lịch, actor Người dùng) thay 3 trang Lịch dạy / Lịch học / Lịch học của con; UC6 đánh lại số: 6.1 Thay đổi buổi học, 6.2 Thêm buổi học bù.
- [x] 02/10/2026: UC11 còn 3 UC con: 11.1 Xem học phí và công nợ, 11.2 Ghi nhận thanh toán học phí, 11.3 Tính học phí (gồm điều chỉnh, mở chốt); chốt xong mở hộp Gửi qua Zalo (UC16 extend 11.3). Mọi UCD chi tiết vẽ lại: actor nối UC lớn, UC con <<extend>> UC lớn.
- [x] 02/10/2026: Gộp 13.1 Nhận xét theo buổi + 13.2 Nhận xét theo giai đoạn thành 1 UC13 (1 đặc tả, không UCD chi tiết) – chỉ tài liệu.
- [x] 01/10/2026: Mã QR nhận học phí của gia sư (tải ở trang Học phí, HS/PH xem, kèm tin Zalo); tin Nhắc học phí theo mẫu nhiều dòng mới.
- [x] 09/10/2026: Công nợ dồn nhiều tháng (khung Công nợ học sinh ở trang Học phí, Tổng còn nợ ở Chi tiết học phí); chặn xóa lớp khi còn nợ tháng đã chốt (MSG-LH-47), tháng tạm tính thì cảnh báo trong hộp xác nhận (MSG-LH-48).
- [x] 06/10/2026: Thư viện của gia sư (UC18): trang Thư viện, "Chọn từ thư viện" ở buổi học và bài tập; bảng libraryDocuments (DATA_VERSION 19).
- [x] 06/10/2026: Bài tập loại Tổng hợp (trắc nghiệm + tự luận, chia điểm 2 phần) và nút Sao chép bài tập (BR-BT-37, 38).
- [x] 05/10/2026: Thêm Xóa lớp (4.5) và Xóa hồ sơ học sinh (5.5): xóa hẳn kèm mọi dữ liệu liên quan; BR-LH-21, BR-HS-09, BR-CHUNG-08 đổi.
- [x] 05/10/2026: Rút gọn mẫu tin Zalo (bỏ lời chào, giờ / hạn nộp dạng ngắn "18:00 Thứ 3, 29/09"; học sinh và phụ huynh nhận cùng 1 câu – MSG-ZL-10…16, 27, 28).
- [x] 05/10/2026: UC4 chốt 5 điểm (lịch mới từ ngày lưu, mở lại lớp sinh buổi từ ngày mở lại, ẩn buổi sau ngày kết thúc, câu lỗi SĐT dùng chung, Hủy tạo lớp đầu tiên về Trang chủ); rút gọn câu thông báo MSG-LH.
- [x] 05/10/2026: Đặc tả UC4 theo UCD mới (4.1 Tạo, 4.2 Xem, 4.3 Cập nhật gồm thêm / gỡ / thêm lại học sinh, 4.4 Kết thúc / Mở lại) – docs/dac-ta/UC4.html; chỉ tài liệu.
- [x] 02/10/2026: Tài khoản demo 3 vai trò thutrang / matkhau123 (Đặng Thu Trang, u13): dạy 4 lớp c7-c10 từ tháng 7 (8 học sinh p14-p21),
  học IELTS lớp c3 (hồ sơ p22), phụ huynh của Đặng Minh Khôi (p23, lớp Hóa c4); data/demoTutor.js (DATA_VERSION 18). Nút "Ghi nhận thanh toán" ngay trên dòng còn nợ ở bảng Học phí.
- [x] 02/10/2026: Dữ liệu demo học phí: lớp c6 Tiếng Anh 7 - Nhóm chiều (cô Lan, 4 học sinh p10-p13, Khánh Linh không có SĐT), data/demoFee.js (DATA_VERSION 17).
- [x] 02/10/2026: Học phí: nút "Gửi qua Zalo" gửi ngay thông báo số tiền (bỏ hộp Gửi qua Zalo ở học phí, chốt xong không mở hộp); đặc tả 11.3 ghi cách tính.
- [x] 01/10/2026: Bỏ trang "Gửi qua Zalo" riêng (tab Gửi thông báo + Lịch sử gửi, mục menu, pages/zalo/): gửi ngay tại màn hình chức năng; không hiển thị lịch sử gửi.
- [x] 13/10/2026: Tab "Nội dung buổi học" gộp nội dung đã dạy ("Lưu nội dung") + tài liệu (thêm trực tiếp) + bài tập (thêm = chưa giao; nút "Giao bài" chọn ngày giờ hạn nộp, người nhận); "Thêm buổi học bù" đổi thành
  "Thêm buổi học" (nhãn "Buổi thêm"); bỏ Sao chép bài tập; thư viện có thêm Bài tập (libraryAssignments, chọn bài tập từ thư viện – DATA_VERSION 20);
  UC4 tách 7 UC con 4.1–4.7 và bỏ Xóa lớp; "Kho tài liệu" đổi tên thành "Thư viện" (đường dẫn /day-hoc/kho-tai-lieu và mã BR-KT / MSG-KT giữ nguyên).
  Đã sửa đặc tả (UC4.html, trong-tam, phu-luc-1, phu-luc-2, phu-luc-rut-gon), ucd-can-sua.md và các tệp .puml của UC4, UC6, UC7, UC16, tổng quát;
  ảnh PNG trong docs/ucd/png/ của các sơ đồ này CHƯA xuất lại.
- [x] 13/10/2026: Form bài tập bỏ ô "File đính kèm" (chỉ Tự luận / Tổng hợp có "File đề"); bài tập trong thư viện có "Tạo bằng AI"; thêm tài liệu, bài tập mẫu trong thư viện (DATA_VERSION 21).
- [x] 13/10/2026: Tạo bài tập chỉ soạn nội dung (không còn form tạo có hạn nộp / giao cho; tạo trong thư viện -> vào thư viện, tạo ở lớp / buổi học -> bài chưa giao, không vào thư viện); giao bằng hộp "Giao bài tập" dùng chung (AssignModal:
  giao từ thư viện ở Thư viện / tab Bài tập của lớp, giao bài chưa giao ở buổi học); đặc tả riêng docs/dac-ta/UC9.html.
- [x] 13/10/2026: Sửa đề sau khi có bài nộp (chấm lại theo đề mới – BR-BT-41); trắc nghiệm làm nhiều lần + thời gian đặt lúc giao, xem đáp án khi hết lượt / hết hạn (BR-BT-42, DATA_VERSION 22); hộp "Tạo bằng AI" rút gọn 2 màn hình, bỏ ô Môn của tài liệu.
- [x] 14/10/2026: Nội dung buổi học lưu chung 1 nút "Lưu" (lại); tiêu đề bài tập bắt buộc, kiểm tra form theo đặc tả 9.1 7a–7i; nút lưu form tạo bài là "Lưu"; phụ huynh xem bài làm của con (BR-BT-44).
- [x] 15/10/2026: Bỏ loại bài Tổng hợp (kb5, kb11 khỏi mẫu – DATA_VERSION 23); bỏ nút nhắc nộp thủ công (chỉ còn tự nhắc 3 giờ trước hạn, UC16 bỏ extend 9.6);
  bỏ trang Bài tập ở menu (xem trong lớp); khung Mã QR nhận học phí chuyển sang Thông tin cá nhân. PNG sơ đồ UC16 chưa xuất lại.
- [x] 15/10/2026: Nội dung buổi học: nút "Xóa" bằng chữ cho tài liệu và bài tập (xóa bài tập gắn buổi khi bấm "Lưu", bài đã có bài nộp không có nút); bỏ câu "Thao tác này không hoàn tác được" trong các hộp xác nhận và gợi ý "không xóa được" ở Nhật ký học tập. Sau đó: xóa thống nhất – mọi nút Xóa đều hỏi xác nhận, ở buổi học xóa ngay; bài đã có bài nộp vẫn xóa được.
- [x] 15/10/2026: Bỏ loại bài Flashcard (code, AI, báo cáo, nhật ký, mẫu as5, as10, kb2, kb7, kb10, kb13 – DATA_VERSION 24); chỉ bài Tự luận được gia sư chấm điểm và nhận xét
  (trắc nghiệm: nút "Xem bài làm", hộp chỉ xem); bỏ tạo bài tập ở lớp và ở buổi học – bài tập chỉ tạo trong Thư viện (UCD 7 bỏ 9.1 extend 7.2, PNG chưa xuất lại).
- [x] 15/10/2026: Nội dung buổi học: chế độ xem + nút "Sửa nội dung buổi học", mọi thay đổi (kể cả xóa) lưu khi bấm "Lưu", bỏ tải tài liệu từ máy; UC7 còn 7.1, 7.2 Xem nội dung, 7.3 Ghi nhận nội dung;
  khóa điểm danh của học sinh đã chốt học phí tháng đó (BR-DD-06); Lịch xem theo tháng (BR-LD-15); trang Học phí 2 tab Học phí / Công nợ (BR-HP-23). PNG sơ đồ UC7 chưa xuất lại.
- [x] 15/10/2026: Mở chốt giữ bản chốt cũ (feeClosings.reopenedAt, khung "Bản đã chốt trước"); lớp theo tháng / khóa hiện điểm danh trong tháng + cảnh báo học sinh rời lớp giữa tháng;
  thêm dữ liệu demo cho thầy Nam – nam.le (data/demoNam.js): lớp c11 Hóa 11 theo tháng (em Bùi Gia Huy p27 rời lớp 6 ngày trước), c12 Hóa 12 theo buổi
  (tháng trước của Võ Thị Hồng p30 đã mở chốt), c13 Hóa 9 theo khóa; 10 hồ sơ p24-p33, bài tập mẫu kb20-kb22; bài tập / bài nộp / nhận xét sinh qua BANK của demoTutor.js (DATA_VERSION 25).
- [x] 21/10/2026: Xóa toàn bộ docs/ (đặc tả, UCD, sơ đồ lớp, business-rules); bỏ Thư viện (DATA_VERSION 26) – tạo bài tập ở tab Bài tập của lớp và ở chế độ sửa
  Nội dung buổi học (sửa cả nội dung, tài liệu tải từ máy, bài tập), Chi tiết bài tập có nút "Giao bài" cho bài nháp; nút "Gỡ" học sinh đổi thành "Xóa khỏi lớp"
  (chỉ đổi chữ); bỏ mọi toast lưu thành công / lưu thất bại.
- [x] 21/10/2026: Sơ đồ lớp mới docs/so-do-lop.puml + so-do-lop.png (có bảng VaiTro; dữ liệu theo học sinh trong lớp nối vào ThanhVienLop, không dây cắt nhau).
- [x] 21/10/2026: Đổi chữ nút "Thêm buổi học" -> "Thêm lịch học", "Dời buổi" -> "Dời lịch", "Hủy buổi" -> "Hủy lịch" (cả tiêu đề hộp, toast; tin Zalo giữ nguyên).
  Bỏ tab Bài tập trong Chi tiết lớp (xóa ClassAssignmentsTab.jsx); thêm lại menu "Bài tập" /day-hoc/bai-tap (pages/bai-tap/BaiTapGiaSu.jsx):
  bài tập của mọi lớp (kể cả lớp đã kết thúc), lọc lớp / loại / Còn hạn – Hết hạn – Nháp, nút "Tạo bài tập" (form tạo cho chọn lớp đang dạy;
  từ buổi học ?lop=&buoi= thì lớp cố định). Chi tiết bài tập quay lại / xóa xong về /day-hoc/bai-tap.
- [x] 21/10/2026: Bỏ các nút "Hủy" (không lưu) ở form và hộp thoại: đóng hộp bằng nút X, trang form dùng "Quay lại"; Nội dung buổi học bấm "Lưu" khi không có thay đổi thì thoát chế độ sửa.
  Giữ "Hủy" của hộp xác nhận (ConfirmDialog, hộp Chốt học phí), hộp Gửi qua Zalo và trang mở link liên kết.
- [x] 21/10/2026: Bỏ toàn bộ gửi thông báo Zalo (UC16) theo phạm vi đề tài – xem mục "Gửi thông báo qua Zalo – ĐÃ BỎ"; đặc tả 6.2 bỏ bước gửi Zalo.
- [x] 22/10/2026: Đổi tên tệp + thư mục src/pages sang tiếng Việt không dấu (tên hàm giữ tiếng Anh); điều chỉnh học phí nhập ngay trên trang (không mở hộp),
  có cả trong hộp chốt cả lớp; lớp theo buổi chốt học phí theo ĐỢT từ ngày – đến ngày (DATA_VERSION 28); Phiếu học phí tải ảnh PNG.
- [x] 22/10/2026: Bỏ mức phí riêng (nút "Đặt mức phí riêng", khung Mức phí ở Chi tiết học phí; DATA_VERSION 29). Chốt 1 học sinh không hỏi xác nhận; nút "Tải phiếu học phí" tải PNG ngay.
- [x] 22/10/2026: Bỏ Mở chốt, thay bằng Sửa học phí / Lưu học phí (feeClosings.editingAt, updatedAt; bỏ reopenedAt và bước mở chốt demo của thầy Nam – DATA_VERSION 30).
- [x] 22/10/2026: Tab Nhận xét của buổi học: chế độ xem / "Sửa nhận xét" / "Lưu" như Nội dung buổi học; "Tải nhận xét" PNG luôn hiện ở chế độ xem khi có nhận xét.
- [x] 22/10/2026: Nhận xét buổi học và Nhật ký học tập thống nhất: cùng 3 phần Ý thức / Nhận xét / Ghi chú, cùng thao tác "Sửa" -> sửa ngay trên trang -> "Lưu" (bỏ hộp bút chì).
- [x] 22/10/2026: Bỏ Ghi chú trong nhận xét buổi (tab Nhận xét của buổi học, Nhật ký học tập, file Excel xuất ra); sessions.js saveSessionLog chỉ lưu ý thức + nhận xét.
- [x] 22/10/2026: Bỏ tab "Danh sách nhận xét" (nhận xét giai đoạn xem ở khung dưới bảng Nhật ký); nhận xét buổi mẫu cho lớp c1-c6 (demoFee.js bước 3, DATA_VERSION 31).
- [x] 22/10/2026: Nhật ký học tập bỏ "Xuất Excel"; "Xuất ảnh" đổi tên thành "Tải nhận xét" (PNG).
- [x] 24/10/2026: Menu "Tài liệu" của gia sư (tải lên, tìm, tải xuống, xóa); Nội dung buổi học chọn tài liệu từ menu Tài liệu thay cho tải từ máy (bảng documents, DATA_VERSION 32).
- [x] 24/10/2026: Menu Bài tập là kho (bài chưa gắn lớp; tab "Bài làm của học sinh" để chấm); giao bài chỉ ở Nội dung buổi học ("Giao bài" -> hộp Giao bài tập),
  bài đã giao bắt buộc gắn buổi (data/demoBaiTap.js chuyển dữ liệu mẫu); bỏ nhận xét giai đoạn, thay bằng ô Nhận xét tháng dưới bảng Nhật ký (bảng monthComments);
  bỏ Môn học của lớp (AI đoán môn từ tên tệp); dọn các mục Zalo còn sót trong CLAUDE.md (DATA_VERSION 33).
- [x] 25/10/2026: Đổi chữ lại: "Thêm lịch học" -> "Thêm buổi học", "Dời lịch" -> "Dời buổi", "Hủy lịch" -> "Hủy buổi", "Xóa lịch" -> "Xóa buổi"
  (cả tiêu đề hộp, câu xác nhận, toast: "Đã thêm / dời / hủy / xóa buổi học").
- [x] 26/10/2026: Đặc tả docs/dac-ta/10.1-lam-bai-tap.html (Làm bài tập) và 10.2-xem-diem-va-nhan-xet.html (Xem điểm và nhận xét – học sinh, phụ huynh)
  theo mẫu bảng của 6.2; đã có 12-xem-bao-cao-thong-ke.html, 14-theo-doi-qua-trinh-hoc-tap.html.
- [x] 26/10/2026: Thầy Nam (nam.le, u4) vai trò học sinh học 3 lớp của 3 gia sư: IELTS c3 (thầy Minh – hồ sơ p5) + thêm Tiếng Anh giao tiếp c9
  (cô Trang – hồ sơ p36, từ 06/08) và Toán 9 c1 (cô Lan – hồ sơ p37, từ 01/09); DATA_VERSION 42.
- [x] 26/10/2026: Học sinh – tab Bài tập: bài "Cần làm" có nút "Bắt đầu làm bài" ngay trên dòng (DanhSachBaiTapHocSinh onStart, BaiTapCuaToi handleStart):
  bấm là vào trang làm bài; trắc nghiệm có thời gian thì bắt đầu tính giờ luôn. Phụ huynh không có nút này.
- [x] 26/10/2026: Hộp "Tạo bằng AI": màn hình kết quả CHỈ còn nút "Thêm vào bài" (bỏ "Quay lại", "Bỏ qua", "Tạo lại" / "Tiếp tục đề xuất"); đề xuất thêm thì bấm lại "Tạo bằng AI"
  (màn hình 1 chỉ còn "Đề xuất"; thoát bằng X). Kho Bài tập thêm 7 bài mẫu chưa giao (data/demoBaiTap.js EXTRA_BANK kb_x1-kb_x7):
  thầy Minh 4 bài IELTS, cô Lan 3 bài Tiếng Anh 7.
- [x] 26/10/2026: Học phí: nút chốt ở Chi tiết học phí ("Chốt học phí đợt này" / "Chốt học phí <tháng>"), nút "Lưu học phí" khi đang sửa,
  nút xác nhận trong hộp chốt cả lớp đều ghi "Lưu" (nghiệp vụ chốt giữ nguyên; nút mở hộp chốt cả lớp và trạng thái "Đã chốt" giữ tên).
- [x] 26/10/2026: Hộp Thêm / Dời / Hủy buổi học đều có ô "Lý do" (không bắt buộc, tối đa 200 ký tự) – trước là "Ghi chú" / "Lý do dời" / "Lý do hủy";
  hiển thị "Lý do: ..." ở Chi tiết buổi, xem buổi (HS/PH), danh sách buổi.
- [x] 26/10/2026: BỎ XÓA BUỔI HỌC (nút "Xóa buổi" + hộp xác nhận ở Chi tiết buổi học, sessions.js canDeleteMakeup, deleteMakeupSession; sơ đồ lớp bỏ xoaBuoi();
  đặc tả 6.2 bỏ luồng 7a) – buổi không học thì "Hủy buổi". Nút lưu của các form / hộp TẠO MỚI đều là "Lưu": Tạo hồ sơ học sinh, Thêm buổi học,
  tab "Tạo hồ sơ mới" của hộp Thêm học sinh vào lớp (cùng Tạo lớp, Tạo bài tập, Tài khoản nhận học phí đã là "Lưu").
- [x] 24/11/2026: NHẮC CHỐT HỌC PHÍ (người dùng chốt; fee.js closingReminder): theo buổi – mốc = số buổi / tuần của lịch cố định × 4, số buổi ĐÃ DIỄN RA
  của lớp trong kỳ chưa chốt (có mặt hay vắng đều tính, không tính buổi hủy, hôm nay chỉ tính buổi đã hết giờ) ≥ mốc -> "Cần chốt" (đỏ), còn 1 buổi -> "Sắp đến lúc chốt" (vàng), lớp không có lịch thì không nhắc;
  theo tháng – từ ngày 25 "Sắp đến lúc chốt", còn tháng trước chưa chốt "Cần chốt"; theo khóa không nhắc; học sinh rời lớp / lớp kết thúc còn kỳ chưa chốt
  -> "Cần chốt" (Claude tự thêm). Hiện ở: bảng Học phí (nhãn dưới ô Chưa chốt, nhãn trên nút "Chốt học phí – <lớp>", lọc "Cần chốt / sắp đến lúc chốt")
  và Trang chủ "Cần xử lý" ("n lớp cần chốt học phí" – thay quy tắc cũ chỉ báo khi quá tháng). Cùng ngày: nút "Tải tài liệu lên" ở trang Tài liệu đổi chữ thành "Tải tài liệu".
- [x] 21/11/2026: TRẮC NGHIỆM NHIỀU ĐÁP ÁN ĐÚNG (người dùng chốt): câu lưu correctIndexes [vị trí] (câu cũ correctIndex vẫn đọc – assignments.js
  correctOf, chosenOf, isQuizCorrect, isMultiAnswer, correctLetters). Form soạn: ô tick đáp án đúng, ≥ 1 ("Vui lòng chọn ít nhất 1 đáp án đúng").
  Học sinh: câu 1 đáp án đúng vẫn nút tròn (answers lưu số), câu nhiều đáp án đúng ô tick + dòng "Chọn tất cả đáp án đúng..." (answers lưu mảng).
  CHẤM: chọn ĐỦ và KHÔNG THỪA mới được điểm câu, thiếu / thừa = 0. Sửa: SoanNoiDungBaiTap, FormBaiTap, KhungLamBai, XemBaiLam, NoiDungBaiTap,
  BangKetQuaTracNghiem (ô ghi "A,C"), HopTaoBangAI. Không đổi DATA_VERSION. ERD: CauTraLoi bỏ Dap_An_ID, CauTraLoi }o--o{ DapAn "chon";
  ERD logic thêm DapAnDaChon (Bai_Nop_ID, Cau_Hoi_ID, Dap_An_ID – PK,FK) – 25 bảng, 33 khóa ngoại. Phản biện nhận xét ERD logic của giảng viên:
  người dùng CHƯA cho sửa các điểm khác (UK kép ngân hàng, UK ThanhVienLop / BaiNop, ràng buộc nghiệp vụ) – chỉ đề xuất.
  CSDL VẬT LÝ LÀM LẠI THEO ERD LOGIC (21/11/2026): docs/csdl-vat-ly.sql (25 bảng, 33 khóa ngoại – đã chạy thử trong tempdb rồi ROLLBACK, không lỗi),
  csdl-vat-ly.png (Khóa | Tên cột | Kiểu | NULL), mo-ta-csdl.html (150 trường). Bỏ TaiKhoanNganHang (gộp vào TaiKhoan), NhanXet tách
  NhanXetBuoi / NhanXetGiaiDoan, thêm PhuHuynh, DapAnDaChon; BaiNop bỏ Diem; CauTraLoi khóa chính kép + Diem; DiemDanh, LienKetHoSo khóa chính kép;
  CauHoi + Diem, Dap_An_Mau; BaiTap + May_Cham; TaiKhoan + Trang_Thai. Ở vật lý có thêm UNIQUE (ThanhVienLop: lớp + hồ sơ; BaiNop: lần giao + thành viên;
  NhanXetBuoi; CauHoi / DapAn thứ tự; LinkLienKet: hồ sơ + loại) và UNIQUE có điều kiện (Ngan_Hang, So_Tai_Khoan). Nguồn gen_vatly.py trong scratchpad.
  Sau đó: DapAnDaChon CHỈ CÒN (Bai_Nop_ID, Dap_An_ID) – bỏ Cau_Hoi_ID vì Dap_An_ID -> Cau_Hoi_ID (khóa chính thừa cột, vi phạm BCNF / 2NF);
  quan hệ BaiNop ||--o{ DapAnDaChon, DapAn ||--o{ DapAnDaChon; ERD khái niệm "chon" là BaiNop }o--o{ DapAn. Vẫn 25 bảng, 33 khóa ngoại.
- [x] 22/11/2026: docs/erd-khai-niem.png – ERD MỨC KHÁI NIỆM (chân chim): 21 thực thể, 29 quan hệ có tên tiếng Việt + bản số, thuộc tính
  (định danh ID gạch chân), KHÔNG khóa ngoại, KHÔNG bảng trung gian, KHÔNG kiểu dữ liệu; 4 N–N vẽ thẳng (thuộc tính quan hệ ở nhãn).
  Nguồn gen_erd_kn.py (đọc bảng + quan hệ từ gen_erd.py) trong scratchpad.
  Sau đó: PHỤ HUYNH = THUỘC TÍNH ĐA TRỊ, PHỨC HỢP của HoSoHocSinh "{Phu_Huynh (Ho_Ten, So_Dien_Thoai)}" (không phải thực thể ở mức khái niệm;
  tách bảng PhuHuynh ở mức logic – 1NF) -> 20 thực thể, 28 quan hệ.
- [x] 23/11/2026: ERD KHÁI NIỆM CHỐT KIỂU CROW'S FOOT (người dùng vẽ bằng draw.io, cô bảo liệt kê thuộc tính trong hộp): docs/erd-khai-niem.drawio
  (mở bằng draw.io để sửa) + docs/erd-khai-niem-drawio.png; nguồn gen_drawio.py trong scratchpad. 15 thực thể, 23 quan hệ; KHÔNG hình thoi,
  KHÔNG khóa ngoại; đa trị ghi 1 dòng "(đa trị)" (Phu_Huynh, Lich_Hoc, Chinh_Sach_Hoc_Phi, Nhan_Xet_Theo_GD, Khoan_Thu) – sang CSDL mới tách bảng;
  N–N có thuộc tính ghi trong ngoặc ở nhãn đường nối. Không trộn Chen + Crow's Foot nữa (bản hình thoi erd-khai-niem-chen.png chỉ còn tham khảo).
  24/11/2026: THÊM TRẠNG THÁI ở mức khái niệm (ERD khái niệm không cần chuẩn hóa – người dùng chốt): LopHoc.Trang_Thai, ThanhVienLop.Trang_Thai,
  BaiNop.Trang_Thai, LinkLienKet.Trang_Thai, HocPhi.Trang_Thai_Thanh_Toan (cùng TaiKhoan / BuoiHoc.Trang_Thai, HocPhi.Trang_Thai_Chot có sẵn). Nguồn gen_drawio.py trong scratchpad.
- [x] 23/11/2026: docs/erd-khai-niem-chen.png – vẽ lại ERD khái niệm kiểu hình thoi + chân chim của người dùng (nguồn gen_erd_chen.py trong scratchpad,
  Chrome headless chụp PNG): Vai trò 1..N; "Tạo" -> "Có" (Hồ sơ – Link), "Truy cập qua" -> "Liên kết qua"; chú thích thêm 0..1, 1..N, đa trị phức hợp.
  Bài tập – Giao bài tập GIỮ 1 – N, KHÔNG có quan hệ "Sao chép từ" (người dùng: sao chép bài khi giao là việc của team dev, không phải của CSDL).
  ERD logic / CSDL vật lý không cần sửa.
  CHỐT BÀI TẬP (23/11/2026, người dùng): CSDL theo "cách 1" – mỗi bài tập lưu 1 lần, các lần giao dùng chung đề (BaiTap 1 – N GiaoBaiTap);
  XÓA BÀI TẬP = XÓA HẾT: xóa luôn các lần giao, bài nộp, câu trả lời, điểm (hộp xác nhận báo trước số bài nộp); KHÔNG thêm cột Da_Xoa (không xóa mềm).
  Tài liệu: xóa thì bỏ khỏi mọi buổi (như code hiện tại).
  docs/csdl-vat-ly.sql: trigger TR_BaiTap_XoaHet (INSTEAD OF DELETE – xóa lần giao, đáp án, câu hỏi rồi bài tập) + ON DELETE CASCADE
  ở BaiNop->GiaoBaiTap, CauTraLoi->BaiNop, DapAnDaChon->CauTraLoi, TaiLieuBuoiHoc->TaiLieu (đã chạy thử ở CSDL tạm SoGiaSu_KiemThu rồi xóa). Code demo vẫn chép bài khi giao (sourceId) và xóa bài trong kho chưa xóa các lần giao – CHƯA sửa theo.
- [x] 22/11/2026: CÂU TRẢ LỜI TỰ LUẬN TỐI ĐA 20.000 KÝ TỰ (người dùng chốt, trước 5.000): assignments.js ANSWER_MAX = 20000, ANSWER_TOO_LONG,
  isAnswerTooLong; KhungLamBai.jsx bỏ maxLength – gõ quá thì ô viền đỏ + "Không được vượt quá 20.000 ký tự" + bộ đếm n/20.000 ngay khi gõ;
  LamBaiTap.jsx validateWork chặn nộp / lưu; hết giờ tự nộp thì cắt còn 20.000 ký tự (cleanEssayAnswers).
  Sơ đồ hoạt động Làm bài tập: docs/hoat-dong-lam-bai-tap.png (nguồn hd-lam-bai.puml trong scratchpad; 2 làn Học sinh | Hệ thống).
  23/11/2026: thêm docs/hoat-dong-chot-hoc-phi.png (chốt 1 học sinh ở Chi tiết học phí) và docs/hoat-dong-xem-bao-cao.png (Trang chủ, bộ lọc
  Kết quả học tập) – 2 làn Gia sư | Hệ thống, nguồn hd-chot-hoc-phi.puml, hd-bao-cao.puml trong scratchpad.
- [x] 22/11/2026: THỜI GIAN LÀM BÀI CHO CẢ BÀI TỰ LUẬN (người dùng chốt; không bắt buộc, 1–180 phút, đặt lúc giao – hộp Giao bài tập, form Sửa bài đã giao):
  assignments.js timeLimitFromForm mọi loại, validateAssignmentForm kiểm tra cả tự luận; HopGiaoBaiTap / FormBaiTap ô Thời gian hiện cho mọi loại
  (Số lần làm bài vẫn chỉ trắc nghiệm); LamBaiTap.jsx timed = có timeLimit: "Bắt đầu làm bài" mới tính giờ, câu trả lời lưu ngay vào lượt làm
  (bảng quizAttempts dùng chung, answers = { questionId: chữ }), hết giờ tự nộp các câu đã gõ, tới hạn nộp trước thì tính không làm;
  BaiTapCuaToi bấm "Bắt đầu làm bài" ghi giờ cho mọi loại. Bài tự luận CÓ GIỜ không sửa được sau khi nộp (canEditSubmission – Claude chọn, đã báo người dùng).
- [x] 22/11/2026: DỮ LIỆU MẪU – lớp c11 Hóa 11 (thầy Nam, theo tháng) chỉ chốt tới 2 tháng trước (demoFee.js OPEN_TWO_MONTHS) để thử chốt gộp
  tháng trước + tháng này (4 em đều mở từ ngày 1 tháng trước, 2 tháng × 1.000.000đ); DATA_VERSION 57. Lớp theo tháng chốt gộp nhiều tháng là ĐÚNG
  nghiệp vụ (người dùng xác nhận: thực tế thu 2 tháng 1 lần, 1 phiếu học phí).
- [x] 22/11/2026: HỌC SINH VẮNG VẪN NHẬN XÉT ĐƯỢC (người dùng chốt – thay quy tắc 25/10/2026): chỉ ô Nhận xét, KHÔNG có Ý thức
  (sessions.js saveSessionLog luôn lưu attitude = null khi vắng, getComment ẩn ý thức khi vắng; NhatKyHocTap.jsx buổi vắng vẫn mở ô nhập,
  cột Ý thức ghi "Vắng"; NhatKyXem.jsx, HopTaiNhanXet.jsx bỏ chữ "Vắng – không nhận xét"). CSDL NhanXetBuoi: Y_Thuc trống khi học sinh vắng.
- [x] 22/11/2026: ĐỔI CHỮ "Máy chấm" -> "CHẤM TỰ ĐỘNG" trên giao diện (FormBaiTap ô tick, LamBaiTap, NoiDungBaiTap, HopChamBai, assignments.js câu lỗi /
  nhãn loại bài) và docs/huong-dan-su-dung.md; CSDL BaiTap.May_Cham -> Cham_Tu_Dong. Biến code content.autoGrade / autoGraded giữ nguyên.
- [x] 22/11/2026: NHẬN XÉT BUỔI = QUAN HỆ N–N BuoiHoc – ThanhVienLop "nhận xét" (Y_Thuc, Noi_Dung, Ngay_Nhan_Xet) ở mức khái niệm (giống điểm danh);
  mức logic / vật lý: bảng NhanXetBuoi KHÓA CHÍNH KÉP (Buoi_Hoc_ID, Thanh_Vien_ID) – bỏ ID và UNIQUE. Giữ nguyên quy tắc vắng thì không nhận xét buổi
  (bài tập của buổi vắng nhận xét qua chấm bài – BaiNop.Nhan_Xet); không gộp vào DiemDanh vì buổi chưa điểm danh vẫn nhận xét được.
  ERD khái niệm 19 thực thể / 27 quan hệ; logic + vật lý 26 bảng, 34 khóa ngoại, 149 trường (SQL chạy thử tempdb, ROLLBACK). Code không đổi.
- [x] 22/11/2026: mo-ta-csdl: TaiKhoan.Mat_Khau = chuỗi băm bcrypt (không lưu mật khẩu gốc; bản demo LocalStorage vẫn lưu chữ thường).
  docs/huong-dan-su-dung.md: hướng dẫn sử dụng cho người dùng (bản sao trên Claude Docs không tự đồng bộ).
- [x] 22/11/2026: CSDL bỏ BaiTap.Ngay_Cap_Nhat (quy tắc: chỉ lưu ngày sửa ở bảng mà người dùng cần biết đã sửa – BaiNop.Ngay_Sua, nhận xét; 150 trường).
- [x] 22/11/2026: CSDL: HocPhi.Trang_Thai đổi tên thành Trang_Thai_Chot (Đã chốt / Đang sửa) để khỏi lẫn với trạng thái thanh toán (suy ra từ KhoanThu, không lưu).
- [x] 22/11/2026: HỒ SƠ HỌC SINH CÓ ĐỊA CHỈ (không bắt buộc, ≤ 200 ký tự): studentProfiles.address (TruongHoSoHocSinh.jsx ô "Địa chỉ" – ẩn ở form rút gọn,
  ChiTietHocSinh.jsx dòng "Địa chỉ"; mẫu p1, p2 có địa chỉ – không đổi DATA_VERSION). CSDL: HoSoHocSinh + Dia_Chi NVARCHAR(200) NULL (151 trường).
- [x] 22/11/2026: CHÍNH SÁCH HỌC PHÍ (người dùng chốt – CSDL ưu tiên 3NF, code sửa theo): bảng feePolicies { id, classId, feeType, feeAmount,
  feeRules, fromDate } (utils/feePolicies.js: policyAt, saveFeePolicy, classPolicies, withFeePolicies – gọi trong storage.js getInitialData + loadDb,
  lớp chưa có chính sách tự tạo 1 từ học phí của lớp, KHÔNG đổi DATA_VERSION). Sửa học phí ở form Sửa lớp -> thêm chính sách áp dụng TỪ HÔM NAY
  (sửa 2 lần cùng ngày thì ghi đè); classes.feeType / feeAmount / feeRules giữ = chính sách đang áp dụng. Tính tiền (fee.js): theo buổi – đơn giá + quy tắc
  vắng theo chính sách NGÀY CỦA BUỔI (sessionRows row.price); theo tháng – phí của chính sách NGÀY ĐẦU MỖI THÁNG; theo khóa – chính sách NGÀY BẮT ĐẦU KỲ
  (kỳ đầu sau khi đổi sang theo khóa cũng tính phí khóa). fee.priceText hiện "150.000đ / 200.000đ" khi đổi giá giữa kỳ (bảng Học phí, Chi tiết, Phiếu).
  ĐỔI HÌNH THỨC chỉ khi đã chốt hết tới hôm qua (fee.js countUnclosedBefore, lỗi ở ô Hình thức). Chi tiết lớp có dòng "Học phí trước đây".
  Nhận xét: học phí / buổi theo chính sách ngày buổi (comments.js). Bản chốt trong code vẫn lưu baseAmount (bộ nhớ đệm – CSDL không lưu).
  CSDL: bảng ChinhSachHocPhi (ID, Lop_Hoc_ID FK, Hinh_Thuc_Hoc_Phi, Muc_Hoc_Phi, Cach_Tinh_Phi_Vang, So_Buoi_Vang_Tinh_Phi, Ngay_Ap_Dung;
  UNIQUE Lop_Hoc_ID + Ngay_Ap_Dung; KHÔNG có Ngay_Ket_Thuc – suy ra từ chính sách kế tiếp), LopHoc bỏ 4 cột học phí, HocPhi bỏ Hoc_Phi_Goc;
  LopHoc ||--|{ ChinhSachHocPhi. ERD 21 thực thể / 29 quan hệ; ERD logic + vật lý 26 bảng, 34 khóa ngoại, 150 trường (SQL chạy thử tempdb, ROLLBACK).
- [x] 21/11/2026: TỰ LUẬN MÁY CHẤM NHIỀU ĐÁP ÁN (người dùng chốt): mỗi câu có answers = 1–5 đáp án được chấp nhận (ESSAY_KEYS_MAX),
  trả lời giống 1 trong các đáp án là đủ điểm câu; câu cũ có chuỗi answer vẫn đọc (assignments.js acceptedAnswers, isAnswerMatch nhận mảng).
  Form: các ô đáp án + "Thêm đáp án" / nút X (SoanNoiDungBaiTap.jsx EssayKeys); hiện "Đáp án: A / B" ở NoiDungBaiTap, XemBaiLam. Không đổi DATA_VERSION.
  ERD / ERD logic / CSDL vật lý sửa cùng lúc (sinh lại bằng gen_erd.py, gen_logic2.py, gen_vatly.py trong scratchpad): BỎ CauHoi.Dap_An_Mau (đáp án tự luận
  lưu ở DapAn, La_Dap_An_Dung = 1); CauTraLoi có lại ID (UNIQUE Bai_Nop_ID + Cau_Hoi_ID); DapAnDaChon = (Cau_Tra_Loi_ID, Dap_An_ID), nối CauTraLoi
  thay BaiNop (ERD khái niệm: CauTraLoi }o--o{ DapAn "chon"); BỎ HocPhi.So_Luong_Tinh_Phi (suy ra từ kỳ + điểm danh; giữ Hoc_Phi_Goc – số chốt cố định).
  Vẫn 25 bảng, 33 khóa ngoại, 148 trường; SQL đã chạy thử trong tempdb rồi ROLLBACK.
- [x] 21/11/2026: XÓA docs/so-do-lop.png, docs/so-do-lop-tong-quan.png (sơ đồ lớp) và docs/dac-ta-10-lam-bai-tap.docx (đặc tả 10.1, 10.2) theo yêu cầu.
  docs/ còn: erd.png, erd-logic.png, csdl-vat-ly.sql / .png, mo-ta-csdl.html, so-do-man-hinh.png. Các dòng nhắc sơ đồ lớp bên dưới chỉ còn là lịch sử.
- [x] 19/11/2026: CSDL SỬA THEO 3NF (giảng viên nhận xét vi phạm 3NF): 23 bảng, 31 khóa ngoại. Bỏ cột suy ra được: HocPhi.Phai_Thu (= gốc + điều chỉnh),
  TaiKhoan.Ma_QR (tự tạo), LopHoc.Trang_Thai (Ngay_Ket_Thuc trống = đang dạy), ThanhVienLop.Trang_Thai (Ngay_Roi_Lop trống = đang học),
  LinkLienKet.Con_Hieu_Luc, TaiLieu.Loai_Tai_Lieu (đuôi tên tệp), NhanXet.Loai_Nhan_Xet (có Buoi_Hoc_ID = nhận xét buổi), BaiNop.Trang_Thai (có Diem = đã chấm),
  BuoiHoc.Lich_Hoc_ID (Lich_Hoc_ID -> Lop_Hoc_ID bắc cầu; giữ Loai_Buoi). Tách TaiKhoanNganHang (Tai_Khoan_ID UNIQUE, UNIQUE(Ngan_Hang, So_Tai_Khoan)).
  Phụ huynh trong HoSoHocSinh GIỮ (mỗi hồ sơ 1 phụ huynh – người dùng xác nhận). Giữ Hoc_Phi_Goc (số chốt cố định), BaiNop.Diem.
  Sơ đồ lớp: thêm lớp TaiKhoanNganHang, các thuộc tính trên ghi dạng dẫn xuất "/".
  ERD (docs/erd.png, chốt 19/11/2026 sau nhiều lần đổi – đã xóa erd-hinh-thoi.png, erd-logic.png và 2 ảnh quy trình BPMN): kiểu CHÂN CHIM,
  mỗi bảng ghi Tên cột | PK / FK / UK (KHÔNG kiểu dữ liệu); QUAN HỆ N–N VẼ THẲNG, CHƯA TÁCH (bản tách 4 bảng trung gian người dùng bảo "ERD không
  phải như vậy") – TaiKhoan–VaiTro, TaiKhoan–LinkLienKet (Ngay_Lien_Ket), TaiLieu–BuoiHoc (Ngay_Gan), BuoiHoc–ThanhVienLop (điểm danh: Trang_Thai,
  Ngay_Diem_Danh), thuộc tính quan hệ ghi trong nhãn. 18 bảng, 27 quan hệ (CauHoi ||--o{ DapAn – câu tự luận không có đáp án). TaiKhoan gộp tài khoản ngân hàng (mỗi gia sư 1 tài khoản; Ngan_Hang +
  So_Tai_Khoan là khóa ứng viên nên vẫn 3NF) + Trang_Thai (Admin khóa); BuoiHoc có Lich_Hoc_ID FK. Bảng trung gian chỉ tách ở CSDL vật lý.
  CSDL vật lý (csdl-vat-ly.sql / .png, mo-ta-csdl.html) CHƯA sửa theo (còn TaiKhoanNganHang, thiếu TaiKhoan.Trang_Thai, BuoiHoc.Lich_Hoc_ID).
  20/11/2026 ERD sửa 3NF theo chấm điểm từng câu: BaiTap + May_Cham; CauHoi + Diem, Dap_An_Mau; CauTraLoi + Diem (chỉ câu tự luận);
  BỎ BaiNop.Diem (= tổng CauTraLoi.Diem, dẫn xuất).
  20/11/2026 (sau, theo định nghĩa 3NF giảng viên dùng: thuộc tính không khóa phụ thuộc TRỰC TIẾP vào khóa chính):
  CauTraLoi bỏ ID, KHÓA CHÍNH KÉP (Bai_Nop_ID, Cau_Hoi_ID) (vì Dap_An_ID -> Cau_Hoi_ID); BuoiHoc BỎ Lich_Hoc_ID (Lich_Hoc_ID -> Lop_Hoc_ID
  bắc cầu), dùng lại Loai_Buoi; BỎ quan hệ LichHoc "sinh" BuoiHoc. ERD: 19 bảng, 27 quan hệ. Cột UNIQUE (Ten_Dang_Nhap, Ngan_Hang + So_Tai_Khoan)
  là khóa ứng viên nên không tính bắc cầu.
  20/11/2026: TaiKhoan – VaiTro là NHIỀU – NHIỀU (người dùng chốt: 1 tài khoản nhiều vai trò; VaiTro: Quản trị viên, Gia sư, Học sinh, Phụ huynh;
  TaiKhoan }o--|{ VaiTro "co" – mỗi tài khoản ≥ 1 vai trò). Đã thử 1 – nhiều (Vai_Tro_ID) rồi bỏ. TaiKhoan đánh dấu UK Ngan_Hang, So_Tai_Khoan.
  ERD có 4 quan hệ N–N chưa tách: TaiKhoan–VaiTro, TaiKhoan–LinkLienKet, TaiLieu–BuoiHoc, BuoiHoc–ThanhVienLop (điểm danh).
  Nguồn gen_erd.py trong scratchpad.
  + docs/erd-logic.png (20/11/2026): ERD MỨC LOGIC từ ERD trên – tách 4 N–N thành TaiKhoanVaiTro, LienKetHoSo, TaiLieuBuoiHoc, DiemDanh
    (khóa chính kép PK,FK + thuộc tính quan hệ); 24 bảng, 32 khóa ngoại = 32 đường nối; cột Khóa | Tên cột, không kiểu dữ liệu (nguồn gen_logic2.py).
  Nguồn sinh (gen_csdl.py, mo_ta.py, so-do-lop.puml) nằm trong scratchpad phiên làm việc, không lưu trong dự án.
- [x] 18/11/2026: CSDL VẬT LÝ (SQL Server) theo ERD người dùng tự vẽ (22 bảng, tên cột kiểu Ho_Ten, PK = ID tự tăng): docs/csdl-vat-ly.sql
  (tạo CSDL SoGiaSu + 22 bảng + 31 khóa ngoại + CHECK / UNIQUE, chạy lại được – xóa bảng cũ của SoGiaSu) và docs/csdl-vat-ly.png (sơ đồ: khóa | tên cột | kiểu | NULL).
  Đã chạy thử trong tempdb rồi ROLLBACK – không lỗi. Đây chỉ là tài liệu thiết kế; ứng dụng vẫn dùng LocalStorage.
  + docs/mo-ta-csdl.html: 22 bảng mô tả theo mẫu người dùng STT | Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả (147 trường; mở bằng Word để dán báo cáo). Ngày giờ dùng DATETIME2(0) (18/11/2026, thay DATETIME). BuoiHoc có Loai_Buoi (Theo lịch / Buổi thêm) + CHECK khớp Lich_Hoc_ID. TaiLieu có Loai_Tai_Lieu VARCHAR(10) (đuôi tệp pdf, docx…). LinkLienKet có Con_Hieu_Luc BIT DEFAULT 1 (link hồ sơ tắt = 0 khi học sinh đã liên kết; link phụ huynh luôn 1). LopHoc KHÔNG có Ngay_Ket_Thuc_Du_Kien trong CSDL (bỏ theo yêu cầu 18/11/2026; form lớp trong code vẫn còn ô này). 18/11/2026: TÊN CỘT / KIỂU THEO BẢNG MÔ TẢ CỦA NGƯỜI DÙNG (ERD sửa theo): Lop_Hoc_ID, Ngay_Dang_Ky, Ma_QR, Truong, So_Buoi_Vang_Tinh_Phi, Ngay_Giao (giữ tên ERD), Thoi_Gian_Lam_Bai, So_Lan_Lam_Bai, Hinh_Thuc...; giữ Thang (NhanXet), Diem 0–10, Email UNIQUE, Ghi_Chu NVARCHAR.
  Khóa chính ghi Kiểu = INT, Ràng buộc = PK, IDENTITY(1,1) (KHÔNG ghi 'INT tự tăng').
- [x] 17/11/2026: BỎ THÔNG BÁO TRONG HỆ THỐNG (chuông) – xem mục "Thông báo trong hệ thống – ĐÃ BỎ".
- [x] 17/11/2026: BỎ SĐT CỦA TÀI KHOẢN, đăng nhập bằng tên đăng nhập hoặc email (xem mục Tài khoản). ERD (docs/erd.png) đổi tên bảng sang tiếng Việt
  giống tên lớp trong sơ đồ lớp (NguoiDung, HoSoHocSinh, LopHoc, ThanhVienLop, BuoiHoc, BaiTap, BaiNop, CauTraLoi, HocPhiKy, KhoanThu...);
  sơ đồ lớp + ERD bỏ soDienThoai / So_dien_thoai của NguoiDung.
  ERD VẼ LẠI HOÀN CHỈNH (17/11/2026, theo khung bản ChatGPT người dùng đưa, đã đối chiếu từng ô trên màn hình): 24 bảng, mỗi bảng 2 cột tên thuộc tính | PK/FK/UK (KHÔNG ghi kiểu dữ liệu varchar/int... – đó là việc của thiết kế CSDL, không phải ERD),
  đường nối có nhãn (quan_ly, gom, sinh, giao_trong...); tên bảng/cột viết liền tiếng Việt (TaiKhoan, MaTaiKhoan...); GiaoBaiTap tách riêng (có MaBuoiHoc),
  học phí: 1 bảng HocPhiKy (18/11/2026 GỘP DotChotHocPhi + ChiTietHocPhi – mỗi dòng 1 học sinh trong lớp × 1 kỳ; chốt cả lớp = tạo nhiều dòng cùng lúc;
  TuNgay/DenNgay, SoLuongTinhPhi, tiền gốc, điều chỉnh + lý do, phải thu, NgayChot, TrangThai Đã chốt/Đang sửa, NgayCapNhat – KHÔNG lưu đơn vị / đơn giá,
  đã có ở LopHoc) -> KhoanThu; bỏ PhamViChot. 18/11/2026 DỌN GỌN: gộp nhận xét buổi + tổng kết tháng thành 1 bảng NhanXet (LoaiNhanXet Buổi/Tháng);
  bỏ cột màn hình không dùng (NgayCap, NgayGan, ThoiGianDiemDanh, BaiTap.NgayCapNhat); tô màu 4 nhóm; 22 bảng, 31 quan hệ;
  có TongKetThang; TaiKhoan có TenDangNhap UK, Email UK, tài khoản ngân hàng; KHÔNG có SĐT tài khoản, trạng thái khóa, môn học.
  (Cũ) ERD làm ĐỘC LẬP với sơ đồ lớp (không cần khớp); ERD có bảng VaiTro + VaiTroNguoiDung (nhiều – nhiều, 1 tài khoản nhiều vai trò) theo yêu cầu người dùng,
  dù code không lưu vai trò (relations.js suy ra); BaiTap tự nối (Bai_goc_ID = bài trong kho của bản đã giao).
- [x] 17/11/2026: BỎ ADMIN (xem mục Actor). docs/ có so-do-lop.png, so-do-lop-tong-quan.png và erd.png (ERD kiểu bảng PK/FK, 4 màu nhóm, chân chim)
  – đều đã bỏ laQuanTri / trangThai / khóa – mở khóa tài khoản. Nguồn .puml chỉ nằm ở thư mục tạm của phiên làm việc, không lưu trong dự án.
- [x] 17/11/2026: BÀI TẬP TỰ LUẬN NHIỀU CÂU: form có "Thêm câu hỏi" / "Xóa câu" (SoanNoiDungBaiTap.jsx EssayEditor), học sinh mỗi câu 1 ô trả lời
  (KhungLamBai.jsx WrittenWork), xem đề / bài làm theo từng câu (NoiDungBaiTap.jsx, XemBaiLam.jsx), AI tự luận đề xuất nhiều câu (ai.js, HopTaoBangAI.jsx);
  chấm vẫn 1 điểm chung. docs/ hiện chỉ còn so-do-lop.png (đầy đủ) + so-do-lop-tong-quan.png – đã xóa các tệp .puml / .iuml / tao-so-do-phan.py.
- [x] 17/11/2026: SƠ ĐỒ LỚP TÁCH NHIỀU HÌNH (bỏ ghi chú trong hình): lớp + quan hệ dùng chung ở docs/so-do-lop-chung.iuml; so-do-lop.png (đầy đủ),
  so-do-lop-tong-quan.png (chỉ tên lớp), so-do-lop-1-lop-hoc.png + so-do-lop-2-bai-tap.png (sinh bằng docs/tao-so-do-phan.py). Sửa lớp thì sửa tệp chung rồi chạy lại.
- [x] 17/11/2026: VIẾT LẠI SƠ ĐỒ LỚP theo code: docs/so-do-lop.puml + so-do-lop.png (PlantUML 1.2024.7, layout smetana) – gom 4 nhóm (Tài khoản và liên kết, Lớp học và buổi học, Bài tập, Học phí);
  BaiTap / BaiNop KẾ THỪA Trắc nghiệm / Tự luận (code lưu chung 1 bảng); CauHoi (0..100) *– DapAn (2..8, laDapAnDung),
  BaiNopTracNghiem *– CauTraLoi (trả lời 1 CauHoi, chọn 0..1 DapAn) – code lưu câu hỏi trong content của bài, câu trả lời trong submissions.answers; ThongBao 1 – nhiều (mỗi người nhận 1 bản, trangLienQuan, taoThongBao / xemThongBao) + ghi chú;
  bỏ VaiTro, BuoiHoc themNoiDung/suaNoiDung/xoaBuoi, NhanXetBuoi/TongKetThang không có xóa, HocPhiKy theo kỳ tuNgay–denNgay.
- [x] 17/11/2026: UC13 tách 13.1 Xem / 13.2 Thêm / 13.3 Sửa / 13.4 Tải nhận xét. Trang Nhận xét GỌN THAO TÁC (NhatKyHocTap.jsx): nút "+ Thêm nhận xét" /
  "Sửa nhận xét" mở ô nhập (đã thử bỏ nút cho bảng luôn nhập được rồi THÊM LẠI theo yêu cầu); Ý thức = 4 nút bấm (Tốt / Khá / Trung bình / Chưa tốt,
  bấm lại để bỏ chọn) thay ô chọn thả xuống; ô đã đổi tô nền vàng; khung "Lưu" dính dưới màn hình (không thay đổi thì bấm là đóng ô nhập).
- [x] 17/11/2026: THÔNG BÁO TRONG HỆ THỐNG – chuông cạnh ô tên (xem mục "Thông báo trong hệ thống"; utils/notifications.js, layout/ChuongThongBao.jsx,
  data/demoThongBao.js, DATA_VERSION 50). Tách UC 7.3 Thêm / 7.4 Sửa nội dung buổi học: nút "Thêm nội dung" (biểu tượng +) / "Sửa nội dung" theo buổi đã có nội dung chưa (NoiDungBuoiHoc.jsx).
- [x] 14/11/2026: Nội dung buổi học: "Giao bài" bấm được cả khi vừa chọn tài liệu / sửa nội dung chưa lưu (trước bị khóa); các thay đổi chưa lưu vẫn giữ.
- [x] 14/11/2026: Cột BTVN của bảng Nhận xét (gia sư + HS/PH) ghi PHẦN TRĂM bài đã làm ("0%", "50%", "100%" – comments.js homeworkStatus doneLabel)
  thay "Đã làm 1/2" / "Chưa làm"; màu giữ nguyên (đủ = xanh, một phần = vàng, 0% quá hạn = đỏ).
- [x] 14/11/2026: Đăng nhập bằng email (ô "Tên đăng nhập, số điện thoại hoặc email"; email mẫu lan.nguyen@gmail.com, thutrang@gmail.com, nam.le@gmail.com);
  câu trang Đăng ký "Tạo tài khoản để quản lý lớp dạy, học sinh và học phí của bạn."; trang Đăng nhập (AuthLayout) viết lại theo chức năng
  ("Công cụ dành cho gia sư tự do. Học sinh và phụ huynh cũng xem được lịch học, bài tập, nhận xét và học phí.");
  ô lọc "Còn hạn và hết hạn" -> "Tất cả hạn nộp" (DanhSachDaGiao.jsx); tài liệu mẫu gắn buổi ĐÚNG MÔN (demoBaiTap.js CLASS_DOC_KEYS);
  TỰ BỔ SUNG DỮ LIỆU MẪU THEO NGÀY: db.demoDate + demoFee.js topUpDemo (gọi trong storage.js loadDb) – sang ngày mới thì điểm danh, nội dung,
  nhận xét mẫu cho buổi đã qua chưa điểm danh của lớp mẫu c1-c13 (lớp người dùng tự tạo không bị đụng) – DATA_VERSION 49.
- [x] 14/11/2026: MỌI TÀI KHOẢN ĐỀU LÀ GIA SƯ: menu Dạy học + Trang chủ luôn hiện (relations.js, UserLayout.jsx, TrangChu.jsx – bỏ chuyển /hoc-tap, /con
  của 05/11/2026); "Học tập của tôi" / "Học tập của con" vẫn theo liên kết của tài khoản.
- [x] 14/11/2026: Chi tiết buổi học BỎ 2 TAB: gia sư (ChiTietBuoiHoc.jsx) – CHỈ CÒN khung Nội dung buổi học; KHÔNG điểm danh ở đây nữa
  (xóa lich-buoi-hoc/DiemDanhBuoi.jsx); sau đó bỏ luôn nút "Điểm danh" và dòng "Buổi học chưa diễn ra..."; nút "Sửa nội dung buổi học" -> "Sửa nội dung".
  Chi tiết lớp nhận ?tab=diem-danh&ngay=<ngày> (mở tab Điểm danh đúng tháng – ChiTietLop.jsx, TabDiemDanhLop initialDate). Trang chủ "n buổi chưa điểm danh" cũng mở thẳng tab này. HS/PH (hoc-tap/XemBuoiHoc.jsx) – "Điểm danh: <trạng thái>" ở hàng nhãn đầu trang, bên dưới là Nội dung buổi học.
- [x] 14/11/2026: Trang Nhận xét (NhatKyHocTap.jsx): BỎ dải chọn học sinh cùng lớp + nút học sinh trước / sau ở thanh trên (chọn ở danh sách bên trái;
  nút "Ẩn danh sách" / "Danh sách học sinh" giữ); dải chuyên cần đổi thành 1 dòng chữ gọn "Chuyên cần: Đã học n/m buổi · Có mặt · Vắng · Tỷ lệ có mặt";
  ô Nội dung bỏ chữ IN HOA, nội dung dài chỉ hiện 3 dòng + "Xem thêm" / "Thu gọn" (nhan-xet/NoiDungRutGon.jsx – dùng cả ở NhatKyXem.jsx).
- [x] 14/11/2026: Bảng Nhận xét (gia sư NhatKyHocTap.jsx + HS/PH NhatKyXem.jsx) có DẢI CHUYÊN CẦN ngay trên bảng (nhan-xet/ChuyenCanThang.jsx,
  comments.js journalAttendance): Số buổi (đã học / cả tháng) · Có mặt · Vắng · Chưa điểm danh · Tỷ lệ có mặt; có trong ảnh "Tải nhận xét".
  Bỏ tiêu đề "Báo cáo thống kê" + dòng mô tả trên Trang chủ. Dữ liệu mẫu (DATA_VERSION 48): demoTutor.js BANK thêm c1, c2, c3, c4, c6 – mọi lớp
  đang dạy có bài tập (rải ở các buổi gần đây), bài nộp, tổng kết tháng trước; demoFee.js TOPICS thêm nội dung buổi cho c7-c10.
- [x] 14/11/2026: Báo cáo thống kê trên Trang chủ BỎ tab "Học phí" và tab "Chuyên cần" (xóa bao-cao/BaoCaoHocPhi.jsx, BaoCaoChuyenCan.jsx)
  – chỉ còn Kết quả học tập, không còn thanh tab (report.js attendanceReport, feeReport giữ cho dashboard.js).
  Trang chủ gia sư 4 THẺ SỐ (KPI – KhoiDayHoc.jsx, 2 cột điện thoại / 4 cột máy tính): Lớp đang dạy · Học sinh (tổng hồ sơ + "n đang học" – dashboard.js profileCount) ·
  Học phí còn nợ (debtTotal các kỳ đã chốt + "n học sinh còn nợ") · Tỷ lệ có mặt tháng này ("n lượt vắng"; chưa điểm danh -> "–"). Tabs.jsx thêm overflow-y-hidden (bỏ thanh cuộn dọc thừa).
- [x] 14/11/2026: Chi tiết lớp BỎ tab "Học phí" (ChiTietLop.jsx) – còn 3 tab Học sinh / Buổi học / Điểm danh; xem học phí ở menu Học phí (lọc lớp).
- [x] 10/11/2026: Nút "Xem / sửa" bài tự luận đã chấm (Chi tiết bài tập) đổi chữ thành "Xem" – vẫn mở hộp chấm, sửa điểm / nhận xét được.
- [x] 10/11/2026: Chi tiết bài tập đã giao – bài TRẮC NGHIỆM: khung "Theo dõi nộp bài" thành BẢNG KẾT QUẢ học sinh × câu hỏi (pages/bai-tap/BangKetQuaTracNghiem.jsx):
  Điểm, Số câu đúng, mỗi câu 1 ô (xanh = đúng, đỏ = sai ghi đáp án đã chọn, "–" bỏ trống; chưa nộp hiện trạng thái), nút "Xem bài làm";
  dòng cuối "Số em làm đúng" từng câu (dưới một nửa tô đỏ); rê chuột vào "Câu n" xem câu hỏi + đáp án đúng. Bài tự luận giữ danh sách cũ.
- [x] 05/11/2026: Tài khoản chỉ là học sinh / phụ huynh (chưa dạy lớp nào) KHÔNG có Trang chủ: menu ẩn mục "Trang chủ" (UserLayout.jsx), vào "/" tự chuyển sang /hoc-tap, chỉ là phụ huynh thì /con (TrangChu.jsx). Tài khoản chưa có quan hệ nào vẫn thấy Trang chủ hướng dẫn Tạo lớp.
- [x] 05/11/2026: Trang chủ gia sư bỏ 2 thẻ số "Buổi học tuần này" và "Học phí tháng này", còn Lớp đang dạy + Học sinh (KhoiDayHoc.jsx; dashboard.js bỏ weekSessionCount).
- [x] 05/11/2026: Xóa thư mục docs/ theo yêu cầu người dùng (6 tệp đặc tả docs/dac-ta/*.html, docs/so-do-lop.puml, so-do-lop.png – chuyển vào Thùng rác); các dòng nhắc docs/ trong tệp này chỉ còn là lịch sử.
- [x] 01/11/2026: Kho Bài tập của thầy Nam (nam.le, u4) thêm 8 bài Hóa chưa giao (data/demoBaiTap.js EXTRA_BANK kb_x8-kb_x15: 5 trắc nghiệm, 3 tự luận – DATA_VERSION 47).
- [x] 01/11/2026: Chi tiết bài tập ĐÃ GIAO (ChiTietBaiTap.jsx) bỏ khung "Nội dung" (đề bài + đáp án đúng); khung Thông tin bài tập làm GỌN: không tiêu đề, hàng badge Trạng thái + Loại bài, lưới 4 cột (2 cột trên điện thoại) nhãn nhỏ ở trên – Buổi học, Hạn nộp, Giao cho, Số lần làm bài, Thời gian, Ngày tạo; Mô tả / Nguồn AI chỉ hiện khi có.
  Bài trong kho vẫn hiện khung Nội dung.
- [x] 31/10/2026: Chi tiết học sinh: link liên kết tài khoản HIỆN LUÔN trong khung "Tài khoản học sinh" + nút "Sao chép link" (bỏ nút
  "Xem link liên kết tài khoản" và hộp xem link); KhungLinkLienKet.jsx để ô link và nút sao chép cùng 1 hàng (cả link phụ huynh).
- [x] 31/10/2026: Tài khoản nhận học phí GỘP vào khung Thông tin cá nhân (ThongTinCaNhan.jsx): chế độ xem hiện mã QR + thông tin TK bên dưới;
  bấm "Chỉnh sửa" sửa luôn 3 ô Ngân hàng / Số TK / Chủ TK, lưu chung nút "Lưu"; để trống cả 3 ô = bỏ tài khoản. Bỏ nút Sửa / Xóa / Thêm tài khoản
  riêng và hộp xác nhận xóa (MaQrNhanHocPhi.jsx: PaymentQrCard -> BankAccountView + BankAccountFields).
- [x] 31/10/2026: Trang chủ gia sư làm lại giao diện theo ảnh mẫu: lời chào "Chào buổi sáng/chiều/tối, <tên>" + ô ngày; THÊM LẠI 4 thẻ số có biểu tượng
  (Lớp đang dạy, Học sinh, Buổi học tuần này, Học phí tháng này – dashboard.js weekSessionCount); Lịch dạy hôm nay dạng giờ | vạch màu | lớp;
  "Việc cần làm" đổi thành "Cần xử lý" – mỗi việc 1 dòng (biểu tượng, số, dòng phụ, mũi tên) bấm đi tới trang xử lý (KhoiDayHoc.jsx, TrangChu.jsx).
- [x] 31/10/2026: Trang Học phí có KHUNG TỔNG QUAN ở đầu (thay tiêu đề – pages/hoc-phi/TongQuanHocPhi.jsx, fee.js tutorFeeOverview):
  Tổng học phí phải thu · Đã nhận · Còn nợ (các kỳ ĐÃ CHỐT) · Thu trong tháng <m> (theo NGÀY THU, nút ◀ ▶ xem tháng trước, không quá tháng này)
  + "Xem các khoản thu tháng m" (ngày, học sinh – bấm mở Chi tiết học phí, lớp, cách đóng, số tiền). Bảng Học phí bên dưới ẩn 3 thẻ số riêng
  (BangHocPhiThang showStats={false}; tab Học phí của Chi tiết lớp – đã bỏ 14/11/2026).
- [x] 31/10/2026: Trang Lớp tôi dạy (DanhSachLop.jsx): bỏ dòng mô tả "Quản lý các lớp bạn đã tạo."
- [x] 31/10/2026: Tab Học sinh của lớp (TabHocSinhLop.jsx) BỎ nút "Link liên kết tài khoản" + dòng gợi ý (link chỉ còn ở Chi tiết học sinh);
  bỏ dòng mô tả dưới tiêu đề trang Học phí (TrangHocPhi.jsx) và trang Bài tập (BaiTapGiaSu.jsx).
- [x] 30/10/2026: Trang Lịch (/lich, TrangLich.jsx): bỏ dòng mô tả dưới tiêu đề ("Lịch dạy, lịch học và lịch của con trên cùng 1 màn hình...");
  dòng ô tick Lịch dạy / Lịch học / Lịch của con GIỮ NGUYÊN.
- [x] 30/10/2026: THÊM LẠI XÓA BUỔI HỌC: nút "Xóa buổi" ở Chi tiết buổi học, CHỈ buổi tự thêm ("Buổi thêm") chưa điểm danh, lớp đang dạy
  (buổi theo lịch cố định vẫn chỉ "Hủy buổi"); hộp "Xóa buổi học <ngày giờ>?" – còn bài tập đã giao thì báo + khóa nút Xóa; xóa thì bỏ tài liệu gắn buổi,
  nhận xét buổi; toast "Đã xóa buổi học", về Chi tiết lớp (sessions.js canDeleteSession, countSessionAssignments, deleteSession;
  ConfirmDialog thêm confirmDisabled; đặc tả 6.2 thêm 7a). Sơ đồ lớp CHƯA thêm lại xoaBuoi().
- [x] 30/10/2026: Nút "XEM" tài liệu (components/common/FilePreview.jsx – ViewFileButton): bấm mở hộp xem ngay trong app – PDF (khung xem),
  ảnh, tệp chữ (.txt), Word .docx (thư viện docx-preview, tải khi cần); định dạng khác báo "Chưa xem trước được" + Tải xuống. Có ở menu Tài liệu,
  Nội dung buổi học (gia sư), tài liệu buổi học của HS/PH (TaiLieuBuoiHoc.jsx), file đề / file bài làm (TepDinhKem.jsx). Modal thêm size 'xl'.
- [x] 30/10/2026: Trang Nhận xét (NhatKyHocTap.jsx): nút ẩn / hiện danh sách học sinh ở đầu thanh trên (ẩn thì bảng rộng hết màn hình);
  danh sách nằm cạnh bảng chỉ từ màn hình xl (nhỏ hơn thì nằm trên); bảng thu hẹp (min 760px, cột Nhận xét 30%).
- [x] 30/10/2026: Nội dung buổi học: nút "Chọn từ Bài tập" đổi chữ thành "Giao bài" (hộp chọn bài: "Giao bài – chọn bài tập"); chức năng giữ nguyên.
- [x] 30/10/2026: BỎ tab "Bài làm của học sinh" (xóa bai-tap/DanhSachBaiLam.jsx; ?tab=bai-lam chuyển sang tab Đã giao): menu Bài tập còn 2 tab
  Bài tập | Đã giao; xem / chấm bài làm ở Đã giao -> Chi tiết bài tập (bảng nộp bài).
- [x] 30/10/2026: Menu Bài tập 3 tab: Bài tập | ĐÃ GIAO (mới – bai-tap/DanhSachDaGiao.jsx, ?tab=da-giao: mọi lần giao, lớp · buổi, hạn nộp,
  "Đã nộp x/y", "Chờ chấm n"; lọc lớp, còn hạn / hết hạn; bấm -> Chi tiết bài tập) | Bài làm của học sinh. GIAO NGAY Ở MENU BÀI TẬP: chi tiết bài trong kho
  có nút "Giao bài" -> hộp Giao bài tập có thêm ô Lớp (lớp đang dạy) + Buổi học (30 ngày trước – 30 ngày tới, mặc định buổi sắp tới) – HopGiaoBaiTap.jsx;
  giao ở Nội dung buổi học vẫn giữ (UC 9.3 có 2 chỗ giao).
- [x] 30/10/2026: Bảng Nhận xét (gia sư NhatKyHocTap.jsx + HS/PH NhatKyXem.jsx): cột "BTVN %" tách thành 2 cột BTVN (Đã làm / Chưa làm,
  nhiều bài "Đã làm 1/2", chưa làm mà quá hạn tô đỏ) + Điểm (TB bài đã chấm, thang 10; đã nộp chưa chấm "Chờ chấm") – comments.js homeworkStatus thay homeworkPercent; đặc tả 14 sửa.
- [x] 29/10/2026: Khung Điều chỉnh BỎ nút "Lưu" riêng: AdjustmentForm chỉ còn ô Số tiền + Lý do (trang cha giữ form, savedAdjustmentForm);
  số hợp lệ được tính thử ngay vào số tiền; bấm "Lưu" của khung chốt (Chi tiết học phí), "Lưu" khi Sửa học phí, hoặc "Lưu" của hộp chốt cả lớp
  mới kiểm tra + lưu điều chỉnh rồi chốt. Đăng ký / Thông tin cá nhân THÊM EMAIL (không bắt buộc, đúng định dạng, không trùng – users[].email,
  validation.js validateEmail; Admin xem ở Chi tiết tài khoản). Hồ sơ học sinh: chữ "Lớp/khối" đổi thành "Lớp".
- [x] 29/10/2026: Chi tiết học phí – chốt 1 học sinh: kỳ tạm tính chỉ hiện nút "Chốt học phí"; bấm mới hiện khung chốt (Chốt tới ngày / tháng
  + khung Điều chỉnh) với "Hủy" / "Lưu" (ChiTietHocPhi.jsx showClosing; đặc tả 11.3 luồng 1a). Đang sửa học phí thì khung này hiện sẵn.
- [x] 29/10/2026: Sơ đồ lớp: LopHoc đổi capNhatLop() -> suaLopHoc() (PNG CHƯA xuất lại).
- [x] 29/10/2026: Điều chỉnh học phí có LẠI LÝ DO và nút "Lưu" (bỏ tự lưu khi gõ): khung "Điều chỉnh – <kỳ>" gồm Số tiền + Lý do,
  bấm "Lưu" mới kiểm tra (có số tiền thì bắt buộc lý do, tối đa 200 ký tự; để trống số tiền = bỏ điều chỉnh); lý do hiện ở chi tiết kỳ, hộp chốt,
  phiếu học phí, hộp xóa (fee.js validateAdjustment(form, …), saveAdjustment(…, form), ADJUST_REASON_MAX; HopHocPhi.jsx; đặc tả 11.3; DATA_VERSION 46).
- [x] 29/10/2026: Đặc tả docs/dac-ta/11-quan-ly-hoc-phi.html: quy tắc chung (luồng kỳ -> tiền gốc -> điều chỉnh -> chốt -> thu, bảng 3 hình thức)
  + bảng đặc tả 11.1 Xem học phí và công nợ, 11.2 Ghi nhận thanh toán, 11.3 Tính học phí (gồm điều chỉnh, sửa học phí), UC17 Theo dõi học phí.
- [x] 29/10/2026: Điểm danh chỉ còn Có mặt / Vắng (sessions.js ATTENDANCE_OPTIONS, isAbsent; fee.js sessionRows; classes.js DEFAULT_FEE_RULES;
  FormLopHoc 1 dòng "Buổi vắng"; DiemDanhBuoi, TabDiemDanhLop 2 nút; báo cáo, tổng quan, nhật ký; mockData / demoFee / demoNam – DATA_VERSION 45).
- [x] 29/10/2026: Học phí 1 luồng chung cho 3 hình thức (chọn kỳ -> tiền gốc -> điều chỉnh -> chốt -> thu): lớp theo tháng chốt 1 hoặc nhiều tháng liền
  (ô "Chốt tới tháng" ở hộp chốt cả lớp và Chi tiết học phí), hiện số buổi đã học; lớp theo khóa 1 kỳ có chốt lại; mọi kỳ lưu fromDate / toDate
  (fee.js, BangHocPhiThang, ChiTietHocPhi, HocPhiTheoKhoa, ChiTietTienThang, PhieuHocPhi, CongNo, report.js, dashboard.js, demoFee.js, mockData – DATA_VERSION 44).
  Bỏ tab "Theo khóa" (lớp theo khóa nằm chung tab Học phí). Sơ đồ lớp HocPhiKy: bỏ thang, tuNgay / denNgay bắt buộc, soBuoiTinhTien, /trangThaiThanhToan (PNG CHƯA xuất lại).
- [x] 27/10/2026: Chữ "Nhật ký học tập" trên giao diện đổi thành "Nhận xét" (khung ở tab Tổng quan của HS/PH, nút "Sửa nhận xét" của gia sư,
  tên ảnh tải về Nhan-xet-...; tên tệp NhatKyHocTap.jsx / NhatKyXem.jsx giữ nguyên). Bảng của HS/PH bỏ dòng tài liệu (xem ở trang buổi học).
- [x] 27/10/2026: Trang Học tập (HS/PH) có 4 tab: Tổng quan | BUỔI HỌC (mới – hoc-tap/TabBuoiHoc.jsx, giống tab Buổi học của gia sư, ?tab=buoi-hoc)
  | Bài tập | Học phí. Trang buổi học của HS/PH (XemBuoiHoc.jsx) giống Chi tiết buổi của gia sư nhưng chỉ xem: 2 tab Điểm danh / Nội dung buổi học
  (mặc định; nội dung đã dạy + tài liệu + BÀI TẬP của buổi kèm trạng thái, điểm – học sinh bấm để làm bài). Đặc tả UC14 thêm 3c.
- [x] 27/10/2026: Nhận xét buổi CHỈ ở Nhật ký học tập: bỏ tab Nhận xét trong Chi tiết buổi (gia sư) và khung nhận xét ở trang buổi học (HS/PH);
  HS/PH xem bảng Nhật ký học tập chỉ xem ở tab Tổng quan (NhatKyXem.jsx). Đặc tả UC14 sửa bước Nhật ký học tập (bước 6), 6a, 6b; đánh lại số luồng 4a, 4b, 4c.
  Sau đó: bỏ luôn khung "Nhận xét của gia sư" ở Tổng quan (progress.js bỏ comments; Lịch học | Kết quả học tập nằm 2 cột);
  bảng Nhật ký chỉ xem có tài liệu của buổi ngay trong cột Nội dung (bấm tên để tải).
- [x] 27/10/2026: Tài liệu mẫu gắn vào buổi học: mỗi lớp 4 buổi đã học gần nhất + 1 buổi sắp tới có 1 tài liệu (data/demoBaiTap.js withSessionDocuments,
  DATA_VERSION 43) – học sinh / phụ huynh xem + tải ở khung "Tài liệu" khi bấm vào buổi học. Dọn chữ "nhận xét giai đoạn" còn sót trong chú thích code;
  sơ đồ lớp: TongKetThang.thang ghi {YYYY-MM, duy nhất trong 1 ThanhVienLop}, đã xuất lại docs/so-do-lop.png.
- [x] 27/10/2026: Học phí lớp theo khóa: bỏ chốt, không theo tháng – tab "Theo khóa" ở trang Học phí (HocPhiTheoKhoa.jsx), Chi tiết học phí 1 khoản
  "Học phí cả khóa" + lịch sử các lần đóng; fee.js isCourse, listCourseFees, validateAdjustment(…, paidAmount).
- [x] 26/10/2026: Trắc nghiệm có thời gian: hết giờ thì tự nộp; tới hạn nộp mà chưa nộp thì không tự nộp, tính là không làm (Quá hạn)
  – LamBaiTap.jsx, assignments.js attemptEndsByTimeLimit; cảnh báo trước khi bắt đầu và đặc tả 10.1 (4a2, 4a4, 4a5) sửa theo.
- [x] 26/10/2026: Bỏ "Cập nhật điểm danh" (UC 8.3): nút điểm danh ở Chi tiết buổi và bảng điểm danh của lớp chỉ ghi "Lưu" (lần đầu hay sửa lại);
  nút cuối form Tạo lớp đổi "Tạo lớp" -> "Lưu".
- [x] 26/10/2026: Form Tạo lớp – phần Học sinh CHỈ chọn hồ sơ có sẵn (bỏ tab "Tạo hồ sơ mới", form rút gọn, validateNewStudent); chưa có hồ sơ thì
  hướng dẫn tạo ở menu Học sinh. Mọi nút "Lưu thay đổi" đổi thành "Lưu" (Sửa lớp, Sửa bài tập đã giao, Thông tin cá nhân).
- [x] 25/10/2026: BỎ XÓA HỒ SƠ HỌC SINH (UC 5.5): gỡ nút "Xóa hồ sơ" + hộp xác nhận ở Chi tiết học sinh, hàm classes.deleteStudentProfile;
  sơ đồ lớp bỏ xoaHoSo(). Nút "Tạo hồ sơ" (trước "Thêm hồ sơ"), nút lưu form sửa hồ sơ là "Lưu".
- [x] 25/10/2026: GỘP TRANG HỌC SINH / PHỤ HUYNH thành 1 trang 3 tab, giao diện thống nhất (pages/hoc-tap/TrangHocTap.jsx, mode student / parent):
  học sinh menu "Học tập của tôi" (/hoc-tap), phụ huynh menu "Học tập của con" (/con, có bộ chọn con). Chọn lớp (ô Lớp khi >= 2 lớp) -> thẻ thông tin lớp
  -> tab Tổng quan (TongQuanHocTap + Các buổi học + Tổng kết tháng) | Bài tập (BaiTapCuaToi / BaiTapCuaCon thành tab, chỉ lớp đang chọn) | Học phí
  (DanhSachHocPhiXem, chỉ lớp đang chọn); trạng thái trên đường dẫn ?con=&lop=&tab=tong-quan|bai-tap|hoc-phi. Xóa LopToiHoc, ChiTietLopToiHoc,
  QuaTrinhHocCuaCon, HocPhiCuaToi, HocPhiCuaCon; đường dẫn cũ /hoc-tap/lop[/:id], /hoc-tap/bai-tap, /hoc-tap/hoc-phi, /con/qua-trinh, /con/bai-tap,
  /con/hoc-phi chuyển sang trang mới (OldLearningRedirect). Giữ /hoc-tap/bai-tap/:id (làm bài), /hoc-tap/buoi/:id, /con/buoi/:id (quay lại đúng lớp).
  Đặc tả UC14 sửa Trigger / Main flow / Alternative / Exception theo giao diện mới.
- [x] 25/10/2026: TRANG CHỦ CHỈ CÒN KHỐI DẠY HỌC (của gia sư): bỏ khối Học tập và Con của tôi (xóa trang-chu/KhoiHocTap.jsx, KhoiConCuaToi.jsx;
  dashboard.js bỏ learningDashboard, childDashboard, upcomingSessions). Học sinh / phụ huynh xem ở menu Học tập / Con của tôi; tài khoản chưa dạy lớp nào
  vào Trang chủ chỉ thấy nút "Xem lớp tôi học" / "Xem quá trình học tập của con".
- [x] 25/10/2026: GỘP BÁO CÁO THỐNG KÊ VÀO TRANG CHỦ: bỏ mục menu "Báo cáo thống kê", /day-hoc/bao-cao chuyển về "/"; khối Dạy học của Trang chủ =
  Lịch dạy hôm nay | Việc cần làm + bên dưới là Báo cáo thống kê đầy đủ (pages/bao-cao/TrangBaoCao.jsx, không còn PageHeader, tải bằng React.lazy
  trong KhoiDayHoc.jsx). Đã thử rồi bỏ 4 thẻ số + 2 biểu đồ CSS riêng của Trang chủ (trùng báo cáo); bỏ 4 ô "Tóm tắt tháng này".
  Đặc tả docs/dac-ta/12-xem-bao-cao-thong-ke.html sửa Trigger / Main flow 1-2 / Non-functional theo Trang chủ.
- [x] 25/10/2026: Thầy Nam (nam.le, u4) có 3 con: Lê Ngọc Na (p4, Toán 6 – cô Lan), thêm Lê Minh Quân (p34, Toán 7 c7 – cô Trang, từ 07/07)
  và Lê Bảo Ngọc (p35, Tiếng Anh 7 c6 – cô Lan, từ 03/08); chưa có tài khoản học sinh; parentLinks l6, l7 (DATA_VERSION 40).
- [x] 25/10/2026: TỔNG QUAN HỌC TẬP cho học sinh (Chi tiết lớp tôi học) và phụ huynh (Quá trình học tập) – UC14 (pages/hoc-tap/TongQuanHocTap.jsx,
  utils/progress.js learningOverview, tính từ ngày vào lớp): 4 thẻ số Chuyên cần (tỷ lệ có mặt, số vắng) · Bài tập (đã nộp / được giao, chưa nộp,
  quá hạn) · Điểm trung bình (xu hướng: 3 bài gần nhất so 3 bài trước, lệch >= 0,5 điểm) · Học phí còn nợ (trạng thái, link chi tiết) + dòng
  phải đóng / đã đóng / còn nợ; khung Lịch học (số buổi đã học, 3 buổi sắp tới) | Nhận xét của gia sư (tổng kết tháng mới nhất, 3 nhận xét buổi gần nhất);
  Kết quả học tập (5 bài chấm gần nhất, thanh điểm). Bên dưới giữ Các buổi học theo tháng + Tổng kết tháng.
- [x] 25/10/2026: Điều chỉnh học phí: BỎ nút "Lưu" và BỎ lý do – ô "Điều chỉnh – <kỳ> (đồng)" gõ số hợp lệ là TỰ LƯU, xóa trắng / 0 = bỏ;
  feeAdjustments không còn reason (DATA_VERSION 38); fee.js validateAdjustment(amountText, baseAmount), saveAdjustment giữ id khi sửa.
  Sơ đồ lớp bỏ lyDoDieuChinh.
- [x] 25/10/2026: Tab "Bài làm của học sinh": file bài làm chỉ tải trong hộp "Chấm bài" (không có nút tải ngoài danh sách); dữ liệu mẫu thêm 13 bài nộp
  bằng file PDF chờ chấm (data/demoBaiTap.js withFileSubmissions: mỗi bài Tự luận đã giao tối đa 2 em, tối đa 6 bài / gia sư; PDF tự tạo,
  chữ không dấu) – DATA_VERSION 37.
- [x] 25/10/2026: BỎ GIAO BÀI RIÊNG CHO TỪNG HỌC SINH: bài luôn giao cho CẢ LỚP (học sinh đang trong lớp lúc giao, chốt danh sách);
  hộp Giao bài tập chỉ ghi "Cả lớp – n học sinh", form Sửa bài đã giao không đổi được người nhận; bỏ lỗi "Vui lòng chọn ít nhất 1 học sinh",
  assignments.studentIdsFromForm; mẫu as6, as8 thành cả lớp (DATA_VERSION 36). Sơ đồ lớp bỏ giaoCho (GiaoBaiTap 0..* – 1..* ThanhVienLop vẫn giữ).
- [x] 25/10/2026: Điều chỉnh học phí CHỈ 1 KHOẢN / KỲ: gia sư nhập tổng số tiền điều chỉnh (số âm là trừ) + lý do; khung "Điều chỉnh – <kỳ>"
  hiện sẵn số đã lưu, nút "Lưu" thay khoản cũ, để trống / 0 = bỏ điều chỉnh (fee.js saveAdjustment, validateAdjustment theo tiền gốc).
  Sơ đồ lớp bỏ lớp DieuChinhHocPhi, HocPhiKy thêm dieuChinh, lyDoDieuChinh.
- [x] 25/10/2026: Mọi hộp xác nhận XÓA (bài tập, tài liệu, buổi học, hồ sơ học sinh, khoản thu, điều chỉnh, tài khoản nhận học phí) chỉ có tiêu đề + nút "Xóa":
  bỏ câu giải thích và nút "Hủy" (ConfirmDialog hideCancel, không truyền message); đóng bằng nút X / Esc. Hộp "Xóa khỏi lớp" giữ nguyên.
  Tiêu đề ghi luôn tên thứ bị xóa: Xóa bài tập "<tên>"?, Xóa tài liệu "<tên>"?, Xóa buổi học <ngày giờ>?, Xóa hồ sơ học sinh <tên>?,
  Xóa khoản thu <số tiền> ngày <ngày>?, Xóa điều chỉnh <số tiền> (<lý do>)?, Xóa tài khoản <ngân hàng> – <số TK>?
  Nút của bài tập ghi rõ "Sửa bài tập" / "Xóa bài tập" (Chi tiết bài tập, Nội dung buổi học, nút xác nhận trong hộp xóa).
- [x] 25/10/2026: Tài khoản ngân hàng nhận học phí (users[].bankAccount = { bankBin, accountNumber, accountName }): gia sư nhập ở khung
  "Tài khoản nhận học phí" trang Thông tin cá nhân (thay tải ảnh QR – bỏ paymentQr); hệ thống TỰ TẠO mã VietQR (utils/bankQr.js, thư viện qrcode);
  Phiếu học phí in mã QR + Ngân hàng / Số TK / Chủ TK; HS/PH thấy ở Học phí của tôi / của con (DATA_VERSION 35).
  Sơ đồ lớp: NhanXet tách thành NhanXetBuoi (yThuc, noiDung) + TongKetThang (thang, noiDung); NguoiDung có nganHang, soTaiKhoan, chuTaiKhoan.
  25/10/2026: VIẾT LẠI TOÀN BỘ docs/so-do-lop.puml theo code: bỏ monHoc, mucPhiRieng, ThongBaoZalo; thêm TaiLieu (kho, BuoiHoc 0..* – 0..* TaiLieu),
  BaiTap (kho, NguoiDung soạn) + GiaoBaiTap (hanNop, giaoCho, soLanLamBai, thoiGianLamBai; BuoiHoc 1 – 0..*; GiaoBaiTap 0..* – 1..* ThanhVienLop "giao cho"),
  HocPhiKy (tháng / đợt, Tạm tính | Đã chốt | Đang sửa; dieuChinh + lyDoDieuChinh – 1 điều chỉnh / kỳ) + KhoanThu. Đã xuất lại docs/so-do-lop.png (PlantUML 1.2024.7, layout smetana).
- [x] 25/10/2026: Chữ "Nhận xét tháng" trên giao diện đổi thành "Tổng kết tháng" (bảng monthComments giữ tên); thêm 16 tài liệu mẫu (tl5-tl20) cho
  cô Lan, thầy Minh, thầy Nam, cô Trang ở menu Tài liệu (DATA_VERSION 34).
- [x] 25/10/2026: Học sinh vắng buổi nào thì không nhận xét buổi đó (tab Nhận xét của buổi, Nhật ký học tập); bỏ nhận xét mẫu n2 (Khang vắng buổi s9).
