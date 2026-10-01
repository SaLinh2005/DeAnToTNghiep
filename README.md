# Sổ Gia Sư – Front-end prototype

Website hỗ trợ gia sư tự do quản lý công việc. Chỉ có Front-end, dữ liệu mẫu lưu trong LocalStorage.

## Cách chạy

1. Cài Node.js bản LTS (https://nodejs.org)
2. Mở terminal tại thư mục này, chạy:

```
npm install
npm run dev
```

3. Mở trình duyệt: http://localhost:5173

## Cấu trúc thư mục

```
src/
  data/mockData.js          Dữ liệu mẫu gốc
  utils/storage.js          Đọc/ghi LocalStorage
  utils/relations.js        Xác định quan hệ: dạy / học / phụ huynh
  context/                  Dữ liệu chung, người dùng hiện tại, thông báo
  components/common/        Nút, hộp thoại, trạng thái trống/lỗi/tải...
  components/layout/        Sidebar, Header, cấu hình menu
  routes/guards.jsx         Kiểm tra quyền vào trang
  pages/                    Các trang
  App.jsx                   Khai báo đường dẫn
```

## Cách thử

Mở http://localhost:5173 → hệ thống tự chuyển về trang **Đăng nhập**. Đăng nhập bằng **tên đăng nhập hoặc số điện thoại** + mật khẩu.

- Mật khẩu mọi tài khoản mẫu: `matkhau123`
- Admin: `admin` / `admin123`
- **Muốn thử đủ chức năng bằng 1 tài khoản: đăng nhập `nam.le` / `matkhau123`** – menu có cả 3 nhóm Dạy học, Học tập, Con của tôi:
  - Dạy học (lớp Hóa 10): lịch dạy, điểm danh buổi 27/09 còn thiếu, chấm bài tự luận Kiệt vừa nộp, bài trắc nghiệm "✨ AI đề xuất",
    học phí tháng 9 (chốt / ghi nhận thanh toán), nhận xét giai đoạn, Gửi qua Zalo, Báo cáo thống kê.
  - Học tập (lớp IELTS của thầy Minh): làm bài trắc nghiệm còn hạn, sửa bài tự luận đã nộp, flashcard đã làm, học phí khóa, nhận xét.
  - Con của tôi (Na – lớp Toán 6 của cô Lan): lịch học, quá trình học tập, bài tập, học phí (tháng 8 đã đóng đủ).

| Tên đăng nhập | SĐT | Họ tên | Quan hệ / tình huống thử |
|---|---|---|---|
| admin | – | Quản trị viên | Admin (mật khẩu `admin123`) |
| lan.nguyen | 0905123456 | Nguyễn Thị Lan | Dạy |
| minh.tran | 0935222333 | Trần Văn Minh | Dạy + Phụ huynh |
| **nam.le** | 0914555666 | Lê Hoàng Nam | **Tài khoản đủ 3 vai trò** – Dạy (lớp Hóa 10) + Học (lớp IELTS) + Phụ huynh (con: Na) |
| giabao2011 | – | Trần Gia Bảo | Học, không có SĐT |
| thuha.pham | 0987111222 | Phạm Thu Hà | Phụ huynh 2 con |
| tuankiet | – | Hoàng Tuấn Kiệt | Học lớp Hóa của thầy Nam (đã liên kết hồ sơ) |
| anhquan | 0903777888 | Đỗ Anh Quân | Chưa có quan hệ; hồ sơ của Quân ở lớp IELTS có link hồ sơ chờ liên kết |
| tung.vo | 0911000111 | Võ Thanh Tùng | Đã bị khóa → không đăng nhập được |

Gợi ý thử:

1. **Đăng nhập** sai mật khẩu, đăng nhập `tung.vo` (bị khóa), đăng nhập bằng SĐT `0905123456`.
2. **Đăng ký** tài khoản mới (SĐT không bắt buộc, thử trùng `lan.nguyen`) → tự về Đăng nhập, điền sẵn tên đăng nhập.
4. **Đăng xuất**: bấm avatar góc trên bên phải → Đăng xuất.
5. **Thông tin cá nhân**: menu bên trái mục "Tài khoản" hoặc menu avatar (Admin cũng có). Hệ thống không có Quên mật khẩu, Đổi mật khẩu.
6. **Lớp học / Hồ sơ học sinh** (GĐ5b): đăng nhập `lan.nguyen` → "Lớp tôi dạy", "Học sinh". Thử tạo lớp Thứ 3 lúc 19:00 → báo trùng lịch với lớp Toán 9.
7. **Liên kết bằng link** (GĐ5b): dán link vào thanh địa chỉ (cùng trình duyệt). Chưa đăng nhập thì đăng nhập xong sẽ quay lại đúng link.

| Link | Loại | Thử với tài khoản | Kết quả mong đợi |
|---|---|---|---|
| `/lien-ket/w3e6r9tb` | Link hồ sơ Đỗ Anh Quân (thầy Minh) | `anhquan` | Xác nhận → menu "Học tập" hiện, thấy lớp IELTS |
| `/lien-ket/k7m2q9ta` | Link lớp Toán 9 (cô Lan) | `anhquan` | Xác nhận → tạo hồ sơ mới với cô Lan, vào lớp |
| `/lien-ket/ph3dag5z` | Link phụ huynh của Nguyễn Hải Đăng | `thuha.pham` | Xác nhận → thêm 1 con |
| `/lien-ket/k7m2q9ta` | Link lớp Toán 9 | `lan.nguyen` / `giabao2011` / `admin` | Bị chặn: gia sư của lớp / đã là học sinh / Admin |
| `/lien-ket/z2n7c5mf` | Link lớp đã kết thúc | bất kỳ | "Link không hợp lệ hoặc đã hết hiệu lực." |

Link thật của từng lớp / hồ sơ xem ở trang chi tiết lớp ("Link tham gia lớp"), tab Học sinh ("Link liên kết tài khoản") và trang chi tiết hồ sơ ("Link cho phụ huynh"). Dữ liệu lưu trong trình duyệt nên link chỉ mở được trên cùng máy, cùng trình duyệt.

8. **Lịch, buổi học, điểm danh** (GĐ5c) – dữ liệu mẫu lấy "hôm nay" là 26/09/2026:
   - `lan.nguyen` → **Lịch dạy**: tuần 21/09 – 27/09; bấm "Tuần sau" thấy buổi 29/09 đã dời sang 30/09.
   - Lớp Toán 9 → tab **Buổi học**: tháng 9 có buổi hủy 10/09, buổi bù 12/09, buổi 24/09 có điểm danh, nhận xét, tài liệu.
   - Buổi Toán 6 sáng 26/09 (hôm nay) chưa điểm danh → mở ra điểm danh, ghi nội dung, nhận xét, tải tài liệu.
   - Buổi sắp tới (vd 01/10) → **Dời buổi** / **Hủy buổi** → hộp Gửi qua Zalo hiện ra.
   - `giabao2011` → **Lớp tôi học**, **Lịch học** (chỉ thấy điểm danh / nhận xét của mình).
   - `thuha.pham` → **Lịch học của con**, **Quá trình học tập** (bộ chọn 2 con: Khang, Vy).
   - `minh.tran` → lớp IELTS có **Link học online** (nút "Vào học online" ở phía học sinh `nam.le`).

9. **Bài tập** (GĐ5d) – hạn nộp của bài còn hạn tính theo ngày chạy thử nên luôn còn hạn. Dữ liệu cũ trong trình duyệt tự nạp lại khi DATA_VERSION tăng (hiện là 14). Bài tập có 3 loại: Trắc nghiệm, Flashcard, Tự luận (Tự luận nhận đề bài và/hoặc file đề; học sinh gõ trả lời và/hoặc tải file bài làm).
   - **Tạo bài tập**: lớp, hạn nộp (7 ngày sau), giao cả lớp đã chọn sẵn; để trống tiêu đề sẽ tự đặt "Bài tập ngày dd/mm"; câu hỏi / đáp án / thẻ trống tự bỏ qua khi lưu.
   - `lan.nguyen` → **Bài tập**: tab Còn hạn / Hết hạn / Nháp, lọc theo lớp, loại bài. Bài "Trình bày lời giải bài toán chuyển động" (hết hạn) có Khang chờ chấm → **Chấm bài**; Đăng quá hạn.
   - Bài "Trắc nghiệm hệ phương trình" → **Nhắc nộp**: Khang gửi SĐT của Khang; Đăng không có SĐT, không có phụ huynh liên kết → báo lỗi. Bài đã có bài nộp: không xóa được, chỉ sửa Tiêu đề / Mô tả / Hạn nộp.
   - Bài nháp "Kiểm tra 15 phút" → **Sửa** → **Giao bài** → hộp Gửi qua Zalo hiện ra.
   - `nam.le` → **Bài tập của tôi** → "Trắc nghiệm thì hiện tại hoàn thành" có thời gian làm bài 15 phút: bấm **Bắt đầu làm bài** → đồng hồ đếm ngược, rời trang không dừng giờ, hết giờ tự nộp. Gia sư đặt số phút ở ô "Thời gian làm bài (phút)" khi tạo bài trắc nghiệm.
   - `nam.le` → **Bài tập của tôi**: bài tự luận "Viết mở bài Writing Task 2" đã nộp, còn hạn, chưa chấm → **Sửa bài nộp**.
   - Flashcard không có hạn nộp: `nam.le` (học sinh lớp IELTS) → bài "Từ vựng Writing Task 2" đã học 2 lần → **Học lại** bao nhiêu lần cũng được.
   - `thuvy` → làm Flashcard (lật thẻ, Đã thuộc / Chưa thuộc, Hoàn thành) và bài tự luận. `minhkhang` → làm Trắc nghiệm (nộp xong thấy điểm và đáp án đúng).
   - `ngocna2013` → bài **Tự luận** "Nộp ảnh bài làm trang 20" có nút tải file đề; tải lên file bài làm PDF / DOCX / XLSX / PPTX / JPG / PNG (bản demo tối đa 1 MB) mà không cần gõ trả lời.
   - `thuha.pham` → **Bài tập của con** (chỉ xem, có điểm và nhận xét).

10. **AI đề xuất bài tập** (GĐ5e – mô phỏng, không gọi API thật):
   - `lan.nguyen` → **Bài tập** → **Tạo bài tập** → chọn lớp Toán 9 → **✨ Tạo bằng AI** → tải 1 tệp PDF / DOCX / TXT bất kỳ (≤ 20 MB) → **Phân tích tài liệu** (hệ thống lấy tài liệu mẫu theo môn của lớp) → chọn phần → chọn mức độ (khung tham khảo gợi ý mức Khó vì điểm TB lớp 8.3) → **Đề xuất** → tick câu muốn lấy → **Thêm vào bài** → sửa rồi Lưu nháp / Giao bài.
   - Thử các loại bài khác: Tự luận điền vào ô đề bài (ô đang có chữ thì hỏi trước khi thay); Flashcard thêm thẻ.
   - Bài nháp "Luyện tập: Hàm số bậc nhất - Dễ" có badge **✨ AI đề xuất** và nhãn **AI** trên từng câu (chỉ gia sư thấy).
   - `minh.tran` (lớp IELTS, môn Tiếng Anh) → tài liệu mẫu "Các thì trong tiếng Anh"; khung tham khảo báo "Chưa đủ dữ liệu".

11. **Học phí** (GĐ5f – không có thanh toán online):
   - `lan.nguyen` → **Học phí**: tháng 09/2026 đều Tạm tính → bấm **Chốt học phí tháng** theo lớp (hiện danh sách số tiền sẽ chốt). Lùi về tháng 06, 07, 08 để xem các tháng đã chốt.
   - Bảo – lớp Toán 8 hè: tháng 06 Đã đóng đủ, tháng 07 Đóng một phần (còn 540.000đ) → **Ghi nhận thanh toán**, **Nhắc học phí qua Zalo**; tháng 08 Chưa đóng → **Mở chốt** (chưa có khoản thu).
   - Na – lớp Toán 6 (theo tháng): tháng 08 có khoản trừ 100.000đ, Đã đóng đủ. Khang – Toán 9 có mức phí riêng 130.000đ/buổi.
   - Chi tiết học phí: **Đặt mức phí riêng**, **Thêm điều chỉnh** (số âm = trừ), bảng điểm danh cho biết buổi nào tính tiền.
   - `nam.le` → lớp Hóa 10: buổi 27/09 chưa điểm danh → cảnh báo, chưa tính tiền; Kiệt vắng không phép lần đầu không tính (lớp "chỉ tính khi vượt 1 buổi").
   - `giabao2011` → **Học phí của tôi**; `thuha.pham`, `nam.le` → **Học phí của con** (chỉ xem, tháng chưa chốt ghi "Tạm tính - có thể thay đổi").

12. **Nhận xét và Gửi qua Zalo** (GĐ5g – Zalo chỉ mô phỏng, gửi một chiều):
   - `lan.nguyen` → **Nhận xét** → tab **Nhật ký học tập**: chọn học sinh bên trái (vd Toán 9 – Bảo), chọn tháng 9/2026 → bảng theo buổi (học phí/buổi, nội dung, BTVN %, ý thức, nhận xét, ghi chú); bút chì để sửa; **Xuất ảnh** (PNG), **Xuất Excel** (CSV).
   - Tab **Danh sách nhận xét**: lọc lớp / học sinh / loại; nhận xét giai đoạn của Bảo có "Đã sửa lúc". Mở 1 nhận xét giai đoạn → **Sửa**, **Gửi qua Zalo**, **Tải nhận xét** (trang in, chọn "Lưu dưới dạng PDF").
   - **Thêm nhận xét giai đoạn** (cũng có ở Chi tiết học sinh, tab Học sinh của lớp): chọn khoảng ngày → khung "Tóm tắt giai đoạn" tự tính điểm danh, bài tập, điểm TB.
   - Nhận xét buổi (Chi tiết buổi 24/09): sửa được, không xóa được (để trống rồi lưu sẽ báo lỗi).
   - **Gửi qua Zalo** → tab Gửi thông báo: chọn mẫu → lớp → đối tượng → tick Học sinh / Phụ huynh → xem trước, ghi chú → Gửi. Tab **Lịch sử gửi**: lọc lớp, mẫu, khoảng ngày; bấm "Xem" để đọc toàn văn.
   - Mọi nút "Gửi qua Zalo" cũ (link, dời / hủy / bù buổi, giao bài, nhắc nộp, nhắc học phí, nhận xét) giờ mở cùng một hộp thoại chọn người nhận.
   - `giabao2011` → Lớp tôi học → Toán 9: phần **Nhận xét giai đoạn**; `minh.tran` → **Quá trình học tập** (xem của con).

13. **Báo cáo thống kê** (GĐ5h):
   - `lan.nguyen` → **Báo cáo thống kê**: tab Chuyên cần / Học phí / Kết quả học tập. Chọn "3 tháng gần nhất" để thấy biểu đồ nhiều tháng (lớp Toán 8 hè tháng 6–8, lớp Toán 6 tháng 8–9, Toán 9 tháng 9).
   - Chọn lớp → chọn học sinh (vd Bảo – Toán 8 hè): bảng chuyển sang chi tiết từng tháng.
   - "Tùy chọn": thử Đến ngày trước Từ ngày, hoặc khoảng hơn 12 tháng để xem báo lỗi.
   - Học sinh có tỷ lệ có mặt dưới 80% được tô đỏ (vd Đăng, Na tháng 9).

14. **Trang chủ** (GĐ4):
   - `lan.nguyen` → khối **Dạy học**: lịch dạy hôm nay, **Việc cần làm** (buổi 26/09 lớp Toán 6 chưa điểm danh, 1 bài chờ chấm, Bảo còn nợ 1.060.000đ), tóm tắt tháng này (khớp trang Báo cáo / Học phí).
   - `nam.le` → 3 khối: Dạy học (lớp Hóa), Học tập (lớp IELTS), Con của tôi (Na). `thuha.pham` → 2 thẻ con Khang, Vy với link đã chọn sẵn đúng con.
   - `anhquan` (chưa có quan hệ) → hướng dẫn Tạo lớp hoặc mở link gia sư gửi.
   - **Tạo lớp**: chỉ cần Tên lớp (mức phí trống = "Chưa thiết lập học phí", lịch cố định được để trống); phần **Học sinh** cuối form chọn hồ sơ có sẵn hoặc tạo hồ sơ mới, bấm Tạo lớp thì thêm luôn vào lớp.
   - `admin` → Tổng quan: thêm thẻ "Đăng ký mới trong 30 ngày" và bảng "Tài khoản mới nhất".
