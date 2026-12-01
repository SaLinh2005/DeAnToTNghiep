// =====================================================================
// MOCK DATA GỐC
// Dữ liệu này dùng chung cho mọi màn hình.
// Khi chạy lần đầu, dữ liệu được copy vào LocalStorage.
// Muốn quay về dữ liệu ban đầu: xóa khóa "sogiasu_db" trong LocalStorage
// (DevTools > Application > Local Storage) rồi tải lại trang.
//
// Các giai đoạn sau sẽ bổ sung thêm: học phí, nhận xét tháng...
// (thêm bảng mới, không sửa cấu trúc bảng cũ).
// =====================================================================

import { todayISO } from '../utils/format'
import { addDays, weekDayOf } from '../utils/dates'

// Tăng số này khi đổi cấu trúc dữ liệu để LocalStorage tự nạp lại dữ liệu mới
export const DATA_VERSION = 57 // 57: lớp c11 Hóa 11 (thầy Nam, theo tháng) để mở tháng trước + tháng này – thử chốt gộp 2 tháng (22/11/2026); 56: Nhận xét giai đoạn (periodComments: từ ngày – đến ngày) thay Tổng kết tháng (monthComments chuyển thành giai đoạn trọn tháng khi nạp – 20/11/2026); 55: hồ sơ học sinh có NHIỀU phụ huynh – studentProfiles.parents [{ id, name, phone }] thay parentName / parentPhone (20/11/2026); 54: làm lại Admin – tài khoản quản trị u1 (isAdmin), khóa tài khoản (users.status 'locked'), tài khoản mẫu bị khóa u11 (19/11/2026); 53: bỏ thông báo trong hệ thống (bảng notifications, chuông, data/demoThongBao.js – 17/11/2026); 52: bỏ SĐT của tài khoản (users.phone), đăng nhập bằng tên đăng nhập hoặc email (17/11/2026); 51: bỏ Admin – xóa tài khoản admin u1, tài khoản bị khóa u11, trường isAdmin / status của users (17/11/2026); 50: bảng notifications – chuông thông báo cho học sinh / phụ huynh + thông báo mẫu (data/demoThongBao.js – 17/11/2026); 49: tài liệu mẫu gắn buổi đúng môn của lớp, email mẫu cho lan.nguyen / thutrang / nam.le (đăng nhập bằng email), db.demoDate để tự bổ sung điểm danh / nhận xét mẫu theo ngày (14/11/2026); 48: bài tập, bài nộp, tổng kết tháng mẫu cho mọi lớp đang dạy (demoTutor.js BANK thêm c1-c4, c6), sinh lại theo ngày hôm nay (14/11/2026); 47: thêm 8 bài Hóa chưa giao vào kho Bài tập của thầy Nam (kb_x8-kb_x15 – 01/11/2026); 46: điều chỉnh học phí có lại lý do (feeAdjustments.reason – 29/10/2026); 45: điểm danh chỉ còn Có mặt / Vắng ('absent'), feeRules chỉ còn absent (29/10/2026); 44: học phí mọi hình thức theo kỳ fromDate – toDate, lớp theo tháng chốt 1 hoặc nhiều tháng, lớp theo khóa chốt 1 kỳ cả khóa (29/10/2026); 43: tài liệu mẫu gắn vào 4 buổi đã học gần nhất + 1 buổi sắp tới của mỗi lớp (data/demoBaiTap.js withSessionDocuments – 27/10/2026); 42: thầy Nam (u4) học thêm lớp c9 (cô Trang) và c1 (cô Lan) – hồ sơ p36, p37 (26/10/2026); 41: thêm 7 bài mẫu chưa giao vào kho Bài tập (thầy Minh, cô Lan – 26/10/2026); 40: thêm 2 con của thầy Nam – Lê Minh Quân (p34, c7) và Lê Bảo Ngọc (p35, c6) (25/10/2026); 39: bài demo sắp hết hạn không bị thêm bài nộp file (25/10/2026); 38: điều chỉnh học phí bỏ lý do (feeAdjustments không còn reason – 25/10/2026); 37: bài nộp mẫu bằng file PDF (data/demoBaiTap.js withFileSubmissions – 25/10/2026); 36: bỏ giao bài cho từng học sinh – bài as6, as8 thành cả lớp (25/10/2026); 35: tài khoản ngân hàng nhận học phí users[].bankAccount, mã QR tự tạo (thay paymentQr – 25/10/2026); 34: thêm 16 tài liệu mẫu ở menu Tài liệu (25/10/2026); 33: menu Bài tập là kho (bài chưa gắn lớp), bài đã giao bắt buộc gắn buổi (data/demoBaiTap.js); nhận xét tháng monthComments thay nhận xét giai đoạn periodComments; bỏ môn học của lớp (24/10/2026); 32: menu Tài liệu của gia sư (bảng documents; sessionDocuments chỉ còn trỏ tới documentId – 24/10/2026); 31: nhận xét buổi mẫu cho lớp c1-c6 (data/demoFee.js – 22/10/2026); 30: bỏ Mở chốt, thay bằng Sửa học phí (feeClosings.editingAt, updatedAt; bỏ reopenedAt – 22/10/2026); 29: bỏ mức phí riêng (classMembers.customFee luôn null – 22/10/2026); 28: lớp theo buổi chốt học phí theo ĐỢT từ ngày – đến ngày (feeClosings / feeAdjustments / payments có fromDate, toDate – 22/10/2026); 27: bỏ gửi thông báo Zalo (zaloMessages, deadlineReminders – 21/10/2026); 26: bỏ Thư viện (libraryDocuments, libraryAssignments – 21/10/2026); 25: 3 lớp thêm của thầy Nam (data/demoNam.js), mở chốt giữ bản chốt (feeClosings.reopenedAt); 24: bỏ Flashcard, trắc nghiệm không có nhận xét; 23: bỏ loại bài Tổng hợp, bỏ trang Bài tập (menu); 22: trắc nghiệm làm nhiều lần (assignments.maxAttempts); 21: thêm tài liệu, bài tập mẫu trong thư viện; 20: bài tập trong thư viện libraryAssignments, bỏ chữ "học bù"; 15: bỏ link lớp (type 'class'); 16: Zalo gửi tự động, bảng deadlineReminders; 17: lớp c6 + dữ liệu học phí demo theo ngày hiện tại; 18: tài khoản demo 3 vai trò thutrang (u13); 19: thư viện libraryDocuments

// ---------------------------------------------------------------------
// 1. TÀI KHOẢN
// - Mật khẩu để dạng chữ thường vì đây là prototype Front-end.
//   (Yêu cầu bcrypt thuộc về Backend, không làm ở đây.)
// - 17/11/2026: tài khoản KHÔNG có SĐT (đăng nhập bằng tên đăng nhập hoặc email); email không bắt buộc.
// - 19/11/2026: LÀM LẠI ADMIN (theo yêu cầu giảng viên): tài khoản quản trị riêng u1 (isAdmin: true) – không dạy / học;
//   status 'locked' = tài khoản bị khóa (không có trường status = đang hoạt động); u11 là tài khoản mẫu đã bị khóa.
// ---------------------------------------------------------------------
const users = [
  // Quản trị viên (19/11/2026): đăng nhập admin / admin123, vào thẳng trang Quản trị
  { id: 'u1', fullName: 'Quản trị viên', username: 'admin', email: 'admin@sogiasu.vn', password: 'admin123', createdAt: '2026-05-01', isAdmin: true },

  // Chỉ là Gia sư
  { id: 'u2', fullName: 'Nguyễn Thị Lan', username: 'lan.nguyen', email: 'lan.nguyen@gmail.com', password: 'matkhau123', createdAt: '2026-05-10', bankAccount: { bankBin: '970436', accountNumber: '1012345678', accountName: 'NGUYEN THI LAN' } },

  // Gia sư + Phụ huynh (con là Trần Gia Bảo)
  { id: 'u3', fullName: 'Trần Văn Minh', username: 'minh.tran', password: 'matkhau123', createdAt: '2026-06-02', bankAccount: { bankBin: '970422', accountNumber: '0935222333', accountName: 'TRAN VAN MINH' } },

  // Gia sư + Học sinh (học IELTS của thầy Minh) + Phụ huynh (con là Lê Ngọc Na)
  { id: 'u4', fullName: 'Lê Hoàng Nam', username: 'nam.le', email: 'nam.le@gmail.com', password: 'matkhau123', createdAt: '2026-06-15', bankAccount: { bankBin: '970407', accountNumber: '19034567890123', accountName: 'LE HOANG NAM' } },

  // Học sinh nhỏ
  { id: 'u5', fullName: 'Trần Gia Bảo', username: 'giabao2011', password: 'matkhau123', createdAt: '2026-08-28' },

  // Phụ huynh có 2 con (Khang học cô Lan, Vy học thầy Minh)
  { id: 'u6', fullName: 'Phạm Thu Hà', username: 'thuha.pham', password: 'matkhau123', createdAt: '2026-08-20' },

  // Học sinh nhỏ
  { id: 'u7', fullName: 'Lê Ngọc Na', username: 'ngocna2013', password: 'matkhau123', createdAt: '2026-07-25' },

  // Học sinh
  { id: 'u8', fullName: 'Phạm Minh Khang', username: 'minhkhang', password: 'matkhau123', createdAt: '2026-08-21' },

  // Học sinh
  { id: 'u9', fullName: 'Phạm Thu Vy', username: 'thuvy', password: 'matkhau123', createdAt: '2026-09-05' },

  // Tài khoản mới, chưa có quan hệ nào. Hồ sơ p7 (lớp IELTS) có link hồ sơ chờ Quân xác nhận
  { id: 'u10', fullName: 'Đỗ Anh Quân', username: 'anhquan', password: 'matkhau123', createdAt: '2026-09-23' },

  // Học sinh lớp Hóa của thầy Nam, đã liên kết hồ sơ p9 bằng link hồ sơ (GĐ6 – để tài khoản nam.le đủ dữ liệu phía gia sư)
  // Tài khoản đã bị Admin khóa (19/11/2026) – đăng nhập báo "Tài khoản đã bị khóa"
  { id: 'u11', fullName: 'Ngô Văn Tùng', username: 'vantung', password: 'matkhau123', createdAt: '2026-10-02', status: 'locked' },

  { id: 'u12', fullName: 'Hoàng Tuấn Kiệt', username: 'tuankiet', password: 'matkhau123', createdAt: '2026-09-10' },

  // TÀI KHOẢN DEMO ĐỦ 3 VAI TRÒ (02/10/2026): Gia sư 4 lớp (c7-c10, dạy từ tháng 7) + Học sinh lớp IELTS của thầy Minh (hồ sơ p22)
  // + Phụ huynh của Đặng Minh Khôi (p23, lớp Hóa của thầy Nam). Bài tập, bài nộp, nhận xét sinh ở data/demoTutor.js
  { id: 'u13', fullName: 'Đặng Thu Trang', username: 'thutrang', email: 'thutrang@gmail.com', password: 'matkhau123', createdAt: '2026-06-20', bankAccount: { bankBin: '970418', accountNumber: '31410001234567', accountName: 'DANG THU TRANG' } },
]

// ---------------------------------------------------------------------
// 2. LỚP HỌC
// - feeType: 'per_session' (theo buổi) | 'monthly' (theo tháng) | 'course' (theo khóa)
// - feeRules: chỉ dùng khi feeType = 'per_session'
//     mode: 'none' (không tính) | 'always' (luôn tính) | 'over' (tính khi vượt `limit` buổi/đợt)
// - schedule: lịch cố định. day theo JavaScript: 0 = Chủ nhật, 1 = Thứ 2, ..., 6 = Thứ 7
// - expectedEndDate: ngày kết thúc dự kiến (không bắt buộc)
// - onlineLink: link học online (Google Meet, Zoom...) cho học sinh học online (không bắt buộc)
// - endDate: ngày kết thúc thật (khi gia sư bấm Kết thúc lớp; mở lại lớp -> null)
// - status: 'active' | 'ended'
// - Lịch cố định của các lớp đang hoạt động của cùng 1 gia sư không được trùng giờ
// ---------------------------------------------------------------------
const classes = [
  {
    id: 'c1', tutorId: 'u2', name: 'Toán 9 - Ôn thi vào 10',
    feeType: 'per_session', feeAmount: 150000,
    feeRules: { absent: { mode: 'always', limit: 0 } },
    schedule: [{ day: 2, start: '18:00', end: '19:30' }, { day: 4, start: '18:00', end: '19:30' }],
    startDate: '2026-09-01', expectedEndDate: null, endDate: null, status: 'active', onlineLink: null, note: 'Học tại nhà cô Lan',
  },
  {
    id: 'c2', tutorId: 'u2', name: 'Toán 6 - Kèm 1-1',
    feeType: 'monthly', feeAmount: 1200000, feeRules: null,
    schedule: [{ day: 6, start: '09:00', end: '10:30' }],
    startDate: '2026-08-01', expectedEndDate: null, endDate: null, status: 'active', onlineLink: null, note: null,
  },
  {
    id: 'c3', tutorId: 'u3', name: 'IELTS 6.5 - Nhóm tối',
    feeType: 'course', feeAmount: 6000000, feeRules: null,
    schedule: [{ day: 1, start: '19:30', end: '21:00' }, { day: 3, start: '19:30', end: '21:00' }],
    startDate: '2026-09-07', expectedEndDate: null, endDate: null, status: 'active', onlineLink: 'https://meet.google.com/ielts-nhom-toi', note: 'Khóa 24 buổi',
  },
  {
    id: 'c4', tutorId: 'u4', name: 'Hóa 10 - Nền tảng',
    feeType: 'per_session', feeAmount: 120000,
    feeRules: { absent: { mode: 'over', limit: 1 } },
    schedule: [{ day: 0, start: '14:00', end: '15:30' }],
    startDate: '2026-09-06', expectedEndDate: null, endDate: null, status: 'active', onlineLink: null, note: null,
  },
  {
    id: 'c5', tutorId: 'u2', name: 'Toán 8 - Hè 2026',
    feeType: 'per_session', feeAmount: 130000,
    feeRules: { absent: { mode: 'always', limit: 0 } },
    schedule: [{ day: 1, start: '08:00', end: '09:30' }, { day: 5, start: '08:00', end: '09:30' }],
    startDate: '2026-06-01', expectedEndDate: '2026-08-15', endDate: '2026-08-15', status: 'ended', onlineLink: null, note: 'Lớp hè đã kết thúc',
  },
  // 4 lớp của cô Trang (u13 – tài khoản demo 3 vai trò), dạy từ tháng 7/2026; mỗi lớp 1-3 học sinh
  {
    id: 'c7', tutorId: 'u13', name: 'Toán 7 - Nhóm nhỏ',
    feeType: 'per_session', feeAmount: 120000,
    feeRules: { absent: { mode: 'always', limit: 0 } },
    schedule: [{ day: 2, start: '17:30', end: '19:00' }, { day: 5, start: '17:30', end: '19:00' }],
    startDate: '2026-07-07', expectedEndDate: null, endDate: null, status: 'active', onlineLink: null, note: 'Học tại nhà cô Trang',
  },
  {
    id: 'c8', tutorId: 'u13', name: 'Ngữ văn 9 - Luyện thi',
    feeType: 'monthly', feeAmount: 1000000, feeRules: null,
    schedule: [{ day: 2, start: '19:30', end: '21:00' }, { day: 6, start: '14:00', end: '15:30' }],
    startDate: '2026-07-04', expectedEndDate: null, endDate: null, status: 'active', onlineLink: 'https://meet.google.com/van9-luyen-thi', note: null,
  },
  {
    id: 'c9', tutorId: 'u13', name: 'Tiếng Anh giao tiếp - Kèm 1-1',
    feeType: 'per_session', feeAmount: 200000,
    feeRules: { absent: { mode: 'always', limit: 0 } },
    schedule: [{ day: 4, start: '19:30', end: '21:00' }],
    startDate: '2026-08-06', expectedEndDate: null, endDate: null, status: 'active', onlineLink: 'https://zoom.us/j/9876543210', note: 'Học online',
  },
  {
    id: 'c10', tutorId: 'u13', name: 'Vật lý 8 - Cơ bản',
    feeType: 'course', feeAmount: 3000000, feeRules: null,
    schedule: [{ day: 0, start: '09:00', end: '10:30' }],
    startDate: '2026-07-05', expectedEndDate: '2026-12-27', endDate: null, status: 'active', onlineLink: null, note: 'Khóa 6 tháng',
  },
  // Lớp demo học phí (02/10/2026): 4 học sinh, tháng trước CHƯA chốt để gia sư tự bấm "Chốt học phí tháng" khi demo
  {
    id: 'c6', tutorId: 'u2', name: 'Tiếng Anh 7 - Nhóm chiều',
    feeType: 'per_session', feeAmount: 100000,
    feeRules: { absent: { mode: 'always', limit: 0 } },
    schedule: [{ day: 1, start: '17:00', end: '18:30' }, { day: 3, start: '17:00', end: '18:30' }],
    startDate: '2026-08-03', expectedEndDate: null, endDate: null, status: 'active', onlineLink: null, note: 'Nhóm 4 bạn lớp 7',
  },
]

// ---------------------------------------------------------------------
// 3. HỒ SƠ HỌC SINH (thuộc về từng Gia sư)
// - userId: tài khoản học sinh đã liên kết, null nếu chưa có / chưa xác nhận.
// - Hồ sơ vẫn dùng được để điểm danh, tính học phí dù chưa liên kết.
// - parents: thông tin liên hệ phụ huynh, NHIỀU người [{ id, name, phone }] (20/11/2026 – thay parentName / parentPhone).
//   Khác với tài khoản phụ huynh đã liên kết (bảng parentLinks).
// ---------------------------------------------------------------------
const studentProfiles = [
  // Hồ sơ của cô Lan (u2)
  { id: 'p1', tutorId: 'u2', userId: 'u5', fullName: 'Trần Gia Bảo', birthYear: 2011, school: 'THCS Nguyễn Huệ', grade: 'Lớp 9', phone: null, address: '25 Nguyễn Trãi, Thanh Xuân, Hà Nội', parents: [{ id: 'ph_p1', name: 'Trần Văn Minh', phone: '0935222333' }], note: null },
  { id: 'p2', tutorId: 'u2', userId: 'u8', fullName: 'Phạm Minh Khang', birthYear: 2011, school: 'THCS Lê Lợi', grade: 'Lớp 9', phone: '0978333444', address: '8 Lê Lợi, Hoàn Kiếm, Hà Nội', parents: [{ id: 'ph_p2', name: 'Phạm Thu Hà', phone: '0987111222' }, { id: 'ph_p2b', name: 'Phạm Văn Đức', phone: '0905123456' }], note: 'Hơi yếu phần hình học' },
  { id: 'p3', tutorId: 'u2', userId: null, fullName: 'Nguyễn Hải Đăng', birthYear: 2011, school: 'THCS Nguyễn Huệ', grade: 'Lớp 9', phone: null, parents: [{ id: 'ph_p3', name: 'Nguyễn Văn Tâm', phone: '0905999000' }], note: 'Chưa có tài khoản' },
  { id: 'p4', tutorId: 'u2', userId: 'u7', fullName: 'Lê Ngọc Na', birthYear: 2014, school: 'THCS Trưng Vương', grade: 'Lớp 6', phone: null, parents: [{ id: 'ph_p4', name: 'Lê Hoàng Nam', phone: '0914555666' }], note: null },

  // Hồ sơ của thầy Minh (u3)
  { id: 'p5', tutorId: 'u3', userId: 'u4', fullName: 'Lê Hoàng Nam', birthYear: 1998, school: null, grade: 'Người đi làm', phone: '0914555666', parents: [], note: 'Mục tiêu IELTS 6.5' },
  { id: 'p6', tutorId: 'u3', userId: 'u9', fullName: 'Phạm Thu Vy', birthYear: 2009, school: 'THPT Phan Châu Trinh', grade: 'Lớp 11', phone: null, parents: [{ id: 'ph_p6', name: 'Phạm Thu Hà', phone: '0987111222' }], note: null },
  { id: 'p7', tutorId: 'u3', userId: null, fullName: 'Đỗ Anh Quân', birthYear: 2008, school: 'THPT Trần Phú', grade: 'Lớp 12', phone: '0903777888', parents: [], note: 'Đã gửi link liên kết hồ sơ, chờ xác nhận' },

  // Hồ sơ của thầy Nam (u4)
  { id: 'p8', tutorId: 'u4', userId: null, fullName: 'Võ Minh Thư', birthYear: 2010, school: 'THPT Hoàng Hoa Thám', grade: 'Lớp 10', phone: null, parents: [{ id: 'ph_p8', name: 'Võ Văn Hùng', phone: '0909123123' }], note: null },
  // Hồ sơ lớp Tiếng Anh 7 của cô Lan (demo học phí): Khánh Linh không có SĐT nào
  { id: 'p10', tutorId: 'u2', userId: null, fullName: 'Trần Minh Anh', birthYear: 2013, school: 'THCS Lê Lợi', grade: 'Lớp 7', phone: null, parents: [{ id: 'ph_p10', name: 'Trần Quốc Huy', phone: '0912345678' }], note: null },
  { id: 'p11', tutorId: 'u2', userId: null, fullName: 'Nguyễn Bảo Ngọc', birthYear: 2013, school: 'THCS Lê Lợi', grade: 'Lớp 7', phone: null, parents: [{ id: 'ph_p11', name: 'Nguyễn Thị Mai', phone: '0938765432' }], note: null },
  { id: 'p12', tutorId: 'u2', userId: null, fullName: 'Lê Gia Huy', birthYear: 2013, school: 'THCS Trưng Vương', grade: 'Lớp 7', phone: '0967123987', parents: [], note: 'Chỉ có SĐT học sinh' },
  { id: 'p13', tutorId: 'u2', userId: null, fullName: 'Phạm Khánh Linh', birthYear: 2013, school: 'THCS Trưng Vương', grade: 'Lớp 7', phone: null, parents: [], note: 'Chưa có SĐT' },

  // Hồ sơ của cô Trang (u13)
  { id: 'p14', tutorId: 'u13', userId: null, fullName: 'Hồ Ngọc Hân', birthYear: 2013, school: 'THCS Kim Đồng', grade: 'Lớp 7', phone: null, parents: [{ id: 'ph_p14', name: 'Hồ Văn Lực', phone: '0901112223' }], note: null },
  { id: 'p15', tutorId: 'u13', userId: null, fullName: 'Vũ Đức Anh', birthYear: 2013, school: 'THCS Kim Đồng', grade: 'Lớp 7', phone: '0977000111', parents: [{ id: 'ph_p15', name: 'Vũ Thị Hoa', phone: '0977000222' }], note: 'Hay quên làm bài tập' },
  { id: 'p16', tutorId: 'u13', userId: null, fullName: 'Mai Gia Khánh', birthYear: 2013, school: 'THCS Nguyễn Du', grade: 'Lớp 7', phone: null, parents: [], note: 'Chưa có SĐT' },
  { id: 'p17', tutorId: 'u13', userId: null, fullName: 'Đinh Phương Thảo', birthYear: 2011, school: 'THCS Nguyễn Du', grade: 'Lớp 9', phone: null, parents: [{ id: 'ph_p17', name: 'Đinh Văn Toàn', phone: '0915666777' }], note: null },
  { id: 'p18', tutorId: 'u13', userId: null, fullName: 'Lý Thanh Tâm', birthYear: 2011, school: 'THCS Lê Lợi', grade: 'Lớp 9', phone: '0938111999', parents: [], note: null },
  { id: 'p19', tutorId: 'u13', userId: null, fullName: 'Ngô Hải Yến', birthYear: 2005, school: 'ĐH Kinh tế', grade: 'Sinh viên', phone: '0966777888', parents: [], note: 'Mục tiêu giao tiếp khi đi làm thêm' },
  { id: 'p20', tutorId: 'u13', userId: null, fullName: 'Trương Minh Nhật', birthYear: 2012, school: 'THCS Trưng Vương', grade: 'Lớp 8', phone: null, parents: [{ id: 'ph_p20', name: 'Trương Văn Phúc', phone: '0903456789' }], note: null },
  { id: 'p21', tutorId: 'u13', userId: null, fullName: 'Hà Bảo Châu', birthYear: 2012, school: 'THCS Trưng Vương', grade: 'Lớp 8', phone: null, parents: [{ id: 'ph_p21', name: 'Hà Thị Lan', phone: '0919888777' }], note: null },
  // 25/10/2026: thêm 2 con của thầy Nam (u4 – nam.le làm phụ huynh): chưa có tài khoản học sinh
  { id: 'p34', tutorId: 'u13', userId: null, fullName: 'Lê Minh Quân', birthYear: 2013, school: 'THCS Kim Đồng', grade: 'Lớp 7', phone: null, parents: [{ id: 'ph_p34', name: 'Lê Hoàng Nam', phone: '0914555666' }], note: null },
  { id: 'p35', tutorId: 'u2', userId: null, fullName: 'Lê Bảo Ngọc', birthYear: 2013, school: 'THCS Trưng Vương', grade: 'Lớp 7', phone: null, parents: [{ id: 'ph_p35', name: 'Lê Hoàng Nam', phone: '0914555666' }], note: null },
  // 26/10/2026: thầy Nam (u4 – nam.le) học thêm 2 lớp của 2 gia sư khác (ngoài IELTS của thầy Minh – hồ sơ p5): mỗi gia sư 1 hồ sơ, cùng gắn tài khoản u4
  { id: 'p36', tutorId: 'u13', userId: 'u4', fullName: 'Lê Hoàng Nam', birthYear: 1990, school: null, grade: 'Người đi làm', phone: '0914555666', parents: [], note: 'Luyện giao tiếp tiếng Anh' },
  { id: 'p37', tutorId: 'u2', userId: 'u4', fullName: 'Lê Hoàng Nam', birthYear: 1990, school: null, grade: 'Người đi làm', phone: '0914555666', parents: [], note: 'Ôn Toán 9 để kèm con' },
  // Cô Trang (u13) là HỌC SINH lớp IELTS của thầy Minh (hồ sơ p22 do thầy Minh tạo, đã liên kết tài khoản u13)
  { id: 'p22', tutorId: 'u3', userId: 'u13', fullName: 'Đặng Thu Trang', birthYear: 1996, school: null, grade: 'Người đi làm', phone: '0908246810', parents: [], note: 'Mục tiêu IELTS 6.5 để đi du học' },
  // Con của cô Trang học lớp Hóa của thầy Nam (u13 là PHỤ HUYNH)
  { id: 'p23', tutorId: 'u4', userId: null, fullName: 'Đặng Minh Khôi', birthYear: 2010, school: 'THPT Hoàng Hoa Thám', grade: 'Lớp 10', phone: null, parents: [{ id: 'ph_p23', name: 'Đặng Thu Trang', phone: '0908246810' }], note: null },

  { id: 'p9', tutorId: 'u4', userId: 'u12', fullName: 'Hoàng Tuấn Kiệt', birthYear: 2010, school: 'THPT Hoàng Hoa Thám', grade: 'Lớp 10', phone: null, parents: [{ id: 'ph_p9', name: 'Hoàng Văn Sơn', phone: '0935444555' }], note: null },
]

// ---------------------------------------------------------------------
// 4. THÀNH VIÊN LỚP (hồ sơ học sinh nào thuộc lớp nào)
// - Tài khoản học sinh (hồ sơ có userId) xem được mọi lớp mà hồ sơ đang học (status 'active')
// - status: 'active' | 'removed' (gỡ khỏi lớp, không xóa cứng)
// - customFee: luôn null (22/10/2026: bỏ mức phí riêng, học phí tính theo mức của lớp; giữ cột để không đổi cấu trúc bảng)
// - removedAt: ngày bị gỡ khỏi lớp (null = đang học) – học phí không phát sinh từ tháng sau ngày này (GĐ5f)
// ---------------------------------------------------------------------
const classMembers = [
  { id: 'm1', classId: 'c1', studentId: 'p1', status: 'active', customFee: null, joinedAt: '2026-09-01', removedAt: null },
  { id: 'm2', classId: 'c1', studentId: 'p2', status: 'active', customFee: null, joinedAt: '2026-09-01', removedAt: null },
  { id: 'm3', classId: 'c1', studentId: 'p3', status: 'active', customFee: null, joinedAt: '2026-09-03', removedAt: null },
  { id: 'm4', classId: 'c2', studentId: 'p4', status: 'active', customFee: null, joinedAt: '2026-08-01', removedAt: null },
  { id: 'm5', classId: 'c3', studentId: 'p5', status: 'active', customFee: null, joinedAt: '2026-09-07', removedAt: null },
  { id: 'm6', classId: 'c3', studentId: 'p6', status: 'active', customFee: null, joinedAt: '2026-09-07', removedAt: null },
  { id: 'm7', classId: 'c3', studentId: 'p7', status: 'active', customFee: null, joinedAt: '2026-09-24', removedAt: null },
  { id: 'm8', classId: 'c4', studentId: 'p8', status: 'active', customFee: null, joinedAt: '2026-09-06', removedAt: null },
  { id: 'm9', classId: 'c4', studentId: 'p9', status: 'active', customFee: null, joinedAt: '2026-09-06', removedAt: null },
  { id: 'm10', classId: 'c5', studentId: 'p1', status: 'active', customFee: null, joinedAt: '2026-06-01', removedAt: null },
  { id: 'm15', classId: 'c7', studentId: 'p14', status: 'active', customFee: null, joinedAt: '2026-07-07', removedAt: null },
  { id: 'm16', classId: 'c7', studentId: 'p15', status: 'active', customFee: null, joinedAt: '2026-07-07', removedAt: null },
  { id: 'm17', classId: 'c7', studentId: 'p16', status: 'active', customFee: null, joinedAt: '2026-08-04', removedAt: null },
  { id: 'm18', classId: 'c8', studentId: 'p17', status: 'active', customFee: null, joinedAt: '2026-07-04', removedAt: null },
  { id: 'm19', classId: 'c8', studentId: 'p18', status: 'active', customFee: null, joinedAt: '2026-07-04', removedAt: null },
  { id: 'm20', classId: 'c9', studentId: 'p19', status: 'active', customFee: null, joinedAt: '2026-08-06', removedAt: null },
  { id: 'm21', classId: 'c10', studentId: 'p20', status: 'active', customFee: null, joinedAt: '2026-07-05', removedAt: null },
  { id: 'm22', classId: 'c10', studentId: 'p21', status: 'active', customFee: null, joinedAt: '2026-08-02', removedAt: null },
  { id: 'm23', classId: 'c3', studentId: 'p22', status: 'active', customFee: null, joinedAt: '2026-09-07', removedAt: null },
  { id: 'm24', classId: 'c4', studentId: 'p23', status: 'active', customFee: null, joinedAt: '2026-09-06', removedAt: null },
  { id: 'm11', classId: 'c6', studentId: 'p10', status: 'active', customFee: null, joinedAt: '2026-08-03', removedAt: null },
  { id: 'm12', classId: 'c6', studentId: 'p11', status: 'active', customFee: null, joinedAt: '2026-08-03', removedAt: null },
  { id: 'm13', classId: 'c6', studentId: 'p12', status: 'active', customFee: null, joinedAt: '2026-08-03', removedAt: null },
  { id: 'm14', classId: 'c6', studentId: 'p13', status: 'active', customFee: null, joinedAt: '2026-09-14', removedAt: null },
  { id: 'm25', classId: 'c7', studentId: 'p34', status: 'active', customFee: null, joinedAt: '2026-07-07', removedAt: null }, // Lê Minh Quân – Toán 7 (cô Trang)
  { id: 'm27', classId: 'c9', studentId: 'p36', status: 'active', customFee: null, joinedAt: '2026-08-06', removedAt: null }, // thầy Nam học Tiếng Anh giao tiếp (cô Trang)
  { id: 'm28', classId: 'c1', studentId: 'p37', status: 'active', customFee: null, joinedAt: '2026-09-01', removedAt: null }, // thầy Nam học Toán 9 (cô Lan)
  { id: 'm26', classId: 'c6', studentId: 'p35', status: 'active', customFee: null, joinedAt: '2026-08-03', removedAt: null }, // Lê Bảo Ngọc – Tiếng Anh 7 (cô Lan)
]

// ---------------------------------------------------------------------
// 5. LIÊN KẾT PHỤ HUYNH - HỌC SINH (chỉ lưu các liên kết đã xác nhận)
// ---------------------------------------------------------------------
const parentLinks = [
  { id: 'l1', studentId: 'p1', parentUserId: 'u3', linkedAt: '2026-09-02' },
  { id: 'l2', studentId: 'p4', parentUserId: 'u4', linkedAt: '2026-08-02' },
  { id: 'l3', studentId: 'p2', parentUserId: 'u6', linkedAt: '2026-09-02' },
  { id: 'l4', studentId: 'p6', parentUserId: 'u6', linkedAt: '2026-09-08' },
  { id: 'l5', studentId: 'p23', parentUserId: 'u13', linkedAt: '2026-09-07' }, // cô Trang là phụ huynh của Khôi
  { id: 'l6', studentId: 'p34', parentUserId: 'u4', linkedAt: '2026-07-10' }, // thầy Nam là phụ huynh của Minh Quân (25/10/2026)
  { id: 'l7', studentId: 'p35', parentUserId: 'u4', linkedAt: '2026-08-05' }, // thầy Nam là phụ huynh của Bảo Ngọc (25/10/2026)
]

// ---------------------------------------------------------------------
// 6. LINK LIÊN KẾT (thay cho lời mời bằng tên đăng nhập/SĐT)
// - type: 'profile' = link riêng của 1 hồ sơ CHƯA liên kết tài khoản (studentId)
//         'parent'  = link cho phụ huynh của 1 hồ sơ (studentId)
// - code: mã trong đường dẫn /lien-ket/<code>
// - Đã bỏ link lớp (01/10/2026): học sinh vào lớp do gia sư thêm hồ sơ; tài khoản gắn hồ sơ bằng link hồ sơ.
// - Mỗi hồ sơ chỉ có 1 link mỗi loại, dùng nhiều lần, không hết hạn, không tạo lại.
// - active: false = link hồ sơ đã dùng xong (hồ sơ đã gắn tài khoản)
// ---------------------------------------------------------------------
const inviteLinks = [
  // Link hồ sơ (chỉ hồ sơ chưa liên kết tài khoản)
  { id: 'k7', code: 'q8d4s1ga', type: 'profile', tutorId: 'u2', classId: null, studentId: 'p3', active: true, createdAt: '2026-09-03' },
  { id: 'k8', code: 'w3e6r9tb', type: 'profile', tutorId: 'u3', classId: null, studentId: 'p7', active: true, createdAt: '2026-09-24' },
  { id: 'k9', code: 'y1u5i2oc', type: 'profile', tutorId: 'u4', classId: null, studentId: 'p8', active: true, createdAt: '2026-09-06' },
  { id: 'k20', code: 'e7c6anh1', type: 'profile', tutorId: 'u2', classId: null, studentId: 'p10', active: true, createdAt: '2026-08-03' },
  { id: 'k21', code: 'e7c6ngc2', type: 'profile', tutorId: 'u2', classId: null, studentId: 'p11', active: true, createdAt: '2026-08-03' },
  { id: 'k22', code: 'e7c6huy3', type: 'profile', tutorId: 'u2', classId: null, studentId: 'p12', active: true, createdAt: '2026-08-03' },
  { id: 'k23', code: 'e7c6lnh4', type: 'profile', tutorId: 'u2', classId: null, studentId: 'p13', active: true, createdAt: '2026-09-14' },
  { id: 'k10', code: 'a6s3d7fh', type: 'profile', tutorId: 'u4', classId: null, studentId: 'p9', active: false, createdAt: '2026-09-06' }, // Kiệt đã dùng link

  // Link phụ huynh (mỗi hồ sơ 1 link)
  { id: 'k11', code: 'ph1bao9x', type: 'parent', tutorId: 'u2', classId: null, studentId: 'p1', active: true, createdAt: '2026-09-01' },
  { id: 'k12', code: 'ph2khg7y', type: 'parent', tutorId: 'u2', classId: null, studentId: 'p2', active: true, createdAt: '2026-09-01' },
  { id: 'k13', code: 'ph3dag5z', type: 'parent', tutorId: 'u2', classId: null, studentId: 'p3', active: true, createdAt: '2026-09-03' },
  { id: 'k14', code: 'ph4nna3w', type: 'parent', tutorId: 'u2', classId: null, studentId: 'p4', active: true, createdAt: '2026-08-01' },
  { id: 'k15', code: 'ph5nam1v', type: 'parent', tutorId: 'u3', classId: null, studentId: 'p5', active: true, createdAt: '2026-09-07' },
  { id: 'k16', code: 'ph6vyy8u', type: 'parent', tutorId: 'u3', classId: null, studentId: 'p6', active: true, createdAt: '2026-09-07' },
  { id: 'k17', code: 'ph7qan6t', type: 'parent', tutorId: 'u3', classId: null, studentId: 'p7', active: true, createdAt: '2026-09-24' },
  { id: 'k18', code: 'ph8thu4s', type: 'parent', tutorId: 'u4', classId: null, studentId: 'p8', active: true, createdAt: '2026-09-06' },
  { id: 'k19', code: 'ph9kit2r', type: 'parent', tutorId: 'u4', classId: null, studentId: 'p9', active: true, createdAt: '2026-09-06' },
  // Link của các hồ sơ liên quan tài khoản demo cô Trang (u13); p22 đã liên kết tài khoản nên link hồ sơ hết hiệu lực
  { id: 'k28', code: 'hs14trg8', type: 'profile', tutorId: 'u13', classId: null, studentId: 'p14', active: true, createdAt: '2026-07-07' },
  { id: 'k29', code: 'ph14trg9', type: 'parent', tutorId: 'u13', classId: null, studentId: 'p14', active: true, createdAt: '2026-07-07' },
  { id: 'k30', code: 'hs15trg0', type: 'profile', tutorId: 'u13', classId: null, studentId: 'p15', active: true, createdAt: '2026-07-07' },
  { id: 'k31', code: 'ph15trg1', type: 'parent', tutorId: 'u13', classId: null, studentId: 'p15', active: true, createdAt: '2026-07-07' },
  { id: 'k32', code: 'hs16trg2', type: 'profile', tutorId: 'u13', classId: null, studentId: 'p16', active: true, createdAt: '2026-08-04' },
  { id: 'k33', code: 'ph16trg3', type: 'parent', tutorId: 'u13', classId: null, studentId: 'p16', active: true, createdAt: '2026-08-04' },
  { id: 'k34', code: 'hs17trg4', type: 'profile', tutorId: 'u13', classId: null, studentId: 'p17', active: true, createdAt: '2026-07-04' },
  { id: 'k35', code: 'ph17trg5', type: 'parent', tutorId: 'u13', classId: null, studentId: 'p17', active: true, createdAt: '2026-07-04' },
  { id: 'k36', code: 'hs18trg6', type: 'profile', tutorId: 'u13', classId: null, studentId: 'p18', active: true, createdAt: '2026-07-04' },
  { id: 'k37', code: 'ph18trg7', type: 'parent', tutorId: 'u13', classId: null, studentId: 'p18', active: true, createdAt: '2026-07-04' },
  { id: 'k38', code: 'hs19trg8', type: 'profile', tutorId: 'u13', classId: null, studentId: 'p19', active: true, createdAt: '2026-08-06' },
  { id: 'k39', code: 'ph19trg9', type: 'parent', tutorId: 'u13', classId: null, studentId: 'p19', active: true, createdAt: '2026-08-06' },
  { id: 'k40', code: 'hs20trg0', type: 'profile', tutorId: 'u13', classId: null, studentId: 'p20', active: true, createdAt: '2026-07-05' },
  { id: 'k41', code: 'ph20trg1', type: 'parent', tutorId: 'u13', classId: null, studentId: 'p20', active: true, createdAt: '2026-07-05' },
  { id: 'k42', code: 'hs21trg2', type: 'profile', tutorId: 'u13', classId: null, studentId: 'p21', active: true, createdAt: '2026-08-02' },
  { id: 'k43', code: 'ph21trg3', type: 'parent', tutorId: 'u13', classId: null, studentId: 'p21', active: true, createdAt: '2026-08-02' },
  { id: 'k44', code: 'hs22trg4', type: 'profile', tutorId: 'u3', classId: null, studentId: 'p22', active: false, createdAt: '2026-09-07' },
  { id: 'k45', code: 'ph22trg5', type: 'parent', tutorId: 'u3', classId: null, studentId: 'p22', active: true, createdAt: '2026-09-07' },
  { id: 'k46', code: 'hs23trg6', type: 'profile', tutorId: 'u4', classId: null, studentId: 'p23', active: true, createdAt: '2026-09-06' },
  { id: 'k47', code: 'ph23trg7', type: 'parent', tutorId: 'u4', classId: null, studentId: 'p23', active: true, createdAt: '2026-09-06' },
  { id: 'k24', code: 'pha1nh5q', type: 'parent', tutorId: 'u2', classId: null, studentId: 'p10', active: true, createdAt: '2026-08-03' },
  { id: 'k25', code: 'phn2gc6p', type: 'parent', tutorId: 'u2', classId: null, studentId: 'p11', active: true, createdAt: '2026-08-03' },
  { id: 'k26', code: 'phh3uy7o', type: 'parent', tutorId: 'u2', classId: null, studentId: 'p12', active: true, createdAt: '2026-08-03' },
  { id: 'k27', code: 'phl4nh8n', type: 'parent', tutorId: 'u2', classId: null, studentId: 'p13', active: true, createdAt: '2026-09-14' },
]

// ---------------------------------------------------------------------
// 7. (Đã bỏ tin nhắn Zalo – 21/10/2026)
// ---------------------------------------------------------------------

// ---------------------------------------------------------------------
// 8. BUỔI HỌC (chỉ lưu buổi CÓ THAY ĐỔI; buổi theo lịch cố định được tự suy ra – xem utils/sessions.js)
// - type: 'regular' (theo lịch cố định) | 'makeup' (buổi gia sư tự thêm)
// - status: 'scheduled' | 'cancelled' (đã hủy)
// - originalDate/Start/End: ngày giờ gốc theo lịch cố định (buổi 'regular'); khác date/start/end = đã dời
// - note: lý do dời / hủy, hoặc ghi chú buổi thêm
// - content: nội dung đã dạy
// Hôm nay trong dữ liệu mẫu: 26/09/2026.
// ---------------------------------------------------------------------

// Tạo nhanh 1 buổi theo lịch cố định (không dời)
function regular(id, classId, date, start, end, content, extra = {}) {
  return {
    id, classId, date, start, end, type: 'regular', status: 'scheduled',
    originalDate: date, originalStart: start, originalEnd: end,
    note: null, content, createdAt: date, ...extra,
  }
}

const sessions = [
  // Lớp c1 – Toán 9 (Thứ 3, Thứ 5, 18:00-19:30)
  regular('s1', 'c1', '2026-09-01', '18:00', '19:30', 'Ôn tập căn bậc hai, hằng đẳng thức căn A bình phương.'),
  regular('s2', 'c1', '2026-09-03', '18:00', '19:30', 'Biến đổi đơn giản biểu thức chứa căn bậc hai.'),
  regular('s3', 'c1', '2026-09-08', '18:00', '19:30', 'Hàm số bậc nhất, đồ thị hàm số y = ax + b.'),
  regular('s4', 'c1', '2026-09-10', '18:00', '19:30', null, { status: 'cancelled', note: 'Cô Lan bận việc gia đình' }),
  {
    id: 's5', classId: 'c1', date: '2026-09-12', start: '14:00', end: '15:30', type: 'makeup', status: 'scheduled',
    originalDate: null, originalStart: null, originalEnd: null,
    note: 'Học thay buổi 10/09', content: 'Hệ hai phương trình bậc nhất hai ẩn, giải bằng phương pháp thế.', createdAt: '2026-09-10',
  },
  regular('s6', 'c1', '2026-09-15', '18:00', '19:30', 'Giải hệ phương trình bằng phương pháp cộng đại số.'),
  regular('s7', 'c1', '2026-09-17', '18:00', '19:30', 'Giải bài toán bằng cách lập hệ phương trình (dạng chuyển động).'),
  regular('s8', 'c1', '2026-09-22', '18:00', '19:30', 'Giải bài toán bằng cách lập hệ phương trình (dạng năng suất).'),
  regular('s9', 'c1', '2026-09-24', '18:00', '19:30', 'Luyện đề tổng hợp chương hệ phương trình.'),
  // Buổi 29/09 được dời sang Thứ 4 30/09
  {
    id: 's10', classId: 'c1', date: '2026-09-30', start: '18:00', end: '19:30', type: 'regular', status: 'scheduled',
    originalDate: '2026-09-29', originalStart: '18:00', originalEnd: '19:30',
    note: 'Trùng lịch họp phụ huynh ở trường', content: null, createdAt: '2026-09-25',
  },

  // Lớp c2 – Toán 6 kèm 1-1 (Thứ 7, 09:00-10:30)
  regular('s11', 'c2', '2026-09-05', '09:00', '10:30', 'Tập hợp, phần tử của tập hợp.'),
  regular('s12', 'c2', '2026-09-12', '09:00', '10:30', 'Thứ tự thực hiện phép tính.'),
  regular('s13', 'c2', '2026-09-19', '09:00', '10:30', null),

  // Lớp c3 – IELTS (Thứ 2, Thứ 4, 19:30-21:00)
  regular('s14', 'c3', '2026-09-07', '19:30', '21:00', 'Giới thiệu khóa học, kiểm tra đầu vào.'),
  regular('s15', 'c3', '2026-09-09', '19:30', '21:00', 'Listening Section 1 – điền form.'),
  regular('s16', 'c3', '2026-09-14', '19:30', '21:00', 'Reading – True/False/Not Given.'),
  regular('s17', 'c3', '2026-09-16', '19:30', '21:00', 'Speaking Part 1 – chủ đề quen thuộc.'),
  regular('s18', 'c3', '2026-09-21', '19:30', '21:00', 'Writing Task 1 – biểu đồ đường.'),
  regular('s19', 'c3', '2026-09-23', '19:30', '21:00', 'Writing Task 2 – dạng Opinion.'),

  // Lớp c4 – Hóa 10 (Chủ nhật, 14:00-15:30)
  regular('s20', 'c4', '2026-09-06', '14:00', '15:30', 'Thành phần nguyên tử.'),
  regular('s21', 'c4', '2026-09-13', '14:00', '15:30', 'Nguyên tố hóa học, đồng vị.'),
  regular('s22', 'c4', '2026-09-20', '14:00', '15:30', 'Cấu hình electron nguyên tử.'),
]

// ---------------------------------------------------------------------
// 9. ĐIỂM DANH – status: 'present' (Có mặt) | 'absent' (Vắng) – 29/10/2026 bỏ có phép / không phép
// ---------------------------------------------------------------------
let attendanceCount = 0
// Tạo điểm danh của 1 buổi: attend('s1', { p1: 'present', p2: 'absent' })
function attend(sessionId, statusMap) {
  return Object.entries(statusMap).map(([studentId, status]) => {
    attendanceCount += 1
    return { id: `a${attendanceCount}`, sessionId, studentId, status }
  })
}
const P = 'present'
const A = 'absent' // Vắng

const attendance = [
  ...attend('s1', { p1: P, p2: P }), // Đăng (p3) vào lớp từ 03/09
  ...attend('s2', { p1: P, p2: A, p3: P }),
  ...attend('s3', { p1: P, p2: P, p3: A }),
  ...attend('s5', { p1: P, p2: P, p3: P }),
  ...attend('s6', { p1: P, p2: P, p3: A }),
  ...attend('s7', { p1: A, p2: P, p3: P }),
  ...attend('s8', { p1: P, p2: P, p3: A }),
  ...attend('s9', { p1: P, p2: A, p3: P }),
  ...attend('s11', { p4: P }),
  ...attend('s12', { p4: P }),
  ...attend('s13', { p4: A }),
  ...attend('s14', { p5: P, p6: P, p22: P }),
  ...attend('s15', { p5: P, p6: A, p22: P }),
  ...attend('s16', { p5: P, p6: P, p22: A }),
  ...attend('s17', { p5: A, p6: P, p22: P }),
  ...attend('s18', { p5: P, p6: P, p22: P }),
  ...attend('s19', { p5: P, p6: P, p22: P }), // Quân (p7) vào lớp từ 24/09
  ...attend('s20', { p8: P, p9: P, p23: P }),
  ...attend('s21', { p8: P, p9: A, p23: P }),
  ...attend('s22', { p8: P, p9: P, p23: A }),
]

// Lớp c5 – Toán 8 hè (Thứ 2, Thứ 6, 08:00-09:30, 01/06 – 15/08/2026): sinh tự động các buổi và điểm danh
// của Bảo (p1) để tính học phí các tháng 6, 7, 8. Vắng 10/07 và 03/08.
const c5Sessions = []
const c5Attendance = []
for (let date = '2026-06-01'; date <= '2026-08-15'; date = addDays(date, 1)) {
  const day = weekDayOf(date)
  if (day !== 1 && day !== 5) continue
  const id = `s5_${date.replaceAll('-', '')}`
  c5Sessions.push(regular(id, 'c5', date, '08:00', '09:30', 'Ôn tập và luyện đề Toán 8 (lớp hè).'))
  const status = date === '2026-07-10' || date === '2026-08-03' ? A : P
  c5Attendance.push(...attend(id, { p1: status }))
}

// Lớp c2 – Toán 6 (Thứ 7, 09:00-10:30) tháng 8/2026 (GĐ5h – để báo cáo có dữ liệu nhiều tháng): sinh buổi và điểm danh
// của Na (p4). Buổi 22/08 gia sư nghỉ (đã hủy) – khớp khoản trừ học phí tháng 8 của Na. Vắng 15/08.
const c2Sessions = []
const c2Attendance = []
for (let date = '2026-08-01'; date <= '2026-08-31'; date = addDays(date, 7)) {
  const id = `s2_${date.replaceAll('-', '')}`
  if (date === '2026-08-22') {
    c2Sessions.push(regular(id, 'c2', date, '09:00', '10:30', null, { status: 'cancelled', note: 'Gia sư bận việc gia đình' }))
    continue
  }
  c2Sessions.push(regular(id, 'c2', date, '09:00', '10:30', 'Ôn tập số tự nhiên và các phép tính (lớp 6).'))
  c2Attendance.push(...attend(id, { p4: date === '2026-08-15' ? A : P }))
}

// ---------------------------------------------------------------------
// 10. NHẬN XÉT THEO BUỔI (mỗi học sinh 1 nhận xét / buổi). createdAt / updatedAt: 'YYYY-MM-DDTHH:mm'
//     updatedAt khác createdAt = đã sửa (hiện "Đã sửa lúc ..."). Không có chức năng xóa nhận xét.
// ---------------------------------------------------------------------
// attitude (ý thức: good | fair | average | poor), note (ghi chú) – thêm 01/10/2026 cho Nhật ký học tập
const sessionComments = [
  { id: 'n1', sessionId: 's9', studentId: 'p1', attitude: 'good', note: 'Chuẩn bị thi giữa kỳ', content: 'Làm đề tốt, 8/10 câu đúng. Cần trình bày lời giải gọn hơn.', createdAt: '2026-09-24T20:30', updatedAt: '2026-09-24T20:30' },
  { id: 'n3', sessionId: 's9', studentId: 'p3', attitude: 'fair', content: 'Tiến bộ ở dạng toán chuyển động, còn nhầm dấu khi chuyển vế.', createdAt: '2026-09-24T20:30', updatedAt: '2026-09-25T08:15' },
  { id: 'n4', sessionId: 's8', studentId: 'p1', attitude: 'good', content: 'Hiểu bài nhanh, chủ động hỏi bài.', createdAt: '2026-09-22T20:30', updatedAt: '2026-09-22T20:30' },
  { id: 'n5', sessionId: 's12', studentId: 'p4', attitude: 'good', content: 'Na làm bài cẩn thận, cần luyện thêm tính nhẩm.', createdAt: '2026-09-12T20:30', updatedAt: '2026-09-12T20:30' },
  { id: 'n6', sessionId: 's19', studentId: 'p5', attitude: 'fair', content: 'Bài viết có ý tốt, cần đa dạng cấu trúc câu hơn.', createdAt: '2026-09-23T20:30', updatedAt: '2026-09-23T20:30' },
  { id: 'n7', sessionId: 's19', studentId: 'p6', attitude: 'average', content: 'Cần luyện thêm cách viết mở bài cho Task 2.', createdAt: '2026-09-23T20:30', updatedAt: '2026-09-23T20:30' },
]

// ---------------------------------------------------------------------
// 11. TÀI LIỆU CỦA BUỔI (mô phỏng: nội dung tệp lưu dạng dataUrl trong trình duyệt, tối đa 1 MB/tệp)
// ---------------------------------------------------------------------
function textFile(text) {
  return `data:text/plain;charset=utf-8,${encodeURIComponent(text)}`
}
const doc1 = 'ĐỀ ÔN TẬP HỆ PHƯƠNG TRÌNH\n1) Giải hệ: x + y = 5; 2x - y = 1\n2) Giải hệ: 3x + 2y = 12; x - y = -1\n3) Một ô tô đi từ A đến B...'
const doc2 = 'IELTS WRITING TASK 2 – SAMPLE ESSAYS\nTopic: Some people think that university students should study whatever they like...'
// Tài liệu của gia sư (menu "Tài liệu" – 24/10/2026): gia sư tải lên 1 lần, dùng cho nhiều buổi học
const doc5 = 'TỪ VỰNG CHỦ ĐỀ SCHOOL LIFE\n1) timetable – thời khóa biểu\n2) homework – bài tập về nhà\n3) classmate – bạn cùng lớp'
const doc6 = 'CÔNG THỨC CĂN BẬC HAI\n1) √(A²) = |A|\n2) √(AB) = √A.√B (A, B ≥ 0)\n3) √(A/B) = √A/√B (A ≥ 0, B > 0)'
// Thêm tài liệu mẫu cho mỗi gia sư (25/10/2026) – nội dung chữ ngắn, tải xuống là tệp .txt
const sampleDocs = {
  tl5: 'ĐỀ KIỂM TRA 15 PHÚT – CĂN BẬC HAI (TOÁN 9)\nCâu 1: Tính √49 + √16\nCâu 2: Rút gọn √(4x²) với x < 0\nCâu 3: Tìm điều kiện để √(2x - 6) có nghĩa',
  tl6: 'PHIẾU ÔN TẬP HÀM SỐ BẬC NHẤT\n1) Vẽ đồ thị y = 2x - 1\n2) Tìm m để hàm số y = (m - 1)x + 3 đồng biến\n3) Tìm giao điểm của y = x + 2 và y = -x + 4',
  tl7: 'TOÁN 6 – PHÉP CHIA HẾT VÀ SỐ NGUYÊN TỐ\n- Dấu hiệu chia hết cho 2, 3, 5, 9\n- Số nguyên tố nhỏ hơn 30: 2, 3, 5, 7, 11, 13, 17, 19, 23, 29\nBài tập: Phân tích 120 ra thừa số nguyên tố.',
  tl8: 'ENGLISH 7 – UNIT 3: COMMUNITY SERVICE\nVocabulary: volunteer, donate, homeless, elderly, recycle\nGrammar: Past simple vs Present perfect\nPractice: Write 5 sentences about what you have done to help your community.',
  tl9: 'IELTS SPEAKING PART 1 – COMMON TOPICS\n1) Hometown  2) Work / Study  3) Hobbies  4) Weather  5) Food\nTip: Answer in 2-3 sentences, give a reason or an example.',
  tl10: 'IELTS READING – TRUE / FALSE / NOT GIVEN\nStep 1: Read the statement, underline key words\nStep 2: Scan the passage for synonyms\nStep 3: Compare meaning carefully – NOT GIVEN when the passage says nothing.',
  tl11: 'IELTS WRITING TASK 1 – USEFUL LANGUAGE\nIncrease: rise, grow, climb  |  Decrease: fall, drop, decline\nDegree: sharply, significantly, slightly, steadily',
  tl12: 'HÓA 10 – BẢNG TUẦN HOÀN CÁC NGUYÊN TỐ\n- Chu kì: số lớp electron\n- Nhóm A: số electron lớp ngoài cùng\nBài tập: Xác định vị trí của Na (Z = 11), Cl (Z = 17) trong bảng tuần hoàn.',
  tl13: 'HÓA 11 – CÂN BẰNG HÓA HỌC\nNguyên lí Le Chatelier: khi thay đổi nồng độ, nhiệt độ, áp suất, cân bằng chuyển dịch theo chiều làm giảm tác động đó.\nVí dụ: N2 + 3H2 ⇌ 2NH3 (ΔH < 0)',
  tl14: 'HÓA 12 – ĐỀ ÔN THI THPT: ESTE – LIPIT\nCâu 1: Công thức chung của este no, đơn chức, mạch hở\nCâu 2: Thủy phân etyl axetat trong NaOH thu được sản phẩm gì?\nCâu 3: Chất béo là trieste của glixerol với axit béo – đúng hay sai?',
  tl15: 'HÓA 9 – TÍNH CHẤT HÓA HỌC CỦA OXIT, AXIT\n- Oxit bazơ + axit -> muối + nước\n- Axit + kim loại (trước H) -> muối + H2\nBài tập: Viết PTHH khi cho Fe tác dụng với dung dịch HCl.',
  tl16: 'TOÁN 7 – TỈ LỆ THỨC VÀ DÃY TỈ SỐ BẰNG NHAU\na/b = c/d  =>  a.d = b.c\nBài tập: Tìm x, y biết x/3 = y/5 và x + y = 16.',
  tl17: 'NGỮ VĂN 9 – DÀN Ý NGHỊ LUẬN XÃ HỘI\nMở bài: giới thiệu vấn đề\nThân bài: giải thích – phân tích – chứng minh – bàn luận mở rộng\nKết bài: khẳng định, liên hệ bản thân',
  tl18: 'NGỮ VĂN 9 – TRUYỆN KIỀU (TRÍCH ĐOẠN CHỊ EM THÚY KIỀU)\n- Bút pháp ước lệ tượng trưng\n- Vẻ đẹp Thúy Vân: đoan trang, phúc hậu\n- Vẻ đẹp Thúy Kiều: sắc sảo, mặn mà, tài năng',
  tl19: 'VẬT LÝ 8 – ÁP SUẤT\np = F / S (Pa = N/m²)\nÁp suất chất lỏng: p = d.h\nBài tập: Tính áp suất ở độ sâu 2 m trong nước, biết d = 10 000 N/m³.',
  tl20: 'TIẾNG ANH GIAO TIẾP – CHÀO HỎI VÀ GIỚI THIỆU BẢN THÂN\nHi, I am ... / Nice to meet you.\nWhat do you do? – I am a student.\nWhere are you from? – I am from Da Nang.',
}
const sampleDocInfo = [
  // [id, gia sư, tên tệp, ngày tải lên]
  ['tl5', 'u2', 'De-kiem-tra-15-phut-can-bac-hai.txt', '2026-09-05'],
  ['tl6', 'u2', 'Phieu-on-tap-ham-so-bac-nhat.txt', '2026-09-10'],
  ['tl7', 'u2', 'Toan-6-chia-het-so-nguyen-to.txt', '2026-09-12'],
  ['tl8', 'u2', 'English-7-Unit-3-Community-service.txt', '2026-10-02'],
  ['tl9', 'u3', 'IELTS-Speaking-Part1-topics.txt', '2026-09-08'],
  ['tl10', 'u3', 'IELTS-Reading-True-False-Not-Given.txt', '2026-09-15'],
  ['tl11', 'u3', 'IELTS-Writing-Task1-useful-language.txt', '2026-10-01'],
  ['tl12', 'u4', 'Hoa-10-bang-tuan-hoan.txt', '2026-09-06'],
  ['tl13', 'u4', 'Hoa-11-can-bang-hoa-hoc.txt', '2026-09-20'],
  ['tl14', 'u4', 'Hoa-12-de-on-thi-este-lipit.txt', '2026-10-05'],
  ['tl15', 'u4', 'Hoa-9-oxit-axit.txt', '2026-10-08'],
  ['tl16', 'u13', 'Toan-7-ti-le-thuc.txt', '2026-09-18'],
  ['tl17', 'u13', 'Ngu-van-9-dan-y-nghi-luan-xa-hoi.txt', '2026-09-22'],
  ['tl18', 'u13', 'Ngu-van-9-Chi-em-Thuy-Kieu.txt', '2026-10-03'],
  ['tl19', 'u13', 'Vat-ly-8-ap-suat.txt', '2026-10-06'],
  ['tl20', 'u13', 'Tieng-Anh-giao-tiep-chao-hoi.txt', '2026-10-10'],
]

const documents = [
  { id: 'tl1', tutorId: 'u2', name: 'De-on-tap-he-phuong-trinh.txt', size: new Blob([doc1]).size, mimeType: 'text/plain', dataUrl: textFile(doc1), uploadedAt: '2026-09-24' },
  { id: 'tl2', tutorId: 'u3', name: 'IELTS-Writing-Task2-samples.txt', size: new Blob([doc2]).size, mimeType: 'text/plain', dataUrl: textFile(doc2), uploadedAt: '2026-09-23' },
  { id: 'tl3', tutorId: 'u2', name: 'Cong-thuc-can-bac-hai.txt', size: new Blob([doc6]).size, mimeType: 'text/plain', dataUrl: textFile(doc6), uploadedAt: '2026-09-01' },
  { id: 'tl4', tutorId: 'u13', name: 'Tu-vung-School-life.txt', size: new Blob([doc5]).size, mimeType: 'text/plain', dataUrl: textFile(doc5), uploadedAt: '2026-09-15' },
  ...sampleDocInfo.map(([id, tutorId, name, uploadedAt]) => ({
    id, tutorId, name, size: new Blob([sampleDocs[id]]).size, mimeType: 'text/plain', dataUrl: textFile(sampleDocs[id]), uploadedAt,
  })),
]

// Tài liệu gắn vào buổi học: chỉ trỏ tới tài liệu trong menu Tài liệu (documentId)
const sessionDocuments = [
  { id: 'd1', sessionId: 's9', documentId: 'tl1', addedAt: '2026-09-24' },
  { id: 'd2', sessionId: 's19', documentId: 'tl2', addedAt: '2026-09-23' },
]

// ---------------------------------------------------------------------
// 12. BÀI TẬP (GĐ5d) – cấu trúc chi tiết xem utils/assignments.js
// - dueAt, createdAt, submittedAt...: 'YYYY-MM-DDTHH:mm' (giờ máy)
// - Bài CÒN HẠN tính hạn nộp theo ngày hôm nay (lúc nạp dữ liệu) để luôn còn hạn khi chạy thử.
// - studentIds: học sinh được giao. Giao cả lớp -> các học sinh đang trong lớp lúc giao
//   (vd Quân – p7 vào lớp IELTS ngày 24/09 nên không có trong bài giao ngày 23/09).
// ---------------------------------------------------------------------
const TODAY = todayISO()
function dueIn(days, time) {
  return `${addDays(TODAY, days)}T${time}`
}

const doc3 = 'BÀI TẬP TRANG 20 – TOÁN 6\nBài 1: Tính nhanh 25 x 37 x 4\nBài 2: Tìm x biết 3x + 5 = 20\nBài 3: Viết tập hợp các số tự nhiên nhỏ hơn 6.'
const doc4 = 'PHIẾU BÀI TẬP – THỨ TỰ THỰC HIỆN PHÉP TÍNH\nBài 1: 18 : 3 + 2 x 5\nBài 2: 100 - (25 + 15) : 8\nBài 3: 2 x (3 + 4)^2'
// Ảnh PNG rất nhỏ làm bài nộp mẫu
const samplePng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='

// aiGenerated / aiSource: bài có dùng "Tạo bằng AI" (GĐ5e), mặc định không dùng
function assignment(fields) {
  return {
    sessionId: null, description: null, status: 'assigned', assignTo: 'class', attachments: [],
    aiGenerated: false, aiSource: null, timeLimit: null, ...fields,
  }
}

const assignments = [
  // Cô Lan – lớp Toán 9 (c1: p1 Bảo, p2 Khang, p3 Đăng)
  assignment({
    id: 'as1', tutorId: 'u2', classId: 'c1', sessionId: 's9', type: 'quiz', maxAttempts: 3, // cho làm tối đa 3 lần
    title: 'Trắc nghiệm hệ phương trình', description: 'Chọn 1 đáp án đúng cho mỗi câu.',
    dueAt: dueIn(2, '21:00'), studentIds: ['p1', 'p2', 'p3'], createdAt: '2026-09-24T20:00',
    content: {
      questions: [
        { id: 'q1', text: 'Nghiệm của hệ x + y = 5 và x - y = 1 là:', options: ['(3; 2)', '(2; 3)', '(4; 1)', '(1; 4)'], correctIndex: 0 },
        { id: 'q2', text: 'Hệ 2x + y = 3 và 4x + 2y = 6 có bao nhiêu nghiệm?', options: ['Vô nghiệm', '1 nghiệm', 'Vô số nghiệm'], correctIndex: 2 },
        { id: 'q3', text: 'Cặp số nào là nghiệm của phương trình 2x - y = 1?', options: ['(1; 1)', '(0; 1)', '(2; 1)', '(1; 2)'], correctIndex: 0 },
        { id: 'q4', text: 'Giải hệ bằng phương pháp cộng, ta cần làm gì trước?', options: ['Rút x theo y', 'Làm cho hệ số của 1 ẩn đối nhau'], correctIndex: 1 },
      ],
    },
  }),
  assignment({
    id: 'as2', tutorId: 'u2', classId: 'c1', sessionId: 's7', type: 'essay',
    title: 'Trình bày lời giải bài toán chuyển động', description: 'Trình bày đầy đủ các bước lập hệ phương trình.',
    dueAt: '2026-09-20T21:00', studentIds: ['p1', 'p2', 'p3'], createdAt: '2026-09-17T20:00',
    content: {
      prompt: 'Một ô tô đi từ A đến B với vận tốc 40 km/h, lúc về đi với vận tốc 50 km/h nên thời gian về ít hơn thời gian đi 30 phút. Tính quãng đường AB.',
    },
  }),
  // Bài nháp tạo bằng AI (câu hỏi lấy từ phần "Hàm số bậc nhất" – mức Dễ, gia sư đã sửa lại)
  assignment({
    id: 'as3', tutorId: 'u2', classId: 'c1', type: 'quiz', status: 'draft',
    title: 'Luyện tập: Hàm số bậc nhất - Dễ', dueAt: dueIn(9, '21:00'), studentIds: [], createdAt: '2026-09-25T21:00',
    aiGenerated: true,
    aiSource: { fileName: 'Toan9-Chuong2-Ham-so-bac-nhat.pdf', docTitle: 'Toán 9 – Căn bậc hai, hàm số bậc nhất và hệ phương trình', sectionTitles: ['Hàm số bậc nhất'], level: 'easy' },
    content: {
      questions: [
        { id: 'q1', text: 'Hàm số nào là hàm số bậc nhất?', options: ['y = x² + 1', 'y = 2x + 1', 'y = 1/x', 'y = 3'], correctIndex: 1, ai: true },
        { id: 'q2', text: 'Hàm số y = -3x + 2 là hàm số:', options: ['đồng biến', 'nghịch biến', 'không đổi', 'không xác định'], correctIndex: 1, ai: true },
        { id: 'q3', text: 'Đồ thị hàm số y = 2x + 1 cắt trục tung tại điểm:', options: ['(0; 1)', '(1; 0)', '(0; 2)', '(2; 0)'], correctIndex: 0, ai: true },
        { id: 'q4', text: 'Đồ thị hàm số y = -x + 3 cắt trục tung tại điểm nào?', options: ['(0; 3)', '(3; 0)', '(0; -3)'], correctIndex: 0 },
      ],
    },
  }),

  // Cô Lan – lớp Toán 6 (c2: p4 Na)
  assignment({
    id: 'as4', tutorId: 'u2', classId: 'c2', sessionId: 's12', type: 'essay',
    title: 'Nộp ảnh bài làm trang 20', dueAt: dueIn(3, '20:00'), studentIds: ['p4'], createdAt: '2026-09-12T11:00',
    attachments: [{ id: 'f1', name: 'Bai-tap-trang-20.txt', size: new Blob([doc3]).size, mimeType: 'text/plain', dataUrl: textFile(doc3), uploadedAt: '2026-09-12T11:00' }],
    content: { prompt: 'Làm 3 bài trong tệp đề, chụp ảnh hoặc scan bài làm rồi nộp (JPG, PNG hoặc PDF).' },
  }),
  assignment({
    id: 'as7', tutorId: 'u2', classId: 'c2', sessionId: 's11', type: 'essay',
    title: 'Phiếu bài tập thứ tự thực hiện phép tính', dueAt: '2026-09-11T20:00', studentIds: ['p4'], createdAt: '2026-09-05T11:00',
    attachments: [{ id: 'f2', name: 'Phieu-bai-tap.txt', size: new Blob([doc4]).size, mimeType: 'text/plain', dataUrl: textFile(doc4), uploadedAt: '2026-09-05T11:00' }],
    content: { prompt: 'In phiếu hoặc chép ra vở, làm xong chụp ảnh nộp lại.' },
  }),

  // Thầy Minh – lớp IELTS (c3: p5 Nam, p6 Vy, p7 Quân vào lớp 24/09)
  assignment({
    id: 'as6', tutorId: 'u3', classId: 'c3', type: 'essay',
    title: 'Viết mở bài Writing Task 2', description: 'Viết khoảng 50-70 từ.',
    dueAt: dueIn(4, '22:00'), studentIds: ['p5', 'p6', 'p7', 'p22'], createdAt: '2026-09-24T21:00',
    content: { prompt: 'Some people think that university students should study whatever they like. Others believe they should only study subjects useful for the future. Write an introduction for this topic.' },
  }),

  // Bài tập tháng 7, 8 (GĐ5h – để báo cáo kết quả học tập có dữ liệu nhiều tháng)
  // Cô Lan – lớp Toán 8 hè (c5: p1 Bảo)
  assignment({
    id: 'as11', tutorId: 'u2', classId: 'c5', type: 'quiz',
    title: 'Trắc nghiệm hằng đẳng thức đáng nhớ', dueAt: '2026-07-15T21:00', studentIds: ['p1'], createdAt: '2026-07-10T09:30',
    content: {
      questions: [
        { id: 'q1', text: '(a + b)² bằng:', options: ['a² + 2ab + b²', 'a² + b²', 'a² - 2ab + b²', '2a + 2b'], correctIndex: 0 },
        { id: 'q2', text: '(a - b)(a + b) bằng:', options: ['a² + b²', 'a² - b²', '(a - b)²', 'a² - 2ab'], correctIndex: 1 },
        { id: 'q3', text: 'Khai triển (x - 3)² được:', options: ['x² - 9', 'x² - 6x + 9', 'x² + 6x + 9', 'x² - 3x + 9'], correctIndex: 1 },
        { id: 'q4', text: '(a + b)³ bằng:', options: ['a³ + b³', 'a³ + 3a²b + 3ab² + b³', 'a³ + 3ab + b³', '(a + b)(a² + b²)'], correctIndex: 1 },
      ],
    },
  }),
  assignment({
    id: 'as13', tutorId: 'u2', classId: 'c5', type: 'essay',
    title: 'Nộp bài làm phân tích đa thức thành nhân tử', dueAt: '2026-07-29T21:00', studentIds: ['p1'], createdAt: '2026-07-24T09:30',
    content: { prompt: 'Làm 5 bài phân tích đa thức thành nhân tử trong phiếu, chụp ảnh bài làm nộp JPG, PNG hoặc PDF.' },
  }),
  assignment({
    id: 'as12', tutorId: 'u2', classId: 'c5', type: 'essay',
    title: 'Trình bày lời giải phương trình tích', dueAt: '2026-08-07T21:00', studentIds: ['p1'], createdAt: '2026-08-03T09:30',
    content: { prompt: 'Giải phương trình (x - 2)(2x + 6) = 0 và x² - 4x = 0. Trình bày đầy đủ các bước.' },
  }),
  // Cô Lan – lớp Toán 6 (c2: p4 Na)
  assignment({
    id: 'as9', tutorId: 'u2', classId: 'c2', sessionId: 's2_20260808', type: 'essay',
    title: 'Viết tập hợp bằng hai cách', dueAt: '2026-08-14T20:00', studentIds: ['p4'], createdAt: '2026-08-08T11:00',
    content: { prompt: 'Viết tập hợp A các số tự nhiên lớn hơn 3 và nhỏ hơn 10 bằng hai cách: liệt kê phần tử và chỉ ra tính chất đặc trưng.' },
  }),

  // Thầy Nam – lớp Hóa 10 (c4: p8 Thư, p9 Kiệt – chưa có tài khoản)
  assignment({
    id: 'as8', tutorId: 'u4', classId: 'c4', sessionId: 's22', type: 'essay',
    title: 'Viết cấu hình electron 10 nguyên tố đầu', dueAt: dueIn(6, '21:00'), studentIds: ['p8', 'p9', 'p23'], createdAt: '2026-09-20T16:00',
    content: { prompt: 'Viết cấu hình electron của các nguyên tố có Z từ 1 đến 10 và cho biết số electron lớp ngoài cùng.' },
  }),
  // GĐ6: bài còn hạn ở lớp IELTS để nam.le (vai trò học sinh) có bài cần làm
  assignment({
    id: 'as16', tutorId: 'u3', classId: 'c3', type: 'quiz', timeLimit: 15, // làm trong 15 phút (thử chức năng tính giờ)
    title: 'Trắc nghiệm thì hiện tại hoàn thành', description: 'Chọn 1 đáp án đúng cho mỗi câu.',
    dueAt: dueIn(3, '22:00'), studentIds: ['p5', 'p6', 'p7', 'p22'], createdAt: '2026-09-26T21:30',
    content: {
      questions: [
        { id: 'q1', text: 'I ___ this film before.', options: ['has seen', 'have seen', 'see', 'seeing'], correctIndex: 1 },
        { id: 'q2', text: 'We have lived here ___ 2020.', options: ['since', 'for', 'ago', 'in'], correctIndex: 0 },
        { id: 'q3', text: 'They have studied English ___ five years.', options: ['since', 'ago', 'for', 'at'], correctIndex: 2 },
        { id: 'q4', text: '___ you ever ___ to Da Lat?', options: ['Did / went', 'Has / been', 'Have / went', 'Have / been'], correctIndex: 3 },
      ],
    },
  }),
  // GĐ6: thêm bài cho lớp Hóa để tài khoản nam.le (gia sư + học sinh + phụ huynh) có đủ dữ liệu
  assignment({
    id: 'as14', tutorId: 'u4', classId: 'c4', sessionId: 's20', type: 'quiz',
    title: 'Luyện tập: Thành phần nguyên tử - Dễ', dueAt: '2026-09-19T21:00', studentIds: ['p8', 'p9', 'p23'], createdAt: '2026-09-13T16:00',
    aiGenerated: true,
    aiSource: { fileName: 'Hoa10-Bai1-Thanh-phan-nguyen-tu.pdf', docTitle: 'Hóa học 10 – Cấu tạo nguyên tử', sectionTitles: ['Thành phần nguyên tử'], level: 'easy' },
    content: {
      questions: [
        { id: 'q1', text: 'Hạt mang điện tích âm trong nguyên tử là:', options: ['proton', 'electron', 'neutron', 'hạt nhân'], correctIndex: 1, ai: true },
        { id: 'q2', text: 'Hạt nhân nguyên tử gồm:', options: ['proton và electron', 'neutron và electron', 'proton và neutron', 'chỉ có proton'], correctIndex: 2, ai: true },
        { id: 'q3', text: 'Hạt không mang điện là:', options: ['neutron', 'proton', 'electron', 'ion'], correctIndex: 0, ai: true },
        { id: 'q4', text: 'Số khối A được tính bằng:', options: ['A = Z - N', 'A = Z + E', 'A = N - Z', 'A = Z + N'], correctIndex: 3, ai: true },
      ],
    },
  }),
  assignment({
    id: 'as15', tutorId: 'u4', classId: 'c4', sessionId: 's22', type: 'essay',
    title: 'Xác định số hạt trong nguyên tử', dueAt: dueIn(5, '21:00'), studentIds: ['p8', 'p9', 'p23'], createdAt: '2026-09-20T16:10',
    content: { prompt: 'Nguyên tử Al có Z = 13, A = 27. Tính số proton, neutron, electron và tổng số hạt. Trình bày lời giải.' },
  }),
]

// ---------------------------------------------------------------------
// 13. BÀI NỘP (mỗi học sinh 1 bài nộp / bài tập) – cấu trúc xem utils/assignments.js
// ---------------------------------------------------------------------
function submission(fields) {
  return { updatedAt: null, answers: null, files: [], score: null, comment: null, gradedAt: null, ...fields }
}

const submissions = [
  // as1 trắc nghiệm: Bảo nộp, hệ thống tự chấm 3/4 câu = 7.5
  submission({
    id: 'b1', assignmentId: 'as1', studentId: 'p1', submittedAt: '2026-09-25T20:15',
    answers: { q1: 0, q2: 2, q3: 0, q4: 0 }, score: 7.5, gradedAt: '2026-09-25T20:15',
  }),
  // as2 tự luận (đã hết hạn): Bảo đã chấm, Khang nộp đúng hạn chờ chấm, Đăng quá hạn
  submission({
    id: 'b2', assignmentId: 'as2', studentId: 'p1', submittedAt: '2026-09-19T14:00', updatedAt: '2026-09-19T21:30',
    answers: 'Gọi quãng đường AB là x (km, x > 0). Thời gian đi là x/40 giờ, thời gian về là x/50 giờ. Ta có x/40 - x/50 = 1/2, giải ra x = 100. Vậy quãng đường AB dài 100 km.',
    score: 9, comment: 'Lời giải đúng và gọn. Cần ghi rõ điều kiện của ẩn khi kết luận.', gradedAt: '2026-09-21T09:00',
  }),
  submission({
    id: 'b3', assignmentId: 'as2', studentId: 'p2', submittedAt: '2026-09-20T19:30',
    answers: 'Gọi quãng đường là x. Đi hết x/40, về hết x/50. Thời gian chênh 30 phút nên x/40 - x/50 = 30, x = 6000 km.',
  }),
  // as7 tự luận nộp bằng file (đã hết hạn): Na nộp ảnh, đã chấm
  submission({
    id: 'b4', assignmentId: 'as7', studentId: 'p4', submittedAt: '2026-09-10T19:00',
    files: [{ id: 'f3', name: 'Bai-lam-Na.png', size: 70, mimeType: 'image/png', dataUrl: samplePng, uploadedAt: '2026-09-10T19:00' }],
    score: 8.5, comment: 'Làm đúng 3 bài, chữ viết cẩn thận.', gradedAt: '2026-09-12T08:30',
  }),
  // Bài nộp tháng 7, 8 (GĐ5h). Bảo không nộp as13 -> quá hạn
  submission({
    id: 'b9', assignmentId: 'as11', studentId: 'p1', submittedAt: '2026-07-14T20:00',
    answers: { q1: 0, q2: 1, q3: 0, q4: 1 }, score: 7.5, gradedAt: '2026-07-14T20:00',
  }),
  submission({
    id: 'b10', assignmentId: 'as12', studentId: 'p1', submittedAt: '2026-08-06T20:00',
    answers: '(x - 2)(2x + 6) = 0 nên x = 2 hoặc x = -3. x² - 4x = 0 nên x(x - 4) = 0, suy ra x = 0 hoặc x = 4.',
    score: 8, comment: 'Đúng, trình bày rõ ràng.', gradedAt: '2026-08-08T09:00',
  }),
  submission({
    id: 'b7', assignmentId: 'as9', studentId: 'p4', submittedAt: '2026-08-13T19:00',
    answers: 'Cách 1: A = {4; 5; 6; 7; 8; 9}. Cách 2: A = {x ∈ ℕ | 3 < x < 10}.',
    score: 7, comment: 'Đúng nhưng cần viết dấu ngoặc nhọn cẩn thận hơn.', gradedAt: '2026-08-15T10:00',
  }),
  // Lớp Hóa (GĐ6): Kiệt làm trắc nghiệm AI được 7.5, nộp tự luận chờ thầy Nam chấm
  submission({
    id: 'b11', assignmentId: 'as14', studentId: 'p9', submittedAt: '2026-09-18T20:00',
    answers: { q1: 1, q2: 2, q3: 0, q4: 0 }, score: 7.5, gradedAt: '2026-09-18T20:00',
  }),
  submission({
    id: 'b12', assignmentId: 'as15', studentId: 'p9', submittedAt: '2026-09-27T20:30',
    answers: 'Al có Z = 13 nên có 13 proton và 13 electron. Số neutron N = A - Z = 27 - 13 = 14. Tổng số hạt = 13 + 13 + 14 = 40.',
  }),
  // Con Khôi (p23) của cô Trang làm trắc nghiệm Hóa được 10
  submission({
    id: 'b14', assignmentId: 'as14', studentId: 'p23', submittedAt: '2026-09-17T19:00',
    answers: { q1: 1, q2: 2, q3: 0, q4: 3 }, score: 10, gradedAt: '2026-09-17T19:00',
  }),
  // as6 tự luận CÒN HẠN, CHƯA CHẤM: Nam đã nộp -> thử chức năng "Sửa bài nộp" (đăng nhập nam.le)
  submission({
    id: 'b6', assignmentId: 'as6', studentId: 'p5', submittedAt: '2026-09-26T21:10',
    answers: 'It is argued that university students should be free to choose any subject, while others think they should focus on subjects that are useful for their future careers. This essay will discuss both views.',
  }),
]

// ---------------------------------------------------------------------
// 14. HỌC PHÍ (GĐ5f) – cách tính xem utils/fee.js.
// Kỳ: MỌI hình thức lưu fromDate 'YYYY-MM-DD' = ngày bắt đầu kỳ, bản chốt thêm toDate; month = null (29/10/2026 – trước đó lớp theo tháng / khóa lưu month).
// - feeAdjustments: điều chỉnh cộng (+) / trừ (-) theo kỳ – MỖI KỲ TỐI ĐA 1 BẢN GHI: số tiền + lý do (29/10/2026 thêm lại lý do)
// - feeClosings: chốt kỳ – lưu cố định số tiền (sessionCount = số buổi tính tiền, null nếu không theo buổi), fromDate – toDate
// - payments: khoản đã thu (chỉ cho kỳ đã chốt). method: 'cash' | 'transfer' | null
// Trạng thái mẫu:
//   Na (p4) – Toán 6 (theo tháng) tháng 08: đã chốt, có khoản trừ, ĐÃ ĐÓNG ĐỦ; tháng 09: tạm tính
//   Bảo (p1) – Toán 8 hè (theo buổi, 130.000đ): đợt 01/06–30/06 ĐÃ ĐÓNG ĐỦ, đợt 01/07–31/07 ĐÓNG MỘT PHẦN, đợt 01/08–15/08 CHƯA ĐÓNG
//   Các lớp tháng 09: tạm tính (Bảo – Toán 9 có khoản cộng tiền photo)
// ---------------------------------------------------------------------
const feeAdjustments = [
  { id: 'fa1', classId: 'c2', studentId: 'p4', month: null, fromDate: '2026-08-01', amount: -100000, reason: 'Nghỉ ốm 1 tuần', createdAt: '2026-08-25' },
  { id: 'fa2', classId: 'c1', studentId: 'p1', month: null, fromDate: '2026-09-01', amount: 50000, reason: 'Tiền photo tài liệu', createdAt: '2026-09-24' },
]

const feeClosings = [
  { id: 'fc1', classId: 'c2', studentId: 'p4', month: null, fromDate: '2026-08-01', toDate: '2026-08-31', sessionCount: null, baseAmount: 1200000, adjustmentTotal: -100000, totalAmount: 1100000, closedAt: '2026-08-31' },
  { id: 'fc2', classId: 'c5', studentId: 'p1', month: null, fromDate: '2026-06-01', toDate: '2026-06-30', sessionCount: 9, baseAmount: 1170000, adjustmentTotal: 0, totalAmount: 1170000, closedAt: '2026-06-30' },
  { id: 'fc3', classId: 'c5', studentId: 'p1', month: null, fromDate: '2026-07-01', toDate: '2026-07-31', sessionCount: 8, baseAmount: 1040000, adjustmentTotal: 0, totalAmount: 1040000, closedAt: '2026-07-31' },
  { id: 'fc4', classId: 'c5', studentId: 'p1', month: null, fromDate: '2026-08-01', toDate: '2026-08-15', sessionCount: 4, baseAmount: 520000, adjustmentTotal: 0, totalAmount: 520000, closedAt: '2026-08-16' },
]

const payments = [
  { id: 'pm1', classId: 'c2', studentId: 'p4', month: null, fromDate: '2026-08-01', amount: 1100000, paidAt: '2026-09-02', method: 'transfer', note: 'Phụ huynh chuyển khoản', createdAt: '2026-09-02' },
  { id: 'pm2', classId: 'c5', studentId: 'p1', month: null, fromDate: '2026-06-01', amount: 1170000, paidAt: '2026-07-01', method: 'cash', note: null, createdAt: '2026-07-01' },
  { id: 'pm3', classId: 'c5', studentId: 'p1', month: null, fromDate: '2026-07-01', amount: 500000, paidAt: '2026-08-03', method: 'transfer', note: 'Đóng trước một phần', createdAt: '2026-08-03' },
]

// ---------------------------------------------------------------------
// 15. TỔNG KẾT THÁNG (bảng monthComments, 24/10/2026): 1 học sinh × 1 lớp × 1 tháng, nhập ở Nhật ký học tập.
// month: 'YYYY-MM'; createdAt / updatedAt: 'YYYY-MM-DDTHH:mm'
// ---------------------------------------------------------------------
const monthComments = [
  {
    id: 'mc1', tutorId: 'u2', classId: 'c1', studentId: 'p1', month: '2026-09',
    content: 'Bảo tiến bộ rõ ở chương hệ phương trình, làm bài cẩn thận và nộp bài đúng hạn. Cần trình bày lời giải gọn hơn.',
    createdAt: '2026-09-26T21:00', updatedAt: '2026-09-27T08:30', // đã sửa
  },
  {
    id: 'mc2', tutorId: 'u2', classId: 'c1', studentId: 'p3', month: '2026-09',
    content: 'Đăng đi học chưa đều (vắng 2 buổi) nên còn hổng phần giải bài toán bằng cách lập hệ phương trình. Cần đi học đều, làm đủ bài về nhà.',
    createdAt: '2026-09-26T21:10', updatedAt: '2026-09-26T21:10',
  },
  {
    id: 'mc3', tutorId: 'u2', classId: 'c2', studentId: 'p4', month: '2026-09',
    content: 'Na học đều, nắm vững tập hợp và thứ tự thực hiện phép tính. Cẩn thận, nộp bài đầy đủ; nên luyện thêm tính nhẩm.',
    createdAt: '2026-09-20T10:00', updatedAt: '2026-09-20T10:00',
  },
  {
    id: 'mc4', tutorId: 'u3', classId: 'c3', studentId: 'p5', month: '2026-09',
    content: 'Anh Nam theo kịp tiến độ lớp, kỹ năng Reading và Writing Task 1 tiến bộ rõ. Speaking Part 1 còn ngập ngừng, cần luyện nói mỗi ngày.',
    createdAt: '2026-09-26T22:00', updatedAt: '2026-09-26T22:00',
  },
  {
    id: 'mc5', tutorId: 'u4', classId: 'c4', studentId: 'p8', month: '2026-09',
    content: 'Thư học chăm, nắm được thành phần nguyên tử và cấu hình electron cơ bản.',
    createdAt: '2026-09-26T16:00', updatedAt: '2026-09-26T16:00',
  },
]

export const initialData = {
  version: DATA_VERSION,
  users,
  classes,
  studentProfiles,
  classMembers,
  parentLinks,
  inviteLinks,
  sessions: [...sessions, ...c5Sessions, ...c2Sessions],
  attendance: [...attendance, ...c5Attendance, ...c2Attendance],
  sessionComments,
  documents,
  sessionDocuments,
  assignments,
  submissions,
  feeAdjustments,
  feeClosings,
  payments,
  monthComments,
  // Lượt làm bài trắc nghiệm có giới hạn thời gian (bấm "Bắt đầu làm bài"):
  // { id, assignmentId, studentId, startedAt: 'YYYY-MM-DDTHH:mm', startedMs: số mili giây, answers: { questionId: vị trí } }
  quizAttempts: [],
}

// ---------------------------------------------------------------------
// BÀI TẬP DEMO SẮP HẾT HẠN
// Mỗi khi nạp / đặt lại dữ liệu mẫu: thêm 1 bài đã giao (giao từ hôm qua), hạn nộp = bây giờ + 2 giờ,
// lớp Toán 9 (c1); Gia Bảo (p1, có tài khoản, có phụ huynh liên kết) chưa nộp
// -> để demo bài sắp hết hạn (đã bỏ nhắc hạn nộp qua Zalo 21/10/2026).
// ---------------------------------------------------------------------
function localStamp(date) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function withDeadlineDemo(data) {
  const now = Date.now()
  const demo = assignment({
    id: 'as_demo_deadline', tutorId: 'u2', classId: 'c1', type: 'essay',
    title: 'Bài tập về nhà: Rút gọn biểu thức chứa căn',
    description: 'Trình bày đầy đủ các bước.',
    dueAt: localStamp(new Date(now + 2 * 60 * 60 * 1000)),
    studentIds: ['p1', 'p2', 'p3'],
    createdAt: localStamp(new Date(now - 24 * 60 * 60 * 1000)),
    assignedAt: localStamp(new Date(now - 24 * 60 * 60 * 1000)),
    content: { prompt: 'Rút gọn: A = (√x + 1)/(√x - 1) - (√x - 1)/(√x + 1) với x ≥ 0, x ≠ 1.' },
  })
  return { ...data, assignments: [...data.assignments, demo] }
}
