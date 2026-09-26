// =====================================================================
// MOCK DATA GỐC
// Dữ liệu này dùng chung cho mọi màn hình.
// Khi chạy lần đầu, dữ liệu được copy vào LocalStorage.
// Muốn quay về dữ liệu ban đầu: xóa khóa "sogiasu_db" trong LocalStorage
// (DevTools > Application > Local Storage) rồi tải lại trang.
//
// Các giai đoạn sau sẽ bổ sung thêm: bài tập, học phí, nhận xét giai đoạn...
// (thêm bảng mới, không sửa cấu trúc bảng cũ).
// =====================================================================

// Tăng số này khi đổi cấu trúc dữ liệu để LocalStorage tự nạp lại dữ liệu mới
export const DATA_VERSION = 5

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
  { id: 'p9', tutorId: 'u4', userId: null, fullName: 'Hoàng Tuấn Kiệt', birthYear: 2010, school: 'THPT Hoàng Hoa Thám', grade: 'Lớp 10', phone: null, parentName: 'Hoàng Văn Sơn', parentPhone: '0935444555', note: null },
]

// ---------------------------------------------------------------------
// 4. THÀNH VIÊN LỚP (hồ sơ học sinh nào thuộc lớp nào)
// - Tài khoản học sinh (hồ sơ có userId) xem được mọi lớp mà hồ sơ đang học (status 'active')
// - status: 'active' | 'removed' (gỡ khỏi lớp, không xóa cứng)
// - customFee: mức phí riêng cho học sinh này (null = dùng mức của lớp)
// ---------------------------------------------------------------------
const classMembers = [
  { id: 'm1', classId: 'c1', studentId: 'p1', status: 'active', customFee: null, joinedAt: '2026-09-01' },
  { id: 'm2', classId: 'c1', studentId: 'p2', status: 'active', customFee: 130000, joinedAt: '2026-09-01' },
  { id: 'm3', classId: 'c1', studentId: 'p3', status: 'active', customFee: null, joinedAt: '2026-09-03' },
  { id: 'm4', classId: 'c2', studentId: 'p4', status: 'active', customFee: null, joinedAt: '2026-08-01' },
  { id: 'm5', classId: 'c3', studentId: 'p5', status: 'active', customFee: null, joinedAt: '2026-09-07' },
  { id: 'm6', classId: 'c3', studentId: 'p6', status: 'active', customFee: null, joinedAt: '2026-09-07' },
  { id: 'm7', classId: 'c3', studentId: 'p7', status: 'active', customFee: null, joinedAt: '2026-09-24' },
  { id: 'm8', classId: 'c4', studentId: 'p8', status: 'active', customFee: null, joinedAt: '2026-09-06' },
  { id: 'm9', classId: 'c4', studentId: 'p9', status: 'active', customFee: null, joinedAt: '2026-09-06' },
  { id: 'm10', classId: 'c5', studentId: 'p1', status: 'active', customFee: null, joinedAt: '2026-06-01' },
]

// ---------------------------------------------------------------------
// 5. LIÊN KẾT PHỤ HUYNH - HỌC SINH (chỉ lưu các liên kết đã xác nhận)
// ---------------------------------------------------------------------
const parentLinks = [
  { id: 'l1', studentId: 'p1', parentUserId: 'u3', linkedAt: '2026-09-02' },
  { id: 'l2', studentId: 'p4', parentUserId: 'u4', linkedAt: '2026-08-02' },
  { id: 'l3', studentId: 'p2', parentUserId: 'u6', linkedAt: '2026-09-02' },
  { id: 'l4', studentId: 'p6', parentUserId: 'u6', linkedAt: '2026-09-08' },
]

// ---------------------------------------------------------------------
// 6. LINK LIÊN KẾT (thay cho lời mời bằng tên đăng nhập/SĐT)
// - type: 'class'   = link lớp, dùng chung cho học sinh mới (classId)
//         'profile' = link riêng của 1 hồ sơ CHƯA liên kết tài khoản (studentId)
//         'parent'  = link cho phụ huynh của 1 hồ sơ (studentId)
// - code: mã trong đường dẫn /lien-ket/<code>
// - Mỗi lớp / hồ sơ chỉ có 1 link, dùng nhiều lần, không hết hạn, không tạo lại.
// - active: false = link hồ sơ đã dùng xong (hồ sơ đã gắn tài khoản)
// ---------------------------------------------------------------------
const inviteLinks = [
  // Link lớp
  { id: 'k1', code: 'k7m2q9ta', type: 'class', tutorId: 'u2', classId: 'c1', studentId: null, active: true, createdAt: '2026-09-01' },
  { id: 'k2', code: 'p3x8v1nd', type: 'class', tutorId: 'u2', classId: 'c2', studentId: null, active: true, createdAt: '2026-08-01' },
  { id: 'k3', code: 'r5t2w8ye', type: 'class', tutorId: 'u3', classId: 'c3', studentId: null, active: true, createdAt: '2026-09-07' },
  { id: 'k4', code: 'h4j9b6uc', type: 'class', tutorId: 'u4', classId: 'c4', studentId: null, active: true, createdAt: '2026-09-06' },
  { id: 'k5', code: 'z2n7c5mf', type: 'class', tutorId: 'u2', classId: 'c5', studentId: null, active: true, createdAt: '2026-06-01' }, // lớp đã kết thúc -> không dùng được

  // Link hồ sơ (chỉ hồ sơ chưa liên kết tài khoản)
  { id: 'k7', code: 'q8d4s1ga', type: 'profile', tutorId: 'u2', classId: null, studentId: 'p3', active: true, createdAt: '2026-09-03' },
  { id: 'k8', code: 'w3e6r9tb', type: 'profile', tutorId: 'u3', classId: null, studentId: 'p7', active: true, createdAt: '2026-09-24' },
  { id: 'k9', code: 'y1u5i2oc', type: 'profile', tutorId: 'u4', classId: null, studentId: 'p8', active: true, createdAt: '2026-09-06' },
  { id: 'k10', code: 'a6s3d7fh', type: 'profile', tutorId: 'u4', classId: null, studentId: 'p9', active: true, createdAt: '2026-09-06' },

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
]

// ---------------------------------------------------------------------
// 7. TIN NHẮN ZALO ĐÃ GỬI (mô phỏng, một chiều) – dùng tiếp ở GĐ5g
// - toPhone: SĐT người nhận (gia sư nhập); toName: tên người nhận nếu biết (có thể null)
// - type: 'class_link' | 'profile_link' | 'parent_link' | các loại khác bổ sung ở giai đoạn sau
// ---------------------------------------------------------------------
const zaloMessages = []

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
  ...attend('s14', { p5: P, p6: P }),
  ...attend('s15', { p5: P, p6: E }),
  ...attend('s16', { p5: P, p6: P }),
  ...attend('s17', { p5: U, p6: P }),
  ...attend('s18', { p5: P, p6: P }),
  ...attend('s19', { p5: P, p6: P }), // Quân (p7) vào lớp từ 24/09
  ...attend('s20', { p8: P, p9: P }),
  ...attend('s21', { p8: P, p9: U }),
  ...attend('s22', { p8: P, p9: P }),
]

// ---------------------------------------------------------------------
// 10. NHẬN XÉT THEO BUỔI (mỗi học sinh 1 nhận xét / buổi)
// ---------------------------------------------------------------------
const sessionComments = [
  { id: 'n1', sessionId: 's9', studentId: 'p1', content: 'Làm đề tốt, 8/10 câu đúng. Cần trình bày lời giải gọn hơn.', createdAt: '2026-09-24', updatedAt: '2026-09-24' },
  { id: 'n2', sessionId: 's9', studentId: 'p2', content: 'Vắng không phép, cần tự làm lại đề luyện tập và nộp vào buổi sau.', createdAt: '2026-09-24', updatedAt: '2026-09-24' },
  { id: 'n3', sessionId: 's9', studentId: 'p3', content: 'Tiến bộ ở dạng toán chuyển động, còn nhầm dấu khi chuyển vế.', createdAt: '2026-09-24', updatedAt: '2026-09-24' },
  { id: 'n4', sessionId: 's8', studentId: 'p1', content: 'Hiểu bài nhanh, chủ động hỏi bài.', createdAt: '2026-09-22', updatedAt: '2026-09-22' },
  { id: 'n5', sessionId: 's12', studentId: 'p4', content: 'Na làm bài cẩn thận, cần luyện thêm tính nhẩm.', createdAt: '2026-09-12', updatedAt: '2026-09-12' },
  { id: 'n6', sessionId: 's19', studentId: 'p5', content: 'Bài viết có ý tốt, cần đa dạng cấu trúc câu hơn.', createdAt: '2026-09-23', updatedAt: '2026-09-23' },
  { id: 'n7', sessionId: 's19', studentId: 'p6', content: 'Cần luyện thêm cách viết mở bài cho Task 2.', createdAt: '2026-09-23', updatedAt: '2026-09-23' },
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

export const initialData = {
  version: DATA_VERSION,
  users,
  classes,
  studentProfiles,
  classMembers,
  parentLinks,
  inviteLinks,
  zaloMessages,
  sessions,
  attendance,
  sessionComments,
  sessionDocuments,
}
