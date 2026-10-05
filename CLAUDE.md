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
- Mỗi giai đoạn PHẢI cập nhật docs/business-rules.md theo đúng format hiện có:
  bảng BR 4 cột (Mã | Use Case | Quy tắc | Màn hình áp dụng), bảng MSG 4 cột (Mã | Loại | Nội dung | Khi nào hiển thị),
  mục "Trường dữ liệu các form" (Tên trường | Bắt buộc | Kiểu/định dạng | Quy tắc kiểm tra). Nội dung MSG khớp CHÍNH XÁC chữ trên giao diện.

## Công nghệ và cấu trúc

React 18 + Vite 5 + React Router 6 + Tailwind CSS 4 (plugin @tailwindcss/vite) + lucide-react + recharts (biểu đồ, GĐ5h) + html-to-image (Xuất ảnh nhật ký học tập, 01/10/2026). Font Be Vietnam Pro.
Màu: brand-* (xanh bảng đen), chalk-* (vàng phấn), ink, paper – khai báo trong src/index.css.

```
src/data/mockData.js        Mock data gốc (tăng DATA_VERSION khi đổi cấu trúc)
src/data/demoFee.js         Dữ liệu demo học phí theo NGÀY HÔM NAY (DATA_VERSION 17): điểm danh buổi đã qua của lớp đang dạy, chốt tháng trước
                            (trừ lớp c6 Tiếng Anh 7) + thanh toán mẫu (em 1 đóng đủ, em 2 một phần, còn lại nợ); gọi trong storage.js getInitialData
src/data/demoTutor.js       Tài khoản demo 3 vai trò thutrang (u13, DATA_VERSION 18): bài tập, bài nộp, nhận xét buổi / giai đoạn của 4 lớp c7-c10,
                            sinh theo ngày hôm nay (chạy sau withFeeDemo); lớp c7-c10 chốt đủ mọi tháng đã qua
src/data/aiSampleDocs.js    Tài liệu mẫu theo môn cho "Tạo bằng AI" (GĐ5e): Tiếng Anh, Toán, Hóa học
src/data/aiQuestionBank.js  Bộ câu hỏi soạn sẵn theo phần × mức độ × loại bài (GĐ5e)
src/utils/storage.js        LocalStorage
src/utils/relations.js      getRelations(db, userId) -> { tutor, student, parent }; getChildren(db, parentUserId) -> danh sách con
src/utils/format.js         formatDate, todayISO, normalizeText, formatMoney, formatFee, dayLabel, formatSchedule
src/utils/classes.js        Kiểm tra lịch cố định, trùng lịch, trạng thái học sinh trong lớp
src/utils/inviteLinks.js    Link liên kết: tạo mã, tạo link (1 lần), kiểm tra link, xác nhận link, nội dung tin nhắn
src/utils/zalo.js           Gửi Zalo theo mẫu (GĐ5g): 6 mẫu, đối tượng theo mẫu, người nhận, SĐT HS/PH, nội dung tin, bản ghi zaloMessages;
                            gửi tự động autoSendZalo + withZaloSummary, nhắc hạn nộp runDeadlineReminders (01/10/2026)
src/utils/dates.js          Ngày 'YYYY-MM-DD': addDays, startOfWeek, monthRange, formatDayDate...; ngày giờ 'YYYY-MM-DDTHH:mm': nowLocal, formatDateTime
src/utils/sessions.js       Buổi học: suy ra buổi theo lịch, dời/hủy/bù, điểm danh, nhận xét, tài liệu, nội dung Zalo
src/utils/download.js       downloadText (tải tệp .txt về máy)
src/utils/assignments.js    Bài tập (GĐ5d): trạng thái, hạn nộp, kiểm tra form, tự chấm trắc nghiệm, nộp bài, SĐT nhắc nộp, nội dung Zalo
src/utils/files.js          Tệp tải lên của bài tập: kiểm tra định dạng / dung lượng, đọc thành dataUrl
src/utils/fee.js            Học phí (GĐ5f): tính 1 học sinh / 1 lớp / 1 tháng, chốt, kiểm tra form điều chỉnh / thanh toán, nhắc Zalo
src/utils/comments.js       Nhận xét (GĐ5g): tóm tắt giai đoạn, kiểm tra form, lưu nhận xét giai đoạn, danh sách nhận xét
src/utils/report.js         Báo cáo thống kê (GĐ5h): chuyên cần, học phí, kết quả học tập theo phạm vi lớp / học sinh / khoảng thời gian
src/utils/dashboard.js      Trang chủ (GĐ4): gom số liệu khối Dạy học / Học tập / Con của tôi bằng các hàm tính sẵn có
src/utils/ai.js             AI đề xuất (mô phỏng): kiểm tra tài liệu, phân tích theo môn, tham khảo kết quả, sinh đề xuất
src/utils/validation.js     Regex + hàm kiểm tra dùng chung (họ tên, tên đăng nhập, mật khẩu, SĐT, năm sinh, link học online)
src/utils/auth.js           checkLogin, maskPhone, createUser, wait
src/context/                DataContext (db, setDb, resetDb), AuthContext (currentUser, login, logout), ToastContext (showToast)
src/components/common/      Button, LinkButton, Modal, ConfirmDialog, EmptyState, Loading, ErrorState, ErrorBoundary (GĐ6), Badge, Card, PageHeader,
                            FormField, TextInput, PasswordInput, Select, TextArea, Alert, Tabs, InfoRow, CopyButton,
                            ZaloSendModal + ZaloComposer (GĐ5g: chọn người nhận, ghi chú, xem trước, gửi – dùng chung, gửi thủ công),
                            AutoZaloCheckbox (ô "Tự động gửi thông báo qua Zalo")
src/components/layout/      menuConfig.js (menu + phase), Sidebar, Header (menu avatar + Đăng xuất), AppLayout, UserLayout, AdminLayout, AuthLayout
src/routes/guards.jsx       GuestOnly, RequireUser, RequireAdmin, RequireRelation
src/pages/                  Các trang; pages/auth/ (Đăng nhập, Đăng ký); pages/account/ (Thông tin cá nhân – dùng chung cho Admin); pages/classes/, pages/students/, pages/links/ (GĐ5b: link liên kết, trang mở link /lien-ket/:code); pages/sessions/ (GĐ5c: lịch dạy, chi tiết buổi của gia sư); pages/learning/ (GĐ5c: Học tập, Con của tôi); pages/assignments/ (GĐ5d: bài tập của gia sư, học sinh, phụ huynh); pages/fees/ (GĐ5f: học phí); pages/comments/ (GĐ5g: nhận xét); pages/reports/ (GĐ5h: Báo cáo thống kê, tải riêng bằng React.lazy); pages/home/ (GĐ4: các khối Trang chủ); PlaceholderPage cho màn hình chưa làm
docs/business-rules.md      Quy tắc nghiệp vụ BR-xx và thông điệp MSG-xx – cập nhật mỗi giai đoạn
```

Thêm bảng mock mới thì thêm vào initialData, không sửa cấu trúc bảng cũ khi chưa hỏi.

## Use Case

Danh sách UC con RÚT GỌN (01/10/2026) – mỗi UC là 1 mục tiêu trọn vẹn của actor; bước nhỏ / biến thể (xem danh sách, tải,
sửa lại, tìm...) nằm trong Main / Alternative flows. Dùng đúng mã này trong docs/business-rules.md (cột Use Case) và docs/dac-ta/.
- UC1 Quản lý tài khoản cá nhân: 1.1 Đăng ký tài khoản, 1.2 Đăng nhập, 1.3 Đăng xuất, 1.4 Cập nhật thông tin cá nhân
  (KHÔNG có quên mật khẩu, đổi mật khẩu – bỏ 30/09/2026)
- UC2 Xác nhận liên kết (1 UC, gồm xem lời mời; include 1.2 Đăng nhập; 1.1 Đăng ký extend UC2)
- UC3 Quản lý tài khoản người dùng: 3.1 Xem / tìm tài khoản, 3.2 Khóa / Mở khóa tài khoản
- UC4 Quản lý lớp học (05/10/2026 – 4 UC con theo UCD mới): 4.1 Tạo lớp học (5.1 extend), 4.2 Xem lớp học,
  4.3 Cập nhật lớp học (main: sửa thông tin / lịch / học phí; alt: thêm học sinh – chọn hồ sơ có sẵn hoặc tạo mới, gỡ học sinh,
  thêm lại học sinh đã gỡ; 5.1 extend; UC16 extend: đổi lịch cố định), 4.4 Kết thúc / Mở lại lớp học. Đặc tả riêng: docs/dac-ta/UC4.html
- UC5 Quản lý thông tin học sinh: 5.1 Thêm hồ sơ học sinh, 5.2 Xem hồ sơ học sinh, 5.3 Cập nhật hồ sơ, 5.4 Chia sẻ link liên kết (UC16 extend)
- UC6 Quản lý lịch dạy (chỉ thao tác): 6.1 Thay đổi buổi học (gồm dời và hủy buổi), 6.2 Thêm buổi học bù
  (6.1, 6.2 extend UC15 Xem lịch – thao tác từ lịch; UC16 extend 6.1, 6.2)
- UC7 Quản lý buổi học: 7.1 Xem chi tiết buổi học (9.1 extend), 7.2 Cập nhật nội dung và tài liệu buổi học
- UC8 Điểm danh (1 UC; sửa điểm danh là Alternative flow)
- UC9 Quản lý bài tập: 9.1 Tạo bài tập (9.2 extend, UC16 extend; lưu nháp, hoặc bấm "Giao bài" thì thực hiện 9.3), 9.2 Đề xuất bài tập bằng AI,
  9.3 Giao bài tập (giao ngay khi tạo hoặc giao bài nháp; cả lớp / chọn học sinh, chốt danh sách; UC16 extend: thông báo có bài mới),
  9.4 Cập nhật bài tập, 9.5 Xóa bài tập, 9.6 Theo dõi nộp bài (gồm xem danh sách bài, nhắc nộp; UC16 extend: nhắc nộp bài),
  9.7 Chấm và nhận xét bài làm
- UC10 Làm bài tập: 10.1 Làm bài tập (gồm xem danh sách, xem / tải đề, nộp, sửa bài trước hạn khi chưa chấm, học lại flashcard),
  10.2 Xem điểm và nhận xét (học sinh; phụ huynh xem bài tập của con)
- UC11 Quản lý học phí (02/10/2026): 11.1 Xem học phí và công nợ (xem ai còn nợ, bao nhiêu; gồm nhắc học phí; UC16 extend), 11.2 Ghi nhận thanh toán học phí (ghi nhận thanh toán),
  11.3 Tính học phí (đặc tả ghi cách tính theo buổi / tháng / khóa; gồm điều chỉnh – mức phí riêng, cộng / trừ – trước khi chốt, và mở chốt; UC16 extend: nút "Gửi qua Zalo" thông báo số tiền)
- UC12 Xem báo cáo thống kê (1 UC)
- UC13 Đánh giá nhận xét học sinh (1 UC, 1 đặc tả – 02/10/2026): main flow nhận xét theo buổi (nhật ký học tập); nhận xét theo giai đoạn
  (gồm tải phiếu nhận xét) và sửa nhận xét là Alternative flow; UC16 extend UC13
- UC14 Theo dõi quá trình học tập (1 UC – học sinh, phụ huynh)
- UC15 Xem lịch (1 UC – actor Người dùng: gia sư, học sinh, phụ huynh; 1 lịch chung gộp lịch dạy, lịch học, lịch của con – 01/10/2026,
  thay cho 6.1 Xem lịch dạy và UC15 Theo dõi lịch học cũ)
- UC16 Gửi thông báo qua Zalo – extend tới: 4.3, 5.4, 6.1, 6.2, 9.1, 9.3, 9.6, 11.1, 11.3, UC13.
  2 kiểu kích hoạt: theo sự kiện (gửi tự động khi lưu, hoặc gia sư gửi thủ công ngay tại màn hình) và theo thời gian (nhắc hạn nộp 3 giờ trước hạn).
  Không có trang Gửi qua Zalo / Lịch sử gửi riêng.
- UC17 Theo dõi học phí (1 UC – học sinh, phụ huynh: chỉ xem)
Đặc tả: docs/dac-ta/UC4.html (UC4 đủ 4.1–4.4), trong-tam.html (UC2, 4.1, 6.1, UC8, 9.1 gồm 9.2, 9.7, 10.1, 11.1, 11.2, UC16), phu-luc-1.html (UC1–UC7 còn lại),
phu-luc-2.html (UC9–UC17 còn lại, gồm UC13 gộp 1 đặc tả), phu-luc-rut-gon.html (bảng tóm tắt). Sơ đồ: docs/dac-ta/ucd-can-sua.md, docs/ucd/.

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
  - "Trang chủ" gộp các khối theo quan hệ (thứ tự Dạy học -> Học tập -> Con của tôi, GĐ4); "Tài khoản" luôn hiện.
- Quyền: Dạy học chỉ thấy lớp mình tạo; Học tập chỉ thấy dữ liệu của mình; Con của tôi chỉ thấy con đã liên kết. Sai quyền → trang 403.

## Tài khoản

- Đăng ký: bắt buộc Họ tên, Tên đăng nhập (duy nhất), Mật khẩu (≥ 8 ký tự, có chữ và số). SĐT KHÔNG bắt buộc (nếu nhập: 10 số, bắt đầu bằng 0, không trùng). Tài khoản KHÔNG có Email.
- Đăng nhập: tên đăng nhập HOẶC SĐT + mật khẩu. Tài khoản bị khóa không đăng nhập được.
- KHÔNG có Quên mật khẩu và Đổi mật khẩu (bỏ 30/09/2026, không làm nữa; không còn actor Dịch vụ SMS, không cảnh báo khi bỏ trống SĐT).
- Có xem/cập nhật thông tin cá nhân, đăng xuất.
- Admin khóa = khóa toàn bộ tài khoản đó.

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
  + Người mở link phải đăng nhập (hoặc đăng ký rồi đăng nhập) và bấm Xác nhận. Admin không dùng được link.
- Học sinh đã liên kết (hồ sơ có userId) → xem được dữ liệu các lớp đang học của hồ sơ đó. Phụ huynh đã liên kết → xem được dữ liệu của con.
- "Con của tôi": các hồ sơ gắn cùng 1 tài khoản học sinh gộp thành 1 con; hồ sơ chưa có tài khoản thì mỗi hồ sơ là 1 con.
- Học sinh nhỏ có thể không cần tài khoản; phụ huynh theo dõi thay.

## Lớp học và lịch

- Gia sư tạo, xem, sửa, kết thúc lớp, MỞ LẠI lớp đã kết thúc; thêm và gỡ học sinh (gỡ = không xóa cứng).
- KHÔNG có chức năng xóa lớp và xóa hồ sơ học sinh.
- Form lớp: tên, môn, hình thức học phí, mức phí, quy tắc tính phí, ngày bắt đầu, ngày kết thúc dự kiến, LỊCH CỐ ĐỊNH (chọn thứ + giờ cụ thể).
  KHÔNG có loại lớp 1-1/ghép: lớp thêm bao nhiêu học sinh cũng được.
  CHỈ "Tên lớp" bắt buộc (30/09/2026). Mặc định: ngày bắt đầu hôm nay, hình thức Theo buổi. Môn học trống -> null.
  Mức phí trống -> feeAmount null = "Chưa thiết lập học phí", không phát sinh học phí (fee.js). Lịch cố định được 0 dòng ->
  không sinh buổi, "Chưa có lịch cố định"; dòng chưa chọn giờ tự bỏ qua. Quy tắc tính phí khi vắng chỉ với Theo buổi, mỗi loại vắng
  có N riêng, đếm riêng. Lỗi lớp chỉ dùng MSG-LH-01, 02, 06, 09, 10, 30-33 (xem docs/business-rules.md).
  Form TẠO lớp có phần "Học sinh" (không bắt buộc): chọn hồ sơ có sẵn / tạo hồ sơ mới (extend 5.1); chỉ lưu khi bấm "Tạo lớp"
  và lớp hợp lệ, thêm vào lớp giống thêm học sinh ở UC 4.3 (utils/classes.js addMembersToClass). Form SỬA lớp không có phần này.
  Toast "Đã tạo lớp" / "Đã tạo lớp và thêm <n> học sinh" rồi chuyển Chi tiết lớp.
- Link học online (không bắt buộc): gia sư dán link Google Meet/Zoom... khi tạo/sửa lớp, cho học sinh học online. Học sinh/phụ huynh xem link này ở màn hình lớp của mình (GĐ5c).
  Link CHỈ HIỆN dạng chữ + nút "Sao chép link" (components/common/OnlineLinkText.jsx) – KHÔNG bấm mở trang; người dùng tự dán vào trình duyệt.
- Lịch cố định của các lớp ĐANG HOẠT ĐỘNG của cùng 1 gia sư không được trùng giờ → không cho lưu (kiểm tra cả khi mở lại lớp).
- Màn hình LỊCH CHUNG /lich (menu "Lịch" ngay dưới Trang chủ, pages/sessions/SchedulePage.jsx – 01/10/2026): gộp lịch dạy, lịch học,
  lịch của con trên 1 lịch tuần; màu theo vai trò (dạy xanh lá, học xanh dương, mỗi con 1 màu); ô tick bật / tắt từng lịch (chỉ hiện
  vai trò đang có, nhớ trên máy – localStorage 'sogiasu_schedule_filter'); lọc lớp dạy; nút "Thêm buổi học bù" khi có lớp đang dạy.
  Bấm ca dạy -> Chi tiết buổi (điểm danh, dời, hủy); ca học / ca của con -> chỉ xem. Đã bỏ 3 trang Lịch dạy, Lịch học, Lịch học của con
  (đường dẫn cũ chuyển về /lich). (Không thiết lập lịch cố định ở đây.)
  Máy tính dạng lưới tuần giống Google Calendar (điện thoại: danh sách). Ca dạy ghi "Buổi số mấy" (không đánh số buổi hủy).
  Tab Buổi học của lớp và quá trình học sắp xếp thời gian giảm dần.
- Học sinh/Phụ huynh chỉ xem lịch trong phạm vi của mình (có buổi dời/hủy/bù) – trong trang Lịch chung.
- Cách lưu buổi học: buổi theo lịch cố định được TỰ SUY RA (buổi "ảo", id 'v~<lớp>~<ngày>~<giờ>'); chỉ lưu vào bảng sessions khi có thay đổi
  (dời, hủy, điểm danh, nội dung, tài liệu, nhận xét). Buổi học bù luôn lưu (type 'makeup'). Xem utils/sessions.js.
- Dời / hủy: chỉ buổi chưa hủy, chưa điểm danh, lớp đang dạy. Dời / bù không được trùng giờ với buổi khác của gia sư.
  Hủy không hoàn tác. Sau dời / hủy / bù TỰ ĐỘNG gửi Zalo (ô tick mặc định đã tick, bỏ tick thì không gửi) – xem mục Zalo.
  Dời / thêm buổi bù không được vào ngày trước hôm nay (chốt 29/09/2026 – code chưa làm, xem docs/dac-ta/danh-sach-lech.md).

## Buổi học, điểm danh, nhận xét

- Chi tiết buổi: ghi nội dung đã dạy, tải lên/tải xuống/xóa tài liệu, điểm danh, nhận xét theo buổi, bài tập gắn buổi.
- Điểm danh 3 trạng thái: Có mặt / Vắng có phép / Vắng không phép. Gia sư sửa được; HS/PH chỉ xem.
  Chỉ điểm danh / ghi nội dung / nhận xét khi đã tới ngày học; phải điểm danh đủ mọi học sinh mới lưu.
- Tài liệu buổi học: mọi định dạng, tối đa 20 MB/tệp theo nghiệp vụ; bản demo lưu dataUrl trong trình duyệt nên tối đa 1 MB.
- HS/PH chỉ thấy điểm danh và nhận xét của CHÍNH học sinh đó.
- Nhận xét theo buổi và tổng kết theo giai đoạn; gửi qua Zalo hoặc tải về máy.

## Nhận xét (UC13 Đánh giá nhận xét học sinh, GĐ5g)

- Trang /day-hoc/nhan-xet có 2 tab (01/10/2026): "Nhật ký học tập" (mặc định, pages/comments/LearningJournal.jsx) và "Danh sách nhận xét".
  Nhật ký học tập: cột trái học sinh theo lớp (tìm, lọc lớp); bảng 1 học sinh × 1 lớp × 1 tháng, mỗi buổi 1 dòng:
  STT (buổi, giờ, học phí/buổi) | Ngày | Nội dung (đã dạy + BTVN) | BTVN % (tự tính từ bài gắn buổi) | Ý thức | Nhận xét | Ghi chú | Sửa.
  Ý thức (Tốt/Khá/Trung bình/Chưa tốt), Ghi chú lưu thêm ở sessionComments (attitude, note); sửa bằng bút chì (buổi đã tới ngày, lớp đang dạy).
  Xuất ảnh (PNG, html-to-image) và Xuất Excel (CSV). Tính toán ở utils/comments.js (studentJournal, homeworkPercent, journalCsv).

- Trang /day-hoc/nhan-xet (gia sư, chỉ lớp mình dạy): danh sách nhận xét theo buổi và theo giai đoạn; lọc lớp, học sinh, loại.
  Mỗi dòng: học sinh, lớp, loại, thời gian (ngày buổi học hoặc từ ngày - đến ngày), trích nội dung, "Đã sửa lúc..." nếu có.
- Nhận xét giai đoạn (bảng periodComments): nút "Thêm nhận xét giai đoạn" ở trang Nhận xét, Chi tiết học sinh,
  tab Học sinh của Chi tiết lớp. Bắt buộc Lớp, Học sinh (đang trong lớp), Từ ngày, Đến ngày (>= Từ ngày), Nội dung;
  không bắt buộc Điểm mạnh, Cần cải thiện. Khung "Tóm tắt giai đoạn" tự tính theo khoảng ngày: số buổi Có mặt / Vắng có phép /
  Vắng không phép; số bài được giao / đã nộp; điểm TB các bài đã chấm. Lưu xong có nút "Gửi qua Zalo" và "Tải nhận xét".
- Cập nhật: sửa được nhận xét buổi và nhận xét giai đoạn, lưu updatedAt, hiện "Đã sửa lúc <giờ>". KHÔNG có chức năng xóa nhận xét.
- Tải nhận xét: mở trang in (window.print) chỉ gồm phiếu nhận xét (tên gia sư, lớp, học sinh, giai đoạn, tóm tắt,
  nội dung, điểm mạnh, cần cải thiện, ngày lập); CSS @media print ẩn menu và header; hướng dẫn "Chọn 'Lưu dưới dạng PDF' để tải về máy".
- 14.4 Học sinh, phụ huynh xem nhận xét giai đoạn (mới nhất trước, chỉ xem) trong Chi tiết lớp tôi học / Quá trình học tập.
  Phụ huynh có bộ chọn con; học sinh chỉ thấy của mình.

## Bài tập (UC9 Quản lý bài tập, UC10 Làm bài tập)

- Gia sư: tạo, sửa, xóa, giao cả lớp hoặc từng học sinh, theo dõi nộp bài, nhắc nộp, chấm (0–10), nhận xét.
  Danh sách mặc định bài còn hạn; lọc Còn hạn / Hết hạn / Nháp, theo lớp, theo loại bài.
- 3 loại (bỏ "Nộp bằng file", gộp vào Tự luận), mỗi loại có giao diện tạo và làm riêng:
  + Trắc nghiệm: nhiều câu, mỗi câu 2-4 đáp án, đúng 1 đáp án đúng. Hệ thống tự chấm: số câu đúng / tổng câu × 10
    (làm tròn 1 chữ số thập phân). Gia sư sửa được điểm và nhận xét.
  + Tự luận ("Gia sư chấm"): gia sư nhập đề bài và/hoặc tải file đề (ít nhất 1 trong 2). Học sinh gõ trả lời và/hoặc
    tải file bài làm (ít nhất 1 trong 2; PDF, DOCX, XLSX, PPTX, JPG, PNG, tối đa 20 MB; bản demo 1 MB). Chấm 0-10 + nhận xét.
  + Flashcard: bộ thẻ mặt trước/mặt sau. Học sinh lật thẻ, tự đánh dấu Đã thuộc/Chưa thuộc, bấm Hoàn thành.
    Không chấm điểm, ghi nhận tỷ lệ thẻ đã thuộc. Gia sư có thể nhận xét.
    KHÔNG có hạn nộp (dueAt = null, không bao giờ Quá hạn); học sinh bấm "Học lại" bao nhiêu lần cũng được,
    lưu kết quả lần mới nhất + submissions.attempts (số lần học) – BR-BT-36 (01/10/2026).
- Bài tập thuộc 1 lớp; gắn buổi học là tùy chọn. Giao cho cả lớp (các học sinh đang trong lớp LÚC GIAO) hoặc chọn từng học sinh.
- Trạng thái bài: Nháp / Đã giao. Học sinh chỉ thấy bài đã giao cho mình. Quá hạn không nộp được.
- Form Tạo/Sửa bài tập giảm bắt buộc, dùng mặc định: lớp chọn sẵn; tiêu đề trống -> "Bài tập ngày dd/mm"; hạn nộp mặc định
  7 ngày sau (chỉ báo lỗi khi chọn thời điểm đã qua); câu hỏi / đáp án / thẻ trống tự bỏ qua khi lưu; giao cho mặc định Cả lớp.
  Chỉ còn lỗi: tiêu đề > 150 ký tự, hạn nộp đã qua, không còn câu hỏi / thẻ, câu chưa chọn đáp án đúng,
  tự luận thiếu cả đề lẫn file đề, chọn học sinh mà chưa tick, tệp > 20 MB (xem MSG-BT trong docs/business-rules.md).
- Trạng thái của từng học sinh: Chưa nộp / Đã nộp (chờ chấm) / Đã chấm / Quá hạn.
  Trắc nghiệm và Flashcard được hệ thống ghi nhận kết quả ngay khi nộp nên chuyển thẳng sang Đã chấm.
- Sửa bài đã nộp: Trắc nghiệm nộp 1 lần, không sửa được (Flashcard học lại không giới hạn). Tự luận được sửa khi CHƯA ĐẾN HẠN NỘP
  VÀ GIA SƯ CHƯA CHẤM (ghi đè bài cũ, hiện "Đã sửa lúc ...").
- Bài đã có bài nộp: không xóa được; chỉ sửa được Tiêu đề, Mô tả, Hạn nộp. Chưa ai nộp thì sửa và xóa thoải mái.
- Nút tải file đính kèm của đề chỉ hiện khi bài có file đính kèm. File đính kèm của đề tối đa 20 MB/tệp (bản demo 1 MB).
- Gắn buổi: tạo bài từ Chi tiết buổi học (lớp, buổi chọn sẵn).
- Trắc nghiệm có thể đặt Thời gian làm bài (phút); 1-180 phút; học sinh bấm "Bắt đầu làm bài" mới tính giờ (sát hạn nộp thì hiện cảnh báo, không cần xác nhận),
  hết giờ hoặc tới hạn nộp thì tự nộp. Code: assignments.timeLimit (phút | null), bảng quizAttempts
  {assignmentId, studentId, startedAt, startedMs, answers} lưu giờ bắt đầu + đáp án đang chọn (DATA_VERSION 13).
- Nộp xong học sinh thấy điểm; trắc nghiệm thấy đáp án đúng và đáp án đã chọn.
- Nhắc nộp qua Zalo (mô phỏng): mở hộp thoại Gửi qua Zalo dùng chung (mẫu Nhắc nộp bài), chọn gửi học sinh / phụ huynh (thủ công).
  Ngoài ra hệ thống TỰ nhắc hạn nộp khi còn <= 3 giờ (xem mục Zalo). Giao bài thì tự gửi thông báo Giao bài tập.
- Phụ huynh chỉ xem (bộ chọn con). Lớp đã kết thúc: không tạo bài mới, bài cũ chỉ xem (gia sư vẫn chấm được bài đã nộp).

## AI đề xuất bài tập (UC9 – 9.2, GĐ5e)

- AI là một phần của hệ thống (hệ thống tự huấn luyện), KHÔNG phải actor bên ngoài. Front-end chỉ MÔ PHỎNG, không gọi API thật.
- AI nằm NGAY TRONG form Tạo/Sửa bài tập (nút "✨ Tạo bằng AI" ở phần nội dung), không có màn hình riêng.
  Nút chỉ hiện khi đã chọn Lớp và Loại bài; ẩn khi bài đã có bài nộp (nội dung bị khóa).
- Luồng (Modal 3 bước): tải tài liệu (PDF, DOCX, TXT, tối đa 20 MB) → phân tích → chọn phần nội dung → chọn mức độ
  (Dễ / Trung bình / Khó), số câu / số thẻ (1-20) → AI đề xuất → gia sư chọn câu muốn lấy → thêm vào form → chỉnh sửa
  → Lưu nháp / Giao bài. AI KHÔNG tự giao bài. Có khung tham khảo kết quả học tập để gợi ý mức độ.
- Chỉ áp dụng cho 3 loại bài (Trắc nghiệm, Flashcard, Tự luận – AI đề xuất đề bài). Không thêm loại bài mới.
  Không phân tích được tài liệu -> "Chưa hỗ trợ tài liệu này."; tài liệu quá dung lượng -> "Tệp vượt quá 20 MB.".
- Mô phỏng: tài liệu tải lên được "phân tích" bằng cách lấy tài liệu mẫu theo môn của lớp (src/data/aiSampleDocs.js);
  câu hỏi lấy từ bộ câu hỏi soạn sẵn theo từng phần và mức độ (src/data/aiQuestionBank.js). Tệp tải lên không được lưu.
- Câu / thẻ / đề bài thêm từ AI có nhãn nhỏ "AI" trong form; bài có dùng AI lưu aiGenerated = true + aiSource,
  hiện badge "AI đề xuất" ở danh sách và chi tiết bài tập. Chỉ gia sư thấy; học sinh, phụ huynh không thấy.

## Học phí (UC11 Quản lý học phí – gia sư, UC17 Theo dõi học phí – học sinh / phụ huynh)

- Hình thức: theo buổi / theo tháng / theo khóa. Kỳ tính phí THEO THÁNG ('YYYY-MM'). KHÔNG thanh toán online.
- Theo buổi – gia sư TỰ thiết lập cho từng lớp (feeRules):
  - Chỉ tính buổi ĐÃ ĐIỂM DANH trong tháng. Có mặt: luôn tính.
  - Vắng có phép / Vắng không phép: mỗi loại chọn Không tính / Luôn tính / Chỉ tính khi vượt N buổi trong tháng
    (N buổi đầu không tính, từ buổi thứ N+1 trở đi mới tính).
  - Buổi bị hủy: không tính. Buổi bù: tính theo điểm danh như buổi thường.
  - Buổi đã tới ngày mà chưa điểm danh: chưa tính tiền, hiện cảnh báo.
- Theo tháng: mỗi tháng học sinh còn trong lớp tính đủ 1 tháng (kể cả vào giữa tháng); vắng không tự trừ.
- Theo khóa: tính 1 lần vào tháng học sinh vào lớp; đóng nhiều đợt được (ghi nhận nhiều khoản thu cho tháng đó).
- Gỡ khỏi lớp / kết thúc lớp: không phát sinh học phí từ tháng sau thời điểm đó (classMembers thêm removedAt).
  Mở lại lớp / thêm lại học sinh thì tính tiếp.
- Mức phí riêng từng học sinh (classMembers.customFee) thay mức phí lớp, chỉ ảnh hưởng các tháng chưa chốt.
  Lớp theo khóa, học sinh vào giữa khóa: gia sư tự đặt mức phí riêng (hệ thống không tự giảm).
  Điều chỉnh cộng / trừ theo tháng (feeAdjustments), bắt buộc lý do.
- Chốt học phí tháng (feeClosings), gia sư chốt theo lớp:
  - Chưa chốt = Tạm tính (tính trực tiếp từ điểm danh, mức phí, điều chỉnh).
  - Chốt = lưu cố định số tiền; sửa điểm danh hoặc mức phí sau đó KHÔNG làm đổi tháng đã chốt.
  - Chỉ ghi nhận thanh toán cho tháng đã chốt. Mở chốt được khi tháng đó chưa có khoản thu nào.
- Thanh toán (payments): nhiều lần, mỗi lần > 0 và không vượt số còn nợ của tháng. Nhập nhầm thì xóa (có xác nhận).
- Trạng thái mỗi học sinh / lớp / tháng: Tạm tính / Chưa đóng / Đóng một phần / Đã đóng đủ.
- Gia sư theo dõi công nợ, nhắc học phí qua Zalo (tháng đã chốt còn nợ). Học sinh, phụ huynh chỉ xem.
  Thông báo học phí (02/10/2026): tháng đã chốt còn nợ có nút "Gửi qua Zalo" (trang Học phí theo lớp, Chi tiết học phí 1 học sinh),
  bấm là GỬI NGAY, KHÔNG mở hộp thoại (utils/zalo.js sendFeeNotice): SĐT phụ huynh, không có thì học sinh, kèm QR; toast MSG-HP-48.
  Chốt xong KHÔNG mở hộp nào (BR-HP-14, BR-HP-20).
- Mã QR nhận học phí (01/10/2026): mỗi gia sư 1 mã QR dùng chung mọi lớp, lưu users[].paymentQr = { dataUrl, name, uploadedAt } | null
  (pages/fees/PaymentQr.jsx). Gia sư tải / đổi / xóa ở khung "Mã QR nhận học phí" trang Học phí (ảnh PNG, JPG, bản demo ≤ 1 MB).
  HS/PH thấy mã QR của gia sư các lớp đang học ở Học phí của tôi / của con. Tin Zalo Nhắc học phí tự kèm ảnh QR (zaloMessages.withQr).
- Tin Zalo Nhắc học phí theo mẫu nhiều dòng (MSG-ZL-14), gửi học sinh hay phụ huynh đều chung 1 câu, KHÔNG có hạn thanh toán:
  "[Sổ Gia Sư] / Chào anh/chị, học phí tháng mm/yyyy của bé <tên> – lớp <lớp>: / 💰 Học phí / 💵 Đã đóng / 📌 Còn lại /
  Anh/chị sắp xếp thanh toán giúp em nhé. Cảm ơn anh/chị ạ!" (+ dòng quét mã QR nếu có, + Ghi chú nếu có).

## Gửi thông báo qua Zalo (UC16, GĐ5g) và báo cáo

- Chỉ MÔ PHỎNG gửi MỘT CHIỀU theo mẫu: không có ô chat, không có phản hồi.
- 6 mẫu: Thay đổi lịch học / Giao bài tập / Nhắc nộp bài / Nhắc học phí / Gửi nhận xét / Link liên kết.
- KHÔNG có trang "Gửi qua Zalo" riêng, KHÔNG có màn hình Lịch sử gửi (bỏ 01/10/2026): gửi ngay tại màn hình chức năng
  (tự động khi lưu, hoặc hộp Gửi qua Zalo mở tại chỗ). Tin vẫn ghi vào zaloMessages nhưng không hiển thị.
- Hộp Gửi qua Zalo (ZaloSendModal + ZaloComposer, 1 màn hình): chọn người nhận (mỗi em ô "Học sinh" / "Phụ huynh", SĐT đã che,
  không có SĐT thì "Không có SĐT" và không tick được, nút chọn tất cả), ô "Ghi chú thêm" (≤ 200 ký tự), xem trước nội dung đã điền
  thông tin thật; "Gửi qua Zalo": lưu mỗi người nhận 1 dòng zaloMessages, toast "Đã gửi X thông báo qua Zalo"; học sinh không có SĐT thì liệt kê tên.
  SĐT học sinh: hồ sơ -> tài khoản đã liên kết. SĐT phụ huynh: tài khoản phụ huynh đã liên kết -> SĐT phụ huynh trong hồ sơ.
- zaloMessages: {id, tutorId, classId, template, toName, toPhone, recipientType: 'student' | 'parent', content, sentAt,
  mode: 'auto' | 'manual', status: 'sent' | 'no_phone'} (tin cũ thiếu mode/status = Thủ công, Đã gửi).
- GỬI TỰ ĐỘNG (01/10/2026) – "gửi" = ghi zaloMessages, không gửi tin thật:
  + Theo sự kiện, khi gia sư lưu thành công: dời / hủy buổi (6.1), thêm buổi bù (6.2) -> học sinh đang trong lớp + phụ huynh;
    sửa lịch cố định của lớp đang dạy (4.3, chỉ khi lịch đổi) -> học sinh đang trong lớp + phụ huynh, nội dung lịch mới + ngày áp dụng (hôm nay);
    giao bài (9.1 bấm "Giao bài", 9.3 giao bài nháp) -> học sinh được giao + phụ huynh, nội dung tên bài, lớp, hạn nộp.
  + Mỗi form có ô tick "Tự động gửi thông báo qua Zalo" MẶC ĐỊNH ĐÃ TICK; bỏ tick thì không gửi. KHÔNG mở hộp Gửi qua Zalo nữa.
    Toast gộp "<thông báo thành công>. Đã gửi Zalo tới <n> người[, <m> người không có SĐT]." (MSG-ZL-25).
  + SĐT: học sinh = SĐT hồ sơ -> tài khoản; phụ huynh = tài khoản phụ huynh đã liên kết -> SĐT phụ huynh trong hồ sơ
    (phụ huynh chỉ tính khi hồ sơ có phụ huynh). Không có SĐT: bỏ qua, ghi lịch sử trạng thái "Không có SĐT".
  + Theo thời gian – nhắc hạn nộp: bài đã giao, lớp đang dạy, học sinh CHƯA NỘP, còn <= 3 giờ tới hạn (chưa quá hạn) -> học sinh + phụ huynh,
    mẫu "Nhắc hạn nộp (tự động)"; mỗi học sinh 1 lần / bài (bảng deadlineReminders {assignmentId, studentId, sentAt});
    bài giao khi đã còn < 3 giờ (assignments.assignedAt) thì không nhắc. Hệ thống thật dùng bộ hẹn giờ ở Backend, bản Front-end
    mô phỏng: DataContext chạy kiểm tra khi mở web và mỗi 60 giây. Dữ liệu mẫu (nạp / đặt lại) có bài as_demo_deadline hạn = bây giờ + 2 giờ.
- GỬI THỦ CÔNG (giữ hộp Gửi qua Zalo dùng chung ZaloSendModal – chọn người nhận + xem trước + ghi chú):
  gửi nhận xét (UC13), chia sẻ link liên kết (5.4), "Nhắc nộp" / "Nhắc tất cả chưa nộp" (9.6), nút "Gửi qua Zalo" ở Chi tiết bài tập
  – điền sẵn mẫu và đối tượng.
  Link của 1 hồ sơ (khu vực link ở hồ sơ) cho nhập thêm "SĐT khác".
- Thông báo học phí: nút "Gửi qua Zalo" gửi ngay (không hộp thoại), SĐT phụ huynh, không có thì SĐT học sinh. Zalo báo lỗi → báo ngắn "Gửi thất bại cho: ..." (MSG-ZL-24).
- Không có Zalo: nút "Sao chép link" để gia sư tự gửi qua Messenger, SMS... Chưa đăng nhập mà mở link → đăng nhập/đăng ký xong quay lại đúng link.

## Báo cáo thống kê (UC12 Xem báo cáo thống kê, GĐ5h)

- Trang /day-hoc/bao-cao: chỉ gia sư, chỉ số liệu các lớp mình dạy. Biểu đồ vẽ bằng recharts. Tính toán ở src/utils/report.js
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
  6,5 đến < 8 / >= 8); bảng theo học sinh có tỷ lệ hoàn thành flashcard. Flashcard không tính vào điểm trung bình.
- Chọn 1 học sinh: cả 3 tab chỉ tính của học sinh đó; bảng hiện chi tiết từng tháng thay cho danh sách học sinh.
- Không có dữ liệu: EmptyState "Không có dữ liệu trong khoảng thời gian này". Tiền dạng 1.200.000đ; phần trăm làm tròn 1 chữ số.

## Ngoài phạm vi (không làm)

Backend/API/DB thật, thanh toán online, chat hai chiều, video call/dạy online, marketplace tìm gia sư, mạng xã hội học tập, đánh giá/xếp hạng gia sư, phụ huynh tạo tài khoản cho con.

## UI/UX

Hiện đại, sạch, responsive (≥ 360px, điện thoại và máy tính). Form có validation. Có Loading, Empty, Error, Success (toast), Confirm Dialog khi cần. Mock data nhất quán giữa các màn hình.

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
- [x] 05/10/2026: Đặc tả UC4 theo UCD mới (4.1 Tạo, 4.2 Xem, 4.3 Cập nhật gồm thêm / gỡ / thêm lại học sinh, 4.4 Kết thúc / Mở lại) – docs/dac-ta/UC4.html; chỉ tài liệu.
- [x] 02/10/2026: Tài khoản demo 3 vai trò thutrang / matkhau123 (Đặng Thu Trang, u13): dạy 4 lớp c7-c10 từ tháng 7 (8 học sinh p14-p21),
  học IELTS lớp c3 (hồ sơ p22), phụ huynh của Đặng Minh Khôi (p23, lớp Hóa c4); data/demoTutor.js (DATA_VERSION 18). Nút "Ghi nhận thanh toán" ngay trên dòng còn nợ ở bảng Học phí.
- [x] 02/10/2026: Dữ liệu demo học phí: lớp c6 Tiếng Anh 7 - Nhóm chiều (cô Lan, 4 học sinh p10-p13, Khánh Linh không có SĐT), data/demoFee.js (DATA_VERSION 17).
- [x] 02/10/2026: Học phí: nút "Gửi qua Zalo" gửi ngay thông báo số tiền (bỏ hộp Gửi qua Zalo ở học phí, chốt xong không mở hộp); đặc tả 11.3 ghi cách tính.
- [x] 01/10/2026: Bỏ trang "Gửi qua Zalo" riêng (tab Gửi thông báo + Lịch sử gửi, mục menu, pages/zalo/): gửi ngay tại màn hình chức năng; không hiển thị lịch sử gửi.
