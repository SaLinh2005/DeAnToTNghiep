// =====================================================================
// DỮ LIỆU DEMO THÊM CHO TÀI KHOẢN THẦY NAM (u4 – đăng nhập: nam.le / matkhau123) – 15/10/2026
// Thầy Nam đang dạy lớp Hóa 10 (c4). Thêm 3 lớp để demo đủ 3 hình thức học phí:
//   - c11 Hóa 11 - Nâng cao: THEO THÁNG, 4 học sinh; em Bùi Gia Huy (p27) RỜI LỚP GIỮA THÁNG NÀY
//     -> trang Học phí vẫn tính đủ tháng nhưng hiện số buổi em đã học để thầy tự quyết định điều chỉnh.
//   - c12 Hóa 12 - Luyện thi THPT: THEO BUỔI, 5 học sinh (1 em vào lớp sau).
//   - c13 Hóa 9 - Kèm 1-1: THEO KHÓA, 1 học sinh.
// Chạy TRƯỚC withFeeDemo (để có điểm danh, chốt học phí, thanh toán theo ngày hôm nay) và withTutorDemo
// (bài tập, bài nộp, nhận xét – xem BANK trong demoTutor.js).
// =====================================================================
import { todayISO } from '../utils/format'
import { addDays } from '../utils/dates'

const NAM = 'u4'

const NAM_CLASSES = [
  {
    id: 'c11', tutorId: NAM, name: 'Hóa 11 - Nâng cao',
    feeType: 'monthly', feeAmount: 1000000, feeRules: null,
    schedule: [{ day: 2, start: '19:00', end: '20:30' }, { day: 4, start: '19:00', end: '20:30' }],
    startDate: '2026-07-07', expectedEndDate: null, endDate: null, status: 'active', onlineLink: null, note: 'Học tại nhà thầy Nam',
  },
  {
    id: 'c12', tutorId: NAM, name: 'Hóa 12 - Luyện thi THPT',
    feeType: 'per_session', feeAmount: 150000,
    feeRules: { absent: { mode: 'over', limit: 2 } },
    schedule: [{ day: 1, start: '18:00', end: '19:30' }, { day: 5, start: '18:00', end: '19:30' }],
    startDate: '2026-08-03', expectedEndDate: '2027-06-15', endDate: null, status: 'active', onlineLink: 'https://meet.google.com/hoa12-luyen-thi', note: null,
  },
  {
    id: 'c13', tutorId: NAM, name: 'Hóa 9 - Kèm 1-1',
    feeType: 'course', feeAmount: 4500000, feeRules: null,
    schedule: [{ day: 6, start: '08:00', end: '09:30' }],
    startDate: '2026-09-05', expectedEndDate: '2027-01-30', endDate: null, status: 'active', onlineLink: null, note: 'Khóa 20 buổi',
  },
]

// parents: 1 phụ huynh (tên + SĐT) nếu có – 20/11/2026 hồ sơ lưu danh sách phụ huynh
function profile(id, fullName, birthYear, school, grade, phone, parentName, parentPhone, note = null) {
  const parents = parentName || parentPhone ? [{ id: `ph_${id}`, name: parentName, phone: parentPhone }] : []
  return { id, tutorId: NAM, userId: null, fullName, birthYear, school, grade, phone, parents, note }
}

const NAM_PROFILES = [
  profile('p24', 'Nguyễn Thảo Vy', 2009, 'THPT Phan Châu Trinh', 'Lớp 11', '0912300401', 'Nguyễn Văn Lộc', '0905300401'),
  profile('p25', 'Trần Quốc Bảo', 2009, 'THPT Phan Châu Trinh', 'Lớp 11', null, 'Trần Thị Mai', '0905300402'),
  profile('p26', 'Lý Minh Tâm', 2009, 'THPT Trần Phú', 'Lớp 11', '0912300403', 'Lý Văn Hòa', '0905300403'),
  profile('p27', 'Bùi Gia Huy', 2009, 'THPT Trần Phú', 'Lớp 11', null, 'Bùi Thị Lan', '0905300404', 'Chuyển nhà nên nghỉ học giữa tháng'),
  profile('p28', 'Phan Ngọc Anh', 2008, 'THPT Hoàng Hoa Thám', 'Lớp 12', '0912300405', 'Phan Văn Dũng', '0905300405', 'Mục tiêu khối B'),
  profile('p29', 'Đỗ Hoàng Long', 2008, 'THPT Hoàng Hoa Thám', 'Lớp 12', '0912300406', 'Đỗ Thị Hạnh', '0905300406'),
  profile('p30', 'Võ Thị Hồng', 2008, 'THPT Nguyễn Hiền', 'Lớp 12', null, 'Võ Văn Tài', '0905300407'),
  profile('p31', 'Mai Đức Thắng', 2008, 'THPT Nguyễn Hiền', 'Lớp 12', '0912300408', null, null, 'Tự đóng học phí'),
  profile('p32', 'Huỳnh Kim Ngân', 2008, 'THPT Hoàng Hoa Thám', 'Lớp 12', null, 'Huỳnh Văn Phúc', '0905300409', 'Vào lớp sau, học phí ưu đãi'),
  profile('p33', 'Lâm Khánh Duy', 2011, 'THCS Lê Độ', 'Lớp 9', null, 'Lâm Thị Ngọc', '0905300410', 'Mất gốc Hóa, cần học chậm'),
]

function member(id, classId, studentId, joinedAt) {
  return { id, classId, studentId, status: 'active', customFee: null, joinedAt, removedAt: null }
}

const NAM_MEMBERS = [
  member('m25', 'c11', 'p24', '2026-07-07'),
  member('m26', 'c11', 'p25', '2026-07-07'),
  member('m27', 'c11', 'p26', '2026-08-04'),
  member('m28', 'c11', 'p27', '2026-07-07'), // rời lớp giữa tháng này (đặt removedAt theo ngày hôm nay)
  member('m29', 'c12', 'p28', '2026-08-03'),
  member('m30', 'c12', 'p29', '2026-08-03'),
  member('m31', 'c12', 'p30', '2026-08-03'),
  member('m32', 'c12', 'p31', '2026-08-03'),
  member('m33', 'c12', 'p32', '2026-09-14'),
  member('m34', 'c13', 'p33', '2026-09-05'),
]

// Link hồ sơ / link phụ huynh của từng hồ sơ (mỗi hồ sơ 1 link mỗi loại)
const NAM_LINKS = NAM_PROFILES.flatMap((p, i) => [
  { id: `k_nam_hs${i}`, code: `nhs${p.id}${i}x`, type: 'profile', tutorId: NAM, classId: null, studentId: p.id, active: true, createdAt: '2026-07-07' },
  { id: `k_nam_ph${i}`, code: `nph${p.id}${i}y`, type: 'parent', tutorId: NAM, classId: null, studentId: p.id, active: true, createdAt: '2026-07-07' },
])

// ----- Bước 1 (trước withFeeDemo): thêm lớp, hồ sơ, học sinh trong lớp, link -----
export function withNamDemo(data) {
  const today = todayISO()
  // Em Huy rời lớp Hóa 11 cách đây 6 ngày (giữa tháng) -> vẫn đi học các buổi trước ngày đó
  const removedAt = addDays(today, -6)
  const members = NAM_MEMBERS.map((m) => (m.studentId === 'p27' ? { ...m, status: 'removed', removedAt } : m))
  return {
    ...data,
    classes: [...data.classes, ...NAM_CLASSES],
    studentProfiles: [...data.studentProfiles, ...NAM_PROFILES],
    classMembers: [...data.classMembers, ...members],
    inviteLinks: [...data.inviteLinks, ...NAM_LINKS],
  }
}
