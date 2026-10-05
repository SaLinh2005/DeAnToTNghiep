// =====================================================================
// MOCK DATA GỐC
// Dữ liệu này dùng chung cho mọi màn hình.
// Khi chạy lần đầu, dữ liệu được copy vào LocalStorage.
// Muốn quay về dữ liệu ban đầu: xóa khóa "sogiasu_db" trong LocalStorage
// (DevTools > Application > Local Storage) rồi tải lại trang.
//
// Các giai đoạn sau sẽ bổ sung thêm: học phí, nhận xét giai đoạn...
// (thêm bảng mới, không sửa cấu trúc bảng cũ).
// =====================================================================

import { todayISO } from '../utils/format'
import { addDays, weekDayOf, formatDayDate } from '../utils/dates'

// Tăng số này khi đổi cấu trúc dữ liệu để LocalStorage tự nạp lại dữ liệu mới
export const DATA_VERSION = 18 // 15: bỏ link lớp (type 'class'); 16: Zalo gửi tự động, bảng deadlineReminders; 17: lớp c6 + dữ liệu học phí demo theo ngày hiện tại; 18: tài khoản demo 3 vai trò thutrang (u13)

// ---------------------------------------------------------------------
// 1. TÀI KHOẢN
// - Mật khẩu để dạng chữ thường vì đây là prototype Front-end.
//   (Yêu cầu bcrypt thuộc về Backend, không làm ở đây.)
// - phone có thể null (học sinh nhỏ không có SĐT). Tài khoản KHÔNG có Email.
// - isAdmin: tài khoản Admin do hệ thống tạo, không đăng ký được.
// - status: 'active' | 'locked'
// ---------------------------------------------------------------------
const users = [
  { id: 'u1', fullName: 'Quản trị viên', username: 'admin', phone: null, password: 'admin123', isAdmin: true, status: 'active', createdAt: '2026-01-01' },

  // Chỉ là Gia sư
  { id: 'u2', fullName: 'Nguyễn Thị Lan', username: 'lan.nguyen', phone: '0905123456', password: 'matkhau123', isAdmin: false, status: 'active', createdAt: '2026-05-10' },

  // Gia sư + Phụ huynh (con là Trần Gia Bảo)
  { id: 'u3', fullName: 'Trần Văn Minh', username: 'minh.tran', phone: '0935222333', password: 'matkhau123', isAdmin: false, status: 'active', createdAt: '2026-06-02' },

  // Gia sư + Học sinh (học IELTS của thầy Minh) + Phụ huynh (con là Lê Ngọc Na)
  { id: 'u4', fullName: 'Lê Hoàng Nam', username: 'nam.le', phone: '0914555666', password: 'matkhau123', isAdmin: false, status: 'active', createdAt: '2026-06-15' },

  // Học sinh nhỏ, không có SĐT
  { id: 'u5', fullName: 'Trần Gia Bảo', username: 'giabao2011', phone: null, password: 'matkhau123', isAdmin: false, status: 'active', createdAt: '2026-08-28' },

  // Phụ huynh có 2 con (Khang học cô Lan, Vy học thầy Minh)
  { id: 'u6', fullName: 'Phạm Thu Hà', username: 'thuha.pham', phone: '0987111222', password: 'matkhau123', isAdmin: false, status: 'active', createdAt: '2026-08-20' },

  // Học sinh nhỏ, không có SĐT
  { id: 'u7', fullName: 'Lê Ngọc Na', username: 'ngocna2013', phone: null, password: 'matkhau123', isAdmin: false, status: 'active', createdAt: '2026-07-25' },

  // Học sinh có SĐT
  { id: 'u8', fullName: 'Phạm Minh Khang', username: 'minhkhang', phone: '0978333444', password: 'matkhau123', isAdmin: false, status: 'active', createdAt: '2026-08-21' },

  // Học sinh không có SĐT
  { id: 'u9', fullName: 'Phạm Thu Vy', username: 'thuvy', phone: null, password: 'matkhau123', isAdmin: false, status: 'active', createdAt: '2026-09-05' },

  // Tài khoản mới, chưa có quan hệ nào. Hồ sơ p7 (lớp IELTS) có link hồ sơ chờ Quân xác nhận
  { id: 'u10', fullName: 'Đỗ Anh Quân', username: 'anhquan', phone: '0903777888', password: 'matkhau123', isAdmin: false, status: 'active', createdAt: '2026-09-23' },

  // Học sinh lớp Hóa của thầy Nam, đã liên kết hồ sơ p9 bằng link hồ sơ (GĐ6 – để tài khoản nam.le đủ dữ liệu phía gia sư)
  { id: 'u12', fullName: 'Hoàng Tuấn Kiệt', username: 'tuankiet', phone: null, password: 'matkhau123', isAdmin: false, status: 'active', createdAt: '2026-09-10' },

  // TÀI KHOẢN DEMO ĐỦ 3 VAI TRÒ (02/10/2026): Gia sư 4 lớp (c7-c10, dạy từ tháng 7) + Học sinh lớp IELTS của thầy Minh (hồ sơ p22)
  // + Phụ huynh của Đặng Minh Khôi (p23, lớp Hóa của thầy Nam). Bài tập, bài nộp, nhận xét sinh ở data/demoTutor.js
  { id: 'u13', fullName: 'Đặng Thu Trang', username: 'thutrang', phone: '0908246810', password: 'matkhau123', isAdmin: false, status: 'active', createdAt: '2026-06-20' },

  // Tài khoản bị Admin khóa
  { id: 'u11', fullName: 'Võ Thanh Tùng', username: 'tung.vo', phone: '0911000111', password: 'matkhau123', isAdmin: false, status: 'locked', createdAt: '2026-04-11' },
]

// ---------------------------------------------------------------------
// 2. LỚP HỌC
// - feeType: 'per_session' (theo buổi) | 'monthly' (theo tháng) | 'course' (theo khóa)
// - feeRules: chỉ dùng khi feeType = 'per_session'
//     mode: 'none' (không tính) | 'always' (luôn tính) | 'over' (tính khi vượt `limit` buổi/tháng)
// - schedule: lịch cố định. day theo JavaScript: 0 = Chủ nhật, 1 = Thứ 2, ..., 6 = Thứ 7
// - expectedEndDate: ngày kết thúc dự kiến (không bắt buộc)
// - onlineLink: link học online (Google Meet, Zoom...) cho học sinh học online (không bắt buộc)
// - endDate: ngày kết thúc thật (khi gia sư bấm Kết thúc lớp; mở lại lớp -> null)
// - status: 'active' | 'ended'
// - Lịch cố định của các lớp đang hoạt động của cùng 1 gia sư không được trùng giờ
// ---------------------------------------------------------------------
const classes = [
  {
    id: 'c1', tutorId: 'u2', name: 'Toán 9 - Ôn thi vào 10', subject: 'Toán',
    feeType: 'per_session', feeAmount: 150000,
    feeRules: { excused: { mode: 'over', limit: 2 }, unexcused: { mode: 'always', limit: 0 } },
    schedule: [{ day: 2, start: '18:00', end: '19:30' }, { day: 4, start: '18:00', end: '19:30' }],
    startDate: '2026-09-01', expectedEndDate: null, endDate: null, status: 'active', onlineLink: null, note: 'Học tại nhà cô Lan',
  },
  {
    id: 'c2', tutorId: 'u2', name: 'Toán 6 - Kèm 1-1', subject: 'Toán',
    feeType: 'monthly', feeAmount: 1200000, feeRules: null,
    schedule: [{ day: 6, start: '09:00', end: '10:30' }],
    startDate: '2026-08-01', expectedEndDate: null, endDate: null, status: 'active', onlineLink: null, note: null,
  },
  {
    id: 'c3', tutorId: 'u3', name: 'IELTS 6.5 - Nhóm tối', subject: 'Tiếng Anh',
    feeType: 'course', feeAmount: 6000000, feeRules: null,
    schedule: [{ day: 1, start: '19:30', end: '21:00' }, { day: 3, start: '19:30', end: '21:00' }],
    startDate: '2026-09-07', expectedEndDate: null, endDate: null, status: 'active', onlineLink: 'https://meet.google.com/ielts-nhom-toi', note: 'Khóa 24 buổi',
  },
  {
    id: 'c4', tutorId: 'u4', name: 'Hóa 10 - Nền tảng', subject: 'Hóa học',
    feeType: 'per_session', feeAmount: 120000,
    feeRules: { excused: { mode: 'none', limit: 0 }, unexcused: { mode: 'over', limit: 1 } },
    schedule: [{ day: 0, start: '14:00', end: '15:30' }],
    startDate: '2026-09-06', expectedEndDate: null, endDate: null, status: 'active', onlineLink: null, note: null,
  },
  {
    id: 'c5', tutorId: 'u2', name: 'Toán 8 - Hè 2026', subject: 'Toán',
    feeType: 'per_session', feeAmount: 130000,
    feeRules: { excused: { mode: 'none', limit: 0 }, unexcused: { mode: 'always', limit: 0 } },
    schedule: [{ day: 1, start: '08:00', end: '09:30' }, { day: 5, start: '08:00', end: '09:30' }],
    startDate: '2026-06-01', expectedEndDate: '2026-08-15', endDate: '2026-08-15', status: 'ended', onlineLink: null, note: 'Lớp hè đã kết thúc',
  },
  // 4 lớp của cô Trang (u13 – tài khoản demo 3 vai trò), dạy từ tháng 7/2026; mỗi lớp 1-3 học sinh
  {
    id: 'c7', tutorId: 'u13', name: 'Toán 7 - Nhóm nhỏ', subject: 'Toán',
    feeType: 'per_session', feeAmount: 120000,
    feeRules: { excused: { mode: 'over', limit: 1 }, unexcused: { mode: 'always', limit: 0 } },
    schedule: [{ day: 2, start: '17:30', end: '19:00' }, { day: 5, start: '17:30', end: '19:00' }],
    startDate: '2026-07-07', expectedEndDate: null, endDate: null, status: 'active', onlineLink: null, note: 'Học tại nhà cô Trang',
  },
  {
    id: 'c8', tutorId: 'u13', name: 'Ngữ văn 9 - Luyện thi', subject: 'Ngữ văn',
    feeType: 'monthly', feeAmount: 1000000, feeRules: null,
    schedule: [{ day: 2, start: '19:30', end: '21:00' }, { day: 6, start: '14:00', end: '15:30' }],
    startDate: '2026-07-04', expectedEndDate: null, endDate: null, status: 'active', onlineLink: 'https://meet.google.com/van9-luyen-thi', note: null,
  },
  {
    id: 'c9', tutorId: 'u13', name: 'Tiếng Anh giao tiếp - Kèm 1-1', subject: 'Tiếng Anh',
    feeType: 'per_session', feeAmount: 200000,
    feeRules: { excused: { mode: 'none', limit: 0 }, unexcused: { mode: 'always', limit: 0 } },
    schedule: [{ day: 4, start: '19:30', end: '21:00' }],
    startDate: '2026-08-06', expectedEndDate: null, endDate: null, status: 'active', onlineLink: 'https://zoom.us/j/9876543210', note: 'Học online',
  },
  {
    id: 'c10', tutorId: 'u13', name: 'Vật lý 8 - Cơ bản', subject: 'Vật lý',
    feeType: 'course', feeAmount: 3000000, feeRules: null,
    schedule: [{ day: 0, start: '09:00', end: '10:30' }],
    startDate: '2026-07-05', expectedEndDate: '2026-12-27', endDate: null, status: 'active', onlineLink: null, note: 'Khóa 6 tháng',
  },
  // Lớp demo học phí (02/10/2026): 4 học sinh, tháng trước CHƯA chốt để gia sư tự bấm "Chốt học phí tháng" khi demo
  {
    id: 'c6', tutorId: 'u2', name: 'Tiếng Anh 7 - Nhóm chiều', subject: 'Tiếng Anh',
    feeType: 'per_session', feeAmount: 100000,
    feeRules: { excused: { mode: 'over', limit: 1 }, unexcused: { mode: 'always', limit: 0 } },
    schedule: [{ day: 1, start: '17:00', end: '18:30' }, { day: 3, start: '17:00', end: '18:30' }],
    startDate: '2026-08-03', expectedEndDate: null, endDate: null, status: 'active', onlineLink: null, note: 'Nhóm 4 bạn lớp 7',
  },
]

// ---------------------------------------------------------------------
// 3. HỒ SƠ HỌC SINH (thuộc về từng Gia sư)
// - userId: tài khoản học sinh đã liên kết, null nếu chưa có / chưa xác nhận.
// - Hồ sơ vẫn dùng được để điểm danh, tính học phí dù chưa liên kết.
// ---------------------------------------------------------------------
const studentProfiles = [
  // Hồ sơ của cô Lan (u2)
  { id: 'p1', tutorId: 'u2', userId: 'u5', fullName: 'Trần Gia Bảo', birthYear: 2011, school: 'THCS Nguyễn Huệ', grade: 'Lớp 9', phone: null, parentName: 'Trần Văn Minh', parentPhone: '0935222333', note: null },
  { id: 'p2', tutorId: 'u2', userId: 'u8', fullName: 'Phạm Minh Khang', birthYear: 2011, school: 'THCS Lê Lợi', grade: 'Lớp 9', phone: '0978333444', parentName: 'Phạm Thu Hà', parentPhone: '0987111222', note: 'Hơi yếu phần hình học' },
  { id: 'p3', tutorId: 'u2', userId: null, fullName: 'Nguyễn Hải Đăng', birthYear: 2011, school: 'THCS Nguyễn Huệ', grade: 'Lớp 9', phone: null, parentName: 'Nguyễn Văn Tâm', parentPhone: '0905999000', note: 'Chưa có tài khoản' },
  { id: 'p4', tutorId: 'u2', userId: 'u7', fullName: 'Lê Ngọc Na', birthYear: 2014, school: 'THCS Trưng Vương', grade: 'Lớp 6', phone: null, parentName: 'Lê Hoàng Nam', parentPhone: '0914555666', note: null },

  // Hồ sơ của thầy Minh (u3)
  { id: 'p5', tutorId: 'u3', userId: 'u4', fullName: 'Lê Hoàng Nam', birthYear: 1998, school: null, grade: 'Người đi làm', phone: '0914555666', parentName: null, parentPhone: null, note: 'Mục tiêu IELTS 6.5' },
  { id: 'p6', tutorId: 'u3', userId: 'u9', fullName: 'Phạm Thu Vy', birthYear: 2009, school: 'THPT Phan Châu Trinh', grade: 'Lớp 11', phone: null, parentName: 'Phạm Thu Hà', parentPhone: '0987111222', note: null },
  { id: 'p7', tutorId: 'u3', userId: null, fullName: 'Đỗ Anh Quân', birthYear: 2008, school: 'THPT Trần Phú', grade: 'Lớp 12', phone: '0903777888', parentName: null, parentPhone: null, note: 'Đã gửi link liên kết hồ sơ, chờ xác nhận' },

  // Hồ sơ của thầy Nam (u4)
  { id: 'p8', tutorId: 'u4', userId: null, fullName: 'Võ Minh Thư', birthYear: 2010, school: 'THPT Hoàng Hoa Thám', grade: 'Lớp 10', phone: null, parentName: 'Võ Văn Hùng', parentPhone: '0909123123', note: null },
  // Hồ sơ lớp Tiếng Anh 7 của cô Lan (demo học phí): Khánh Linh không có SĐT nào (demo "Không có SĐT" khi gửi Zalo)
  { id: 'p10', tutorId: 'u2', userId: null, fullName: 'Trần Minh Anh', birthYear: 2013, school: 'THCS Lê Lợi', grade: 'Lớp 7', phone: null, parentName: 'Trần Quốc Huy', parentPhone: '0912345678', note: null },
  { id: 'p11', tutorId: 'u2', userId: null, fullName: 'Nguyễn Bảo Ngọc', birthYear: 2013, school: 'THCS Lê Lợi', grade: 'Lớp 7', phone: null, parentName: 'Nguyễn Thị Mai', parentPhone: '0938765432', note: null },
  { id: 'p12', tutorId: 'u2', userId: null, fullName: 'Lê Gia Huy', birthYear: 2013, school: 'THCS Trưng Vương', grade: 'Lớp 7', phone: '0967123987', parentName: null, parentPhone: null, note: 'Chỉ có SĐT học sinh' },
  { id: 'p13', tutorId: 'u2', userId: null, fullName: 'Phạm Khánh Linh', birthYear: 2013, school: 'THCS Trưng Vương', grade: 'Lớp 7', phone: null, parentName: null, parentPhone: null, note: 'Chưa có SĐT' },

  // Hồ sơ của cô Trang (u13)
  { id: 'p14', tutorId: 'u13', userId: null, fullName: 'Hồ Ngọc Hân', birthYear: 2013, school: 'THCS Kim Đồng', grade: 'Lớp 7', phone: null, parentName: 'Hồ Văn Lực', parentPhone: '0901112223', note: null },
  { id: 'p15', tutorId: 'u13', userId: null, fullName: 'Vũ Đức Anh', birthYear: 2013, school: 'THCS Kim Đồng', grade: 'Lớp 7', phone: '0977000111', parentName: 'Vũ Thị Hoa', parentPhone: '0977000222', note: 'Hay quên làm bài tập' },
  { id: 'p16', tutorId: 'u13', userId: null, fullName: 'Mai Gia Khánh', birthYear: 2013, school: 'THCS Nguyễn Du', grade: 'Lớp 7', phone: null, parentName: null, parentPhone: null, note: 'Chưa có SĐT' },
  { id: 'p17', tutorId: 'u13', userId: null, fullName: 'Đinh Phương Thảo', birthYear: 2011, school: 'THCS Nguyễn Du', grade: 'Lớp 9', phone: null, parentName: 'Đinh Văn Toàn', parentPhone: '0915666777', note: null },
  { id: 'p18', tutorId: 'u13', userId: null, fullName: 'Lý Thanh Tâm', birthYear: 2011, school: 'THCS Lê Lợi', grade: 'Lớp 9', phone: '0938111999', parentName: null, parentPhone: null, note: null },
  { id: 'p19', tutorId: 'u13', userId: null, fullName: 'Ngô Hải Yến', birthYear: 2005, school: 'ĐH Kinh tế', grade: 'Sinh viên', phone: '0966777888', parentName: null, parentPhone: null, note: 'Mục tiêu giao tiếp khi đi làm thêm' },
  { id: 'p20', tutorId: 'u13', userId: null, fullName: 'Trương Minh Nhật', birthYear: 2012, school: 'THCS Trưng Vương', grade: 'Lớp 8', phone: null, parentName: 'Trương Văn Phúc', parentPhone: '0903456789', note: null },
  { id: 'p21', tutorId: 'u13', userId: null, fullName: 'Hà Bảo Châu', birthYear: 2012, school: 'THCS Trưng Vương', grade: 'Lớp 8', phone: null, parentName: 'Hà Thị Lan', parentPhone: '0919888777', note: null },
  // Cô Trang (u13) là HỌC SINH lớp IELTS của thầy Minh (hồ sơ p22 do thầy Minh tạo, đã liên kết tài khoản u13)
  { id: 'p22', tutorId: 'u3', userId: 'u13', fullName: 'Đặng Thu Trang', birthYear: 1996, school: null, grade: 'Người đi làm', phone: '0908246810', parentName: null, parentPhone: null, note: 'Mục tiêu IELTS 6.5 để đi du học' },
  // Con của cô Trang học lớp Hóa của thầy Nam (u13 là PHỤ HUYNH)
  { id: 'p23', tutorId: 'u4', userId: null, fullName: 'Đặng Minh Khôi', birthYear: 2010, school: 'THPT Hoàng Hoa Thám', grade: 'Lớp 10', phone: null, parentName: 'Đặng Thu Trang', parentPhone: '0908246810', note: null },

  { id: 'p9', tutorId: 'u4', userId: 'u12', fullName: 'Hoàng Tuấn Kiệt', birthYear: 2010, school: 'THPT Hoàng Hoa Thám', grade: 'Lớp 10', phone: null, parentName: 'Hoàng Văn Sơn', parentPhone: '0935444555', note: null },
]

// ---------------------------------------------------------------------
// 4. THÀNH VIÊN LỚP (hồ sơ học sinh nào thuộc lớp nào)
// - Tài khoản học sinh (hồ sơ có userId) xem được mọi lớp mà hồ sơ đang học (status 'active')
// - status: 'active' | 'removed' (gỡ khỏi lớp, không xóa cứng)
// - customFee: mức phí riêng cho học sinh này (null = dùng mức của lớp)
// - removedAt: ngày bị gỡ khỏi lớp (null = đang học) – học phí không phát sinh từ tháng sau ngày này (GĐ5f)
// ---------------------------------------------------------------------
const classMembers = [
  { id: 'm1', classId: 'c1', studentId: 'p1', status: 'active', customFee: null, joinedAt: '2026-09-01', removedAt: null },
  { id: 'm2', classId: 'c1', studentId: 'p2', status: 'active', customFee: 130000, joinedAt: '2026-09-01', removedAt: null },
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
  { id: 'm17', classId: 'c7', studentId: 'p16', status: 'active', customFee: 100000, joinedAt: '2026-08-04', removedAt: null },
  { id: 'm18', classId: 'c8', studentId: 'p17', status: 'active', customFee: null, joinedAt: '2026-07-04', removedAt: null },
  { id: 'm19', classId: 'c8', studentId: 'p18', status: 'active', customFee: null, joinedAt: '2026-07-04', removedAt: null },
  { id: 'm20', classId: 'c9', studentId: 'p19', status: 'active', customFee: null, joinedAt: '2026-08-06', removedAt: null },
  { id: 'm21', classId: 'c10', studentId: 'p20', status: 'active', customFee: null, joinedAt: '2026-07-05', removedAt: null },
  { id: 'm22', classId: 'c10', studentId: 'p21', status: 'active', customFee: 2500000, joinedAt: '2026-08-02', removedAt: null }, // vào giữa khóa: mức phí riêng
  { id: 'm23', classId: 'c3', studentId: 'p22', status: 'active', customFee: null, joinedAt: '2026-09-07', removedAt: null },
  { id: 'm24', classId: 'c4', studentId: 'p23', status: 'active', customFee: null, joinedAt: '2026-09-06', removedAt: null },
  { id: 'm11', classId: 'c6', studentId: 'p10', status: 'active', customFee: null, joinedAt: '2026-08-03', removedAt: null },
  { id: 'm12', classId: 'c6', studentId: 'p11', status: 'active', customFee: null, joinedAt: '2026-08-03', removedAt: null },
  { id: 'm13', classId: 'c6', studentId: 'p12', status: 'active', customFee: 90000, joinedAt: '2026-08-03', removedAt: null },
  { id: 'm14', classId: 'c6', studentId: 'p13', status: 'active', customFee: null, joinedAt: '2026-09-14', removedAt: null },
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
// 7. TIN NHẮN ZALO ĐÃ GỬI: khai báo ở mục 16 (cuối file) vì nội dung cần dữ liệu bài tập
// ---------------------------------------------------------------------

// ---------------------------------------------------------------------
// 8. BUỔI HỌC (chỉ lưu buổi CÓ THAY ĐỔI; buổi theo lịch cố định được tự suy ra – xem utils/sessions.js)
// - type: 'regular' (theo lịch cố định) | 'makeup' (học bù)
// - status: 'scheduled' | 'cancelled' (đã hủy)
// - originalDate/Start/End: ngày giờ gốc theo lịch cố định (buổi 'regular'); khác date/start/end = đã dời
// - note: lý do dời / hủy, hoặc ghi chú buổi học bù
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
    note: 'Học bù buổi 10/09', content: 'Hệ hai phương trình bậc nhất hai ẩn, giải bằng phương pháp thế.', createdAt: '2026-09-10',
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
// 9. ĐIỂM DANH – status: 'present' (Có mặt) | 'excused' (Vắng có phép) | 'unexcused' (Vắng không phép)
// ---------------------------------------------------------------------
let attendanceCount = 0
// Tạo điểm danh của 1 buổi: attend('s1', { p1: 'present', p2: 'excused' })
function attend(sessionId, statusMap) {
  return Object.entries(statusMap).map(([studentId, status]) => {
    attendanceCount += 1
    return { id: `a${attendanceCount}`, sessionId, studentId, status }
  })
}
const P = 'present'
const E = 'excused'
const U = 'unexcused'

const attendance = [
  ...attend('s1', { p1: P, p2: P }), // Đăng (p3) vào lớp từ 03/09
  ...attend('s2', { p1: P, p2: E, p3: P }),
  ...attend('s3', { p1: P, p2: P, p3: U }),
  ...attend('s5', { p1: P, p2: P, p3: P }),
  ...attend('s6', { p1: P, p2: P, p3: E }),
  ...attend('s7', { p1: E, p2: P, p3: P }),
  ...attend('s8', { p1: P, p2: P, p3: U }),
  ...attend('s9', { p1: P, p2: U, p3: P }),
  ...attend('s11', { p4: P }),
  ...attend('s12', { p4: P }),
  ...attend('s13', { p4: E }),
  ...attend('s14', { p5: P, p6: P, p22: P }),
  ...attend('s15', { p5: P, p6: E, p22: P }),
  ...attend('s16', { p5: P, p6: P, p22: E }),
  ...attend('s17', { p5: U, p6: P, p22: P }),
  ...attend('s18', { p5: P, p6: P, p22: P }),
  ...attend('s19', { p5: P, p6: P, p22: P }), // Quân (p7) vào lớp từ 24/09
  ...attend('s20', { p8: P, p9: P, p23: P }),
  ...attend('s21', { p8: P, p9: U, p23: P }),
  ...attend('s22', { p8: P, p9: P, p23: U }),
]

// Lớp c5 – Toán 8 hè (Thứ 2, Thứ 6, 08:00-09:30, 01/06 – 15/08/2026): sinh tự động các buổi và điểm danh
// của Bảo (p1) để tính học phí các tháng 6, 7, 8. Vắng có phép 10/07 (lớp không tính), vắng không phép 03/08 (lớp luôn tính).
const c5Sessions = []
const c5Attendance = []
for (let date = '2026-06-01'; date <= '2026-08-15'; date = addDays(date, 1)) {
  const day = weekDayOf(date)
  if (day !== 1 && day !== 5) continue
  const id = `s5_${date.replaceAll('-', '')}`
  c5Sessions.push(regular(id, 'c5', date, '08:00', '09:30', 'Ôn tập và luyện đề Toán 8 (lớp hè).'))
  const status = date === '2026-07-10' ? E : date === '2026-08-03' ? U : P
  c5Attendance.push(...attend(id, { p1: status }))
}

// Lớp c2 – Toán 6 (Thứ 7, 09:00-10:30) tháng 8/2026 (GĐ5h – để báo cáo có dữ liệu nhiều tháng): sinh buổi và điểm danh
// của Na (p4). Buổi 22/08 gia sư nghỉ (đã hủy) – khớp khoản trừ học phí tháng 8 của Na. Vắng có phép 15/08.
const c2Sessions = []
const c2Attendance = []
for (let date = '2026-08-01'; date <= '2026-08-31'; date = addDays(date, 7)) {
  const id = `s2_${date.replaceAll('-', '')}`
  if (date === '2026-08-22') {
    c2Sessions.push(regular(id, 'c2', date, '09:00', '10:30', null, { status: 'cancelled', note: 'Gia sư bận việc gia đình' }))
    continue
  }
  c2Sessions.push(regular(id, 'c2', date, '09:00', '10:30', 'Ôn tập số tự nhiên và các phép tính (lớp 6).'))
  c2Attendance.push(...attend(id, { p4: date === '2026-08-15' ? E : P }))
}

// ---------------------------------------------------------------------
// 10. NHẬN XÉT THEO BUỔI (mỗi học sinh 1 nhận xét / buổi). createdAt / updatedAt: 'YYYY-MM-DDTHH:mm'
//     updatedAt khác createdAt = đã sửa (hiện "Đã sửa lúc ..."). Không có chức năng xóa nhận xét.
// ---------------------------------------------------------------------
// attitude (ý thức: good | fair | average | poor), note (ghi chú) – thêm 01/10/2026 cho Nhật ký học tập
const sessionComments = [
  { id: 'n1', sessionId: 's9', studentId: 'p1', attitude: 'good', note: 'Chuẩn bị thi giữa kỳ', content: 'Làm đề tốt, 8/10 câu đúng. Cần trình bày lời giải gọn hơn.', createdAt: '2026-09-24T20:30', updatedAt: '2026-09-24T20:30' },
  { id: 'n2', sessionId: 's9', studentId: 'p2', attitude: 'poor', note: 'Đã báo phụ huynh', content: 'Vắng không phép, cần tự làm lại đề luyện tập và nộp vào buổi sau.', createdAt: '2026-09-24T20:30', updatedAt: '2026-09-24T20:30' },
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
const sessionDocuments = [
  { id: 'd1', sessionId: 's9', name: 'De-on-tap-he-phuong-trinh.txt', size: new Blob([doc1]).size, mimeType: 'text/plain', dataUrl: textFile(doc1), uploadedAt: '2026-09-24' },
  { id: 'd2', sessionId: 's19', name: 'IELTS-Writing-Task2-samples.txt', size: new Blob([doc2]).size, mimeType: 'text/plain', dataUrl: textFile(doc2), uploadedAt: '2026-09-23' },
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
    id: 'as1', tutorId: 'u2', classId: 'c1', sessionId: 's9', type: 'quiz',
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
    id: 'as5', tutorId: 'u3', classId: 'c3', sessionId: 's19', type: 'flashcard',
    title: 'Từ vựng Writing Task 2 – Education', description: 'Lật từng thẻ, tự đánh dấu từ đã thuộc rồi bấm Hoàn thành.',
    dueAt: null, studentIds: ['p5', 'p6', 'p22'], createdAt: '2026-09-23T21:00', // flashcard: không có hạn nộp
    content: {
      cards: [
        { id: 't1', front: 'curriculum', back: 'chương trình học' },
        { id: 't2', front: 'tuition fee', back: 'học phí' },
        { id: 't3', front: 'compulsory', back: 'bắt buộc' },
        { id: 't4', front: 'vocational training', back: 'đào tạo nghề' },
        { id: 't5', front: 'academic performance', back: 'kết quả học tập' },
        { id: 't6', front: 'extracurricular', back: 'ngoại khóa' },
      ],
    },
  }),
  assignment({
    id: 'as6', tutorId: 'u3', classId: 'c3', type: 'essay', assignTo: 'students',
    title: 'Viết mở bài Writing Task 2', description: 'Viết khoảng 50-70 từ.',
    dueAt: dueIn(4, '22:00'), studentIds: ['p5', 'p6'], createdAt: '2026-09-24T21:00',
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
  assignment({
    id: 'as10', tutorId: 'u2', classId: 'c2', type: 'flashcard',
    title: 'Thuật ngữ về tập hợp', dueAt: null, studentIds: ['p4'], createdAt: '2026-08-15T11:00',
    content: {
      cards: [
        { id: 't1', front: 'Tập hợp', back: 'Nhóm các đối tượng xác định' },
        { id: 't2', front: 'Phần tử', back: 'Mỗi đối tượng trong tập hợp' },
        { id: 't3', front: 'Kí hiệu ∈', back: 'Thuộc' },
        { id: 't4', front: 'Kí hiệu ∉', back: 'Không thuộc' },
        { id: 't5', front: 'Tập hợp ℕ', back: 'Tập hợp các số tự nhiên' },
      ],
    },
  }),

  // Thầy Nam – lớp Hóa 10 (c4: p8 Thư, p9 Kiệt – chưa có tài khoản)
  assignment({
    id: 'as8', tutorId: 'u4', classId: 'c4', sessionId: 's22', type: 'essay', assignTo: 'students',
    title: 'Viết cấu hình electron 10 nguyên tố đầu', dueAt: dueIn(6, '21:00'), studentIds: ['p8'], createdAt: '2026-09-20T16:00',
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
  return { updatedAt: null, answers: null, files: [], score: null, comment: null, gradedAt: null, remembered: [], ...fields }
}

const submissions = [
  // as1 trắc nghiệm: Bảo nộp, hệ thống tự chấm 3/4 câu = 7.5, gia sư thêm nhận xét
  submission({
    id: 'b1', assignmentId: 'as1', studentId: 'p1', submittedAt: '2026-09-25T20:15',
    answers: { q1: 0, q2: 2, q3: 0, q4: 0 }, score: 7.5, gradedAt: '2026-09-25T20:15',
    comment: 'Xem lại câu 4 về phương pháp cộng đại số.',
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
  // as5 flashcard: Nam thuộc 5/6 thẻ
  submission({
    id: 'b5', assignmentId: 'as5', studentId: 'p5', submittedAt: '2026-09-24T15:00',
    remembered: ['t1', 't2', 't3', 't5', 't6'], gradedAt: '2026-09-26T19:00', updatedAt: '2026-09-26T19:00', attempts: 2, // học lại 1 lần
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
  submission({
    id: 'b8', assignmentId: 'as10', studentId: 'p4', submittedAt: '2026-08-27T18:00',
    remembered: ['t1', 't2', 't3', 't5'], gradedAt: '2026-08-27T18:00',
  }),
  // Lớp Hóa (GĐ6): Kiệt làm trắc nghiệm AI được 7.5, nộp tự luận chờ thầy Nam chấm
  submission({
    id: 'b11', assignmentId: 'as14', studentId: 'p9', submittedAt: '2026-09-18T20:00',
    answers: { q1: 1, q2: 2, q3: 0, q4: 0 }, score: 7.5, comment: 'Xem lại công thức số khối.', gradedAt: '2026-09-18T20:00',
  }),
  submission({
    id: 'b12', assignmentId: 'as15', studentId: 'p9', submittedAt: '2026-09-27T20:30',
    answers: 'Al có Z = 13 nên có 13 proton và 13 electron. Số neutron N = A - Z = 27 - 13 = 14. Tổng số hạt = 13 + 13 + 14 = 40.',
  }),
  // Cô Trang (p22) học flashcard IELTS; con Khôi (p23) làm trắc nghiệm Hóa được 10
  submission({
    id: 'b13', assignmentId: 'as5', studentId: 'p22', submittedAt: '2026-09-25T22:00',
    remembered: ['t1', 't2', 't3', 't4'], gradedAt: '2026-09-25T22:00', attempts: 1,
  }),
  submission({
    id: 'b14', assignmentId: 'as14', studentId: 'p23', submittedAt: '2026-09-17T19:00',
    answers: { q1: 1, q2: 2, q3: 0, q4: 3 }, score: 10, comment: 'Rất tốt!', gradedAt: '2026-09-17T19:00',
  }),
  // as6 tự luận CÒN HẠN, CHƯA CHẤM: Nam đã nộp -> thử chức năng "Sửa bài nộp" (đăng nhập nam.le)
  submission({
    id: 'b6', assignmentId: 'as6', studentId: 'p5', submittedAt: '2026-09-26T21:10',
    answers: 'It is argued that university students should be free to choose any subject, while others think they should focus on subjects that are useful for their future careers. This essay will discuss both views.',
  }),
]

// ---------------------------------------------------------------------
// 14. HỌC PHÍ (GĐ5f) – cách tính xem utils/fee.js. month: 'YYYY-MM'
// - feeAdjustments: điều chỉnh cộng (+) / trừ (-) theo tháng, bắt buộc lý do
// - feeClosings: chốt tháng – lưu cố định số tiền (sessionCount = số buổi tính tiền, null nếu không theo buổi)
// - payments: khoản đã thu (chỉ cho tháng đã chốt). method: 'cash' | 'transfer' | null
// Trạng thái mẫu:
//   Na (p4) – Toán 6 (theo tháng) tháng 08: đã chốt, có khoản trừ, ĐÃ ĐÓNG ĐỦ; tháng 09: tạm tính
//   Bảo (p1) – Toán 8 hè (theo buổi, 130.000đ): tháng 06 ĐÃ ĐÓNG ĐỦ, tháng 07 ĐÓNG MỘT PHẦN, tháng 08 CHƯA ĐÓNG
//   Các lớp tháng 09: tạm tính (Bảo – Toán 9 có khoản cộng tiền photo)
// ---------------------------------------------------------------------
const feeAdjustments = [
  { id: 'fa1', classId: 'c2', studentId: 'p4', month: '2026-08', amount: -100000, reason: 'Gia sư nghỉ buổi 22/08, trừ lại cho phụ huynh', createdAt: '2026-08-25' },
  { id: 'fa2', classId: 'c1', studentId: 'p1', month: '2026-09', amount: 50000, reason: 'Tiền photo bộ đề ôn thi vào 10', createdAt: '2026-09-24' },
]

const feeClosings = [
  { id: 'fc1', classId: 'c2', studentId: 'p4', month: '2026-08', sessionCount: null, baseAmount: 1200000, adjustmentTotal: -100000, totalAmount: 1100000, closedAt: '2026-08-31' },
  { id: 'fc2', classId: 'c5', studentId: 'p1', month: '2026-06', sessionCount: 9, baseAmount: 1170000, adjustmentTotal: 0, totalAmount: 1170000, closedAt: '2026-06-30' },
  { id: 'fc3', classId: 'c5', studentId: 'p1', month: '2026-07', sessionCount: 8, baseAmount: 1040000, adjustmentTotal: 0, totalAmount: 1040000, closedAt: '2026-07-31' },
  { id: 'fc4', classId: 'c5', studentId: 'p1', month: '2026-08', sessionCount: 4, baseAmount: 520000, adjustmentTotal: 0, totalAmount: 520000, closedAt: '2026-08-16' },
]

const payments = [
  { id: 'pm1', classId: 'c2', studentId: 'p4', month: '2026-08', amount: 1100000, paidAt: '2026-09-02', method: 'transfer', note: 'Phụ huynh chuyển khoản', createdAt: '2026-09-02' },
  { id: 'pm2', classId: 'c5', studentId: 'p1', month: '2026-06', amount: 1170000, paidAt: '2026-07-01', method: 'cash', note: null, createdAt: '2026-07-01' },
  { id: 'pm3', classId: 'c5', studentId: 'p1', month: '2026-07', amount: 500000, paidAt: '2026-08-03', method: 'transfer', note: 'Đóng trước một phần', createdAt: '2026-08-03' },
]

// ---------------------------------------------------------------------
// 15. NHẬN XÉT GIAI ĐOẠN (GĐ5g – UC13). createdAt / updatedAt: 'YYYY-MM-DDTHH:mm'
// ---------------------------------------------------------------------
const periodComments = [
  {
    id: 'pc1', tutorId: 'u2', classId: 'c1', studentId: 'p1', fromDate: '2026-09-01', toDate: '2026-09-26',
    content: 'Bảo tiến bộ rõ ở chương hệ phương trình, làm bài cẩn thận và nộp bài đúng hạn.',
    strengths: 'Nắm chắc phương pháp thế và phương pháp cộng đại số; chủ động hỏi bài.',
    improvements: 'Trình bày lời giải còn dài, cần ghi rõ điều kiện của ẩn khi kết luận.',
    createdAt: '2026-09-26T21:00', updatedAt: '2026-09-27T08:30', // đã sửa
  },
  {
    id: 'pc2', tutorId: 'u2', classId: 'c1', studentId: 'p3', fromDate: '2026-09-03', toDate: '2026-09-26',
    content: 'Đăng đi học chưa đều (2 buổi vắng không phép) nên còn hổng phần giải bài toán bằng cách lập hệ phương trình.',
    strengths: 'Hiểu bài nhanh khi được giảng lại, tiến bộ ở dạng toán chuyển động.',
    improvements: 'Đi học đều hơn, làm đủ bài tập về nhà.',
    createdAt: '2026-09-26T21:10', updatedAt: '2026-09-26T21:10',
  },
  {
    id: 'pc3', tutorId: 'u2', classId: 'c2', studentId: 'p4', fromDate: '2026-09-01', toDate: '2026-09-20',
    content: 'Na học đều (1 buổi vắng có phép), nắm vững tập hợp và thứ tự thực hiện phép tính.',
    strengths: 'Cẩn thận, chữ viết rõ ràng, nộp bài đầy đủ.', improvements: 'Luyện thêm tính nhẩm để làm bài nhanh hơn.',
    createdAt: '2026-09-20T10:00', updatedAt: '2026-09-20T10:00',
  },
  {
    id: 'pc4', tutorId: 'u3', classId: 'c3', studentId: 'p5', fromDate: '2026-09-07', toDate: '2026-09-26',
    content: 'Anh Nam theo kịp tiến độ lớp, kỹ năng Reading và Writing Task 1 tiến bộ rõ.',
    strengths: 'Từ vựng chủ đề Education tốt.', improvements: 'Speaking Part 1 còn ngập ngừng, cần luyện nói mỗi ngày.',
    createdAt: '2026-09-26T22:00', updatedAt: '2026-09-26T22:00',
  },
  {
    id: 'pc5', tutorId: 'u4', classId: 'c4', studentId: 'p8', fromDate: '2026-09-06', toDate: '2026-09-26',
    content: 'Thư học chăm, nắm được thành phần nguyên tử và cấu hình electron cơ bản.',
    strengths: 'Đi học đầy đủ, làm bài chính xác.', improvements: null,
    createdAt: '2026-09-26T16:00', updatedAt: '2026-09-26T16:00',
  },
]

// ---------------------------------------------------------------------
// 16. TIN NHẮN ZALO ĐÃ GỬI (GĐ5g – UC16, mô phỏng một chiều) – lịch sử gửi mẫu
// { id, tutorId, classId, template, toName, toPhone, recipientType: 'student' | 'parent', content, sentAt }
// template: 'schedule' | 'assignment' | 'assignment_reminder' | 'fee_reminder' | 'comment' | 'link'
// ---------------------------------------------------------------------
// Hạn nộp dạng 'Thứ 4, 30/09/2026 21:00' (giống giao diện)
function dueText(dueAt) {
  return `${formatDayDate(dueAt.slice(0, 10))} ${dueAt.slice(11)}`
}
const as1 = assignments.find((a) => a.id === 'as1')
const as8 = assignments.find((a) => a.id === 'as8')
const zaloMessages = [
  {
    id: 'z1', tutorId: 'u2', classId: 'c5', template: 'fee_reminder', toName: 'Trần Văn Minh', toPhone: '0935222333', recipientType: 'parent',
    content: '[Sổ Gia Sư] Kính gửi phụ huynh em Trần Gia Bảo, học phí tháng 07/2026 lớp "Toán 8 - Hè 2026" của em Trần Gia Bảo: phải thu 1.040.000đ, đã đóng 500.000đ, còn nợ 540.000đ. Vui lòng thanh toán trực tiếp cho gia sư.',
    sentAt: '2026-08-20T09:00',
  },
  {
    id: 'z2', tutorId: 'u2', classId: 'c1', template: 'comment', toName: 'Trần Văn Minh', toPhone: '0935222333', recipientType: 'parent',
    content: '[Sổ Gia Sư] Kính gửi phụ huynh em Trần Gia Bảo, nhận xét buổi học Thứ 5, 24/09/2026 · 18:00-19:30 lớp "Toán 9 - Ôn thi vào 10" của em Trần Gia Bảo: Làm đề tốt, 8/10 câu đúng. Cần trình bày lời giải gọn hơn.',
    sentAt: '2026-09-24T21:00',
  },
  {
    id: 'z3', tutorId: 'u2', classId: 'c1', template: 'assignment', toName: 'Phạm Minh Khang', toPhone: '0978333444', recipientType: 'student',
    content: `[Sổ Gia Sư] Chào Phạm Minh Khang, lớp "Toán 9 - Ôn thi vào 10" có bài tập mới "${as1.title}" (Trắc nghiệm), hạn nộp ${dueText(as1.dueAt)}. Vào mục "Bài tập của tôi" trên Sổ Gia Sư để làm bài.`,
    sentAt: '2026-09-24T20:10',
  },
  {
    id: 'z4', tutorId: 'u2', classId: 'c1', template: 'schedule', toName: 'Trần Văn Minh', toPhone: '0935222333', recipientType: 'parent',
    content: '[Sổ Gia Sư] Kính gửi phụ huynh em Trần Gia Bảo, lớp "Toán 9 - Ôn thi vào 10" dời buổi học Thứ 3, 29/09/2026 · 18:00-19:30 sang Thứ 4, 30/09/2026 · 18:00-19:30. Lý do: Trùng lịch họp phụ huynh ở trường.',
    sentAt: '2026-09-25T20:05',
  },
  {
    id: 'z5', tutorId: 'u2', classId: 'c1', template: 'schedule', toName: 'Phạm Minh Khang', toPhone: '0978333444', recipientType: 'student',
    content: '[Sổ Gia Sư] Chào Phạm Minh Khang, lớp "Toán 9 - Ôn thi vào 10" dời buổi học Thứ 3, 29/09/2026 · 18:00-19:30 sang Thứ 4, 30/09/2026 · 18:00-19:30. Lý do: Trùng lịch họp phụ huynh ở trường.',
    sentAt: '2026-09-25T20:05',
  },
  {
    id: 'z6', tutorId: 'u3', classId: 'c3', template: 'comment', toName: 'Lê Hoàng Nam', toPhone: '0914555666', recipientType: 'student',
    content: '[Sổ Gia Sư] Chào Lê Hoàng Nam, nhận xét buổi học Thứ 4, 23/09/2026 · 19:30-21:00 lớp "IELTS 6.5 - Nhóm tối" của em Lê Hoàng Nam: Bài viết có ý tốt, cần đa dạng cấu trúc câu hơn.',
    sentAt: '2026-09-23T21:30',
  },
  {
    id: 'z7', tutorId: 'u4', classId: 'c4', template: 'assignment_reminder', toName: 'Võ Văn Hùng', toPhone: '0909123123', recipientType: 'parent',
    content: `[Sổ Gia Sư] Kính gửi phụ huynh em Võ Minh Thư, em Võ Minh Thư chưa nộp bài tập "${as8.title}" của lớp "Hóa 10 - Nền tảng", hạn nộp ${dueText(as8.dueAt)}.`,
    sentAt: '2026-09-27T19:00',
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
  zaloMessages,
  sessions: [...sessions, ...c5Sessions, ...c2Sessions],
  attendance: [...attendance, ...c5Attendance, ...c2Attendance],
  sessionComments,
  sessionDocuments,
  assignments,
  submissions,
  feeAdjustments,
  feeClosings,
  payments,
  periodComments,
  // Lượt làm bài trắc nghiệm có giới hạn thời gian (bấm "Bắt đầu làm bài"):
  // { id, assignmentId, studentId, startedAt: 'YYYY-MM-DDTHH:mm', startedMs: số mili giây, answers: { questionId: vị trí } }
  quizAttempts: [],
  // Cờ "đã nhắc hạn nộp tự động" (mỗi học sinh 1 lần / bài): { assignmentId, studentId, sentAt }
  deadlineReminders: [],
}

// ---------------------------------------------------------------------
// BÀI TẬP DEMO NHẮC HẠN NỘP TỰ ĐỘNG
// Mỗi khi nạp / đặt lại dữ liệu mẫu: thêm 1 bài đã giao (giao từ hôm qua), hạn nộp = bây giờ + 2 giờ,
// lớp Toán 9 (c1); Gia Bảo (p1, có tài khoản, có phụ huynh liên kết) chưa nộp
// -> mở web là hệ thống ghi tin "Nhắc hạn nộp (tự động)" vào zaloMessages (không có màn hình lịch sử gửi).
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
