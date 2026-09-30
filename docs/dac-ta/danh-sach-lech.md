# Danh sách lệch giữa đặc tả và code

Ghi các chỗ code đang làm khác nghiệp vụ đã chốt (đặc tả viết theo nghiệp vụ). **Không sửa code** theo danh sách này khi chưa được xác nhận.
Phần lớn khác biệt là do bản hiện tại chỉ có front-end (không máy chủ, không kết nối dịch vụ ngoài).

## Lần 1 – UC trọng tâm (docs/dac-ta/trong-tam.html)

| Mã UC | Bước | Đặc tả ghi | Code đang làm | File code liên quan |
|---|---|---|---|---|
| Tất cả | – | Dữ liệu lưu trên máy chủ, mọi thiết bị đăng nhập cùng tài khoản thấy cùng dữ liệu. | Dữ liệu lưu trong trình duyệt (mỗi trình duyệt 1 bản riêng). | src/utils/storage.js, src/context/DataContext.jsx |
| 2.2 | 1–3 | Người nhận mở link trên bất kỳ thiết bị nào, hệ thống kiểm tra link trên máy chủ. | Link chỉ mở đúng khi dùng cùng trình duyệt với gia sư tạo link (dữ liệu không dùng chung giữa các máy). | src/pages/links/JoinLinkPage.jsx, src/utils/inviteLinks.js, src/utils/storage.js |
| 4.1, 6.2, 8.1, 9.1, 9.8, 10.3, 11.1-11.2 | Bước lưu | Không nêu thời gian chờ cố định; yêu cầu hiệu năng ≤ 3 giây. | Có thời gian chờ cố định (khoảng 400 ms) trước khi lưu để hiện trạng thái đang xử lý. | src/utils/auth.js (hàm wait) và các trang gọi wait |
| 6.2, 9.1, 11.1-11.2, 16 | Gửi Zalo | Hệ thống gửi yêu cầu tới Zalo; Zalo gửi thông báo tới SĐT người nhận. | Không kết nối Zalo; chỉ lưu bản ghi vào lịch sử gửi (zaloMessages) và hiện toast. | src/components/common/ZaloComposer.jsx, src/components/common/ZaloSendModal.jsx, src/utils/zalo.js |
| 9.1 (9.2) | 4a2 | Hệ thống phân tích nội dung tài liệu tải lên và chia thành các phần. | Không đọc nội dung tệp; lấy tài liệu mẫu có sẵn theo môn của lớp (Tiếng Anh, Toán, Hóa học). | src/utils/ai.js, src/data/aiSampleDocs.js, src/pages/assignments/AiSuggestModal.jsx |
| 9.1 (9.2) | 4a5 | Hệ thống tạo câu hỏi / thẻ / đề bài từ các phần đã chọn. | Lấy câu từ bộ câu hỏi soạn sẵn theo phần × mức độ × loại bài. | src/utils/ai.js, src/data/aiQuestionBank.js |
| 9.1 (9.2) | 4a2, 4a5 | Không nêu thời gian chờ cố định. | Chờ cố định khi "phân tích" và "đề xuất" để hiện trạng thái đang xử lý. | src/pages/assignments/AiSuggestModal.jsx |
| 9.1 | 2 | Buổi học: buổi chưa hủy của lớp đã chọn (BR-BT-01). | Chỉ liệt kê buổi từ ngày bắt đầu lớp tới hôm nay + 30 ngày. | src/pages/assignments/AssignmentFormPage.jsx |
| 10.3 | 3, 3b | File bài làm tối đa 20 MB (BR-BT-16, MSG-BT-32). | Nhận tối đa 1 MB mỗi tệp, báo MSG-BT-33 (tệp lưu dạng dataUrl trong trình duyệt). | src/utils/files.js |
| 10.3 | NFR | Tải tệp đến 20 MB lên máy chủ. | Tệp được đọc thành dataUrl và lưu cùng dữ liệu trong trình duyệt. | src/utils/files.js, src/utils/storage.js |

## Sau khi xác nhận "Điểm cần xác nhận" lần 1 (29/09/2026)

| Mã UC | Bước | Đặc tả ghi | Code đang làm | File code liên quan |
|---|---|---|---|---|
| 6.2 | 4e | Ngày học mới không được trước hôm nay (MSG-LD-15). | Chỉ chặn ngày trước ngày bắt đầu lớp; vẫn dời được sang ngày đã qua. | src/utils/sessions.js, src/pages/sessions/SessionTimeModal.jsx |
| 9.1 | 3b, 3c | File đính kèm / file đề tối đa 20 MB mỗi tệp (BR-BT-02). | Nhận tối đa 1 MB, báo MSG-BT-33 (tệp > 20 MB báo MSG-BT-32). | src/utils/files.js |
| 9.1 | 1a, 2 | Gắn buổi bằng cách tạo bài từ Chi tiết buổi học (BR-BT-35). | Có làm như vậy, nhưng form vẫn có ô chọn Buổi học (buổi từ ngày bắt đầu lớp tới hôm nay + 30 ngày). | src/pages/assignments/AssignmentFormPage.jsx |
| 16 | 10a | Zalo báo lỗi → không lưu lịch sử tin lỗi, báo MSG-ZL-24. | Không có trường hợp lỗi (không kết nối Zalo, mọi tin đều lưu). | src/components/common/ZaloComposer.jsx, src/utils/zalo.js |

## Lần 2 – Phụ lục UC1-UC7 (docs/dac-ta/phu-luc-1.html)

| Mã UC | Bước | Đặc tả ghi | Code đang làm | File code liên quan |
|---|---|---|---|---|
| 1.1, 1.3, 1.5, 1.6 | NFR | Mật khẩu được mã hóa khi lưu, đăng nhập so với bản đã mã hóa. | Mật khẩu lưu dạng chữ thường trong dữ liệu trình duyệt. | src/data/mockData.js, src/utils/auth.js, src/pages/auth/RegisterPage.jsx, src/pages/account/ChangePasswordPage.jsx |
| 1.5 | 6–7, 5a1 | Hệ thống tạo mã 6 chữ số, gửi yêu cầu tới Dịch vụ SMS; Dịch vụ SMS gửi mã tới SĐT. | Không gửi tin nhắn; mã cố định 123456 (DEMO_OTP). | src/utils/auth.js, src/pages/auth/ForgotPasswordPage.jsx |
| 1.5 | 9a | Gửi lại mã: tạo mã mới, gửi qua Dịch vụ SMS, mã cũ hết tác dụng. | Chỉ hiện thông báo MSG-TK-29, mã vẫn là 123456. | src/pages/auth/ForgotPasswordPage.jsx |
| 3.1 | 5 | Khóa tài khoản kết thúc phiên đăng nhập trên mọi thiết bị. | Chỉ đăng xuất các tab của cùng trình duyệt (dữ liệu không dùng chung giữa các máy). | src/context/AuthContext.jsx, src/utils/storage.js |
| 4.7, 5.4, 6.3, 6.4 | Gửi Zalo | Hệ thống gửi yêu cầu tới Zalo; Zalo gửi thông báo tới SĐT người nhận; Zalo báo lỗi → MSG-ZL-24. | Không kết nối Zalo; chỉ lưu lịch sử gửi (zaloMessages); không có trường hợp lỗi. | src/components/common/ZaloComposer.jsx, src/utils/zalo.js |
| 7.3 | 4a, NFR | Tệp lưu trên máy chủ, mọi định dạng, tối đa 20 MB (MSG-BH-20). | Tệp đọc thành dataUrl lưu trong trình duyệt, tối đa 1 MB, báo MSG-BH-09 (thông báo có chữ "Bản demo"). | src/utils/sessions.js (MAX_DOCUMENT_SIZE), src/pages/sessions/SessionDocuments.jsx |
| 6.4 | 4d | Ngày học bù không được trước hôm nay (MSG-LD-15). | Chỉ chặn ngày trước ngày bắt đầu lớp; vẫn thêm được buổi bù vào ngày đã qua. | src/utils/sessions.js, src/pages/sessions/SessionTimeModal.jsx |
| 1.5 | 10c, 7a | Mã hết hạn sau 15 phút (MSG-TK-33); Dịch vụ SMS báo lỗi → MSG-TK-34. | Mã không hết hạn; không có trường hợp gửi lỗi. | src/pages/auth/ForgotPasswordPage.jsx, src/utils/auth.js |
| 1.5 | 5c | Nhiều phụ huynh đã liên kết có SĐT → người dùng chọn số nhận mã (MSG-TK-35). | Tự gửi tới phụ huynh đầu tiên tìm thấy, không cho chọn. | src/utils/auth.js (findRecoveryPhone), src/pages/auth/ForgotPasswordPage.jsx |

## Sau khi làm thời gian làm bài trắc nghiệm (30/09/2026)

| Mã UC | Bước | Đặc tả ghi | Code đang làm | File code liên quan |
|---|---|---|---|---|
| 10.3 | 3b4, NFR | Hết giờ (hoặc tới hạn nộp) hệ thống tự nộp kể cả khi học sinh đã đóng trang. | Tự nộp khi trang làm bài đang mở; đã đóng trang thì tự nộp ngay lúc học sinh mở lại bài (không có máy chủ chạy ngầm). Giờ bắt đầu và đáp án lưu trong trình duyệt. | src/pages/assignments/DoAssignmentPage.jsx, src/utils/assignments.js |
