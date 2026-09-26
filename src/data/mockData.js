// =====================================================================
// MOCK DATA GỐC
// Dữ liệu này dùng chung cho mọi màn hình.
// Khi chạy lần đầu, dữ liệu được copy vào LocalStorage.
// Muốn quay về dữ liệu ban đầu: xóa khóa "sogiasu_db" trong LocalStorage
// (DevTools > Application > Local Storage) rồi tải lại trang.
//
// Các giai đoạn sau sẽ bổ sung thêm: buổi học, điểm danh, bài tập,
// học phí, nhận xét... (thêm bảng mới, không sửa cấu trúc bảng cũ).
// =====================================================================

// Tăng số này khi đổi cấu trúc dữ liệu để LocalStorage tự nạp lại dữ liệu mới
export const DATA_VERSION = 3

// ---------------------------------------------------------------------
// 1. TÀI KHOẢN
// - Mật khẩu để dạng chữ thường vì đây là prototype Front-end.
//   (Yêu cầu bcrypt thuộc về Backend, không làm ở đây.)
// - phone / email có thể null (học sinh nhỏ không có SĐT).
// - isAdmin: tài khoản Admin do hệ thống tạo, không đăng ký được.
// - status: 'active' | 'locked'
// ---------------------------------------------------------------------
const users = [
  { id: 'u1', fullName: 'Quản trị viên', username: 'admin', phone: null, email: 'admin@sogiasu.vn', password: 'admin123', isAdmin: true, status: 'active', createdAt: '2026-01-01' },

  // Chỉ là Gia sư
  { id: 'u2', fullName: 'Nguyễn Thị Lan', username: 'lan.nguyen', phone: '0905123456', email: 'lan.nguyen@gmail.com', password: 'matkhau123', isAdmin: false, status: 'active', createdAt: '2026-05-10' },

  // Gia sư + Phụ huynh (con là Trần Gia Bảo)
  { id: 'u3', fullName: 'Trần Văn Minh', username: 'minh.tran', phone: '0935222333', email: null, password: 'matkhau123', isAdmin: false, status: 'active', createdAt: '2026-06-02' },

  // Gia sư + Học sinh (học IELTS của thầy Minh) + Phụ huynh (con là Lê Ngọc Na)
  { id: 'u4', fullName: 'Lê Hoàng Nam', username: 'nam.le', phone: '0914555666', email: 'hoangnam@gmail.com', password: 'matkhau123', isAdmin: false, status: 'active', createdAt: '2026-06-15' },

  // Học sinh nhỏ, không có SĐT
  { id: 'u5', fullName: 'Trần Gia Bảo', username: 'giabao2011', phone: null, email: null, password: 'matkhau123', isAdmin: false, status: 'active', createdAt: '2026-08-28' },

  // Phụ huynh có 2 con (Khang học cô Lan, Vy học thầy Minh)
  { id: 'u6', fullName: 'Phạm Thu Hà', username: 'thuha.pham', phone: '0987111222', email: null, password: 'matkhau123', isAdmin: false, status: 'active', createdAt: '2026-08-20' },

  // Học sinh nhỏ, không có SĐT
  { id: 'u7', fullName: 'Lê Ngọc Na', username: 'ngocna2013', phone: null, email: null, password: 'matkhau123', isAdmin: false, status: 'active', createdAt: '2026-07-25' },

  // Học sinh có SĐT
  { id: 'u8', fullName: 'Phạm Minh Khang', username: 'minhkhang', phone: '0978333444', email: null, password: 'matkhau123', isAdmin: false, status: 'active', createdAt: '2026-08-21' },

  // Học sinh không có SĐT
  { id: 'u9', fullName: 'Phạm Thu Vy', username: 'thuvy', phone: null, email: null, password: 'matkhau123', isAdmin: false, status: 'active', createdAt: '2026-09-05' },

  // Tài khoản mới, chưa có quan hệ nào. Hồ sơ p7 (lớp IELTS) có link hồ sơ chờ Quân xác nhận
  { id: 'u10', fullName: 'Đỗ Anh Quân', username: 'anhquan', phone: '0903777888', email: null, password: 'matkhau123', isAdmin: false, status: 'active', createdAt: '2026-09-23' },

  // Tài khoản bị Admin khóa
  { id: 'u11', fullName: 'Võ Thanh Tùng', username: 'tung.vo', phone: '0911000111', email: null, password: 'matkhau123', isAdmin: false, status: 'locked', createdAt: '2026-04-11' },
]

// ---------------------------------------------------------------------
// 2. LỚP HỌC
// - feeType: 'per_session' (theo buổi) | 'monthly' (theo tháng) | 'course' (theo khóa)
// - feeRules: chỉ dùng khi feeType = 'per_session'
//     mode: 'none' (không tính) | 'always' (luôn tính) | 'over' (tính khi vượt `limit` buổi/tháng)
// - schedule: lịch cố định. day theo JavaScript: 0 = Chủ nhật, 1 = Thứ 2, ..., 6 = Thứ 7
// - expectedEndDate: ngày kết thúc dự kiến (không bắt buộc)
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
    startDate: '2026-09-01', expectedEndDate: null, endDate: null, status: 'active', note: 'Học tại nhà cô Lan',
  },
  {
    id: 'c2', tutorId: 'u2', name: 'Toán 6 - Kèm 1-1', subject: 'Toán',
    feeType: 'monthly', feeAmount: 1200000, feeRules: null,
    schedule: [{ day: 6, start: '09:00', end: '10:30' }],
    startDate: '2026-08-01', expectedEndDate: null, endDate: null, status: 'active', note: null,
  },
  {
    id: 'c3', tutorId: 'u3', name: 'IELTS 6.5 - Nhóm tối', subject: 'Tiếng Anh',
    feeType: 'course', feeAmount: 6000000, feeRules: null,
    schedule: [{ day: 1, start: '19:30', end: '21:00' }, { day: 3, start: '19:30', end: '21:00' }],
    startDate: '2026-09-07', expectedEndDate: null, endDate: null, status: 'active', note: 'Khóa 24 buổi',
  },
  {
    id: 'c4', tutorId: 'u4', name: 'Hóa 10 - Nền tảng', subject: 'Hóa học',
    feeType: 'per_session', feeAmount: 120000,
    feeRules: { excused: { mode: 'none', limit: 0 }, unexcused: { mode: 'over', limit: 1 } },
    schedule: [{ day: 0, start: '14:00', end: '15:30' }],
    startDate: '2026-09-06', expectedEndDate: null, endDate: null, status: 'active', note: null,
  },
  {
    id: 'c5', tutorId: 'u2', name: 'Toán 8 - Hè 2026', subject: 'Toán',
    feeType: 'per_session', feeAmount: 130000,
    feeRules: { excused: { mode: 'none', limit: 0 }, unexcused: { mode: 'always', limit: 0 } },
    schedule: [{ day: 1, start: '08:00', end: '09:30' }, { day: 5, start: '08:00', end: '09:30' }],
    startDate: '2026-06-01', expectedEndDate: '2026-08-15', endDate: '2026-08-15', status: 'ended', note: 'Lớp hè đã kết thúc',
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
// - active: false = link cũ đã bị thay bằng "Tạo link mới", không dùng được nữa
// - Link dùng nhiều lần, không hết hạn.
// ---------------------------------------------------------------------
const inviteLinks = [
  // Link lớp
  { id: 'k1', code: 'k7m2q9ta', type: 'class', tutorId: 'u2', classId: 'c1', studentId: null, active: true, createdAt: '2026-09-01' },
  { id: 'k2', code: 'p3x8v1nd', type: 'class', tutorId: 'u2', classId: 'c2', studentId: null, active: true, createdAt: '2026-08-01' },
  { id: 'k3', code: 'r5t2w8ye', type: 'class', tutorId: 'u3', classId: 'c3', studentId: null, active: true, createdAt: '2026-09-07' },
  { id: 'k4', code: 'h4j9b6uc', type: 'class', tutorId: 'u4', classId: 'c4', studentId: null, active: true, createdAt: '2026-09-06' },
  { id: 'k5', code: 'z2n7c5mf', type: 'class', tutorId: 'u2', classId: 'c5', studentId: null, active: true, createdAt: '2026-06-01' }, // lớp đã kết thúc -> không dùng được
  { id: 'k6', code: 'oldc1abc', type: 'class', tutorId: 'u2', classId: 'c1', studentId: null, active: false, createdAt: '2026-08-25' }, // link cũ đã thay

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

export const initialData = {
  version: DATA_VERSION,
  users,
  classes,
  studentProfiles,
  classMembers,
  parentLinks,
  inviteLinks,
  zaloMessages,
}
