// =====================================================================
// HÀM DÙNG CHO TRANG QUẢN TRỊ (Admin – 19/11/2026)
// Admin chỉ quản lý TÀI KHOẢN: xem, tìm, khóa / mở khóa.
// Không xem / sửa dữ liệu dạy học (lớp, học sinh, học phí...) – chỉ hiện con số tổng.
// =====================================================================
import { normalizeText } from './format'

// Mọi tài khoản người dùng (bỏ Admin), mới tạo xếp trước
export function listNormalUsers(db) {
  return db.users
    .filter((u) => !u.isAdmin)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

// Tìm theo họ tên, tên đăng nhập, email (không phân biệt hoa thường, bỏ dấu)
export function matchUserKeyword(user, keyword) {
  if (!keyword) return true
  return [user.fullName, user.username, user.email].some((f) => normalizeText(f || '').includes(keyword))
}

// Con số tổng của 1 tài khoản: đang dạy bao nhiêu lớp, đã tạo bao nhiêu hồ sơ học sinh,
// đang học bao nhiêu lớp, đã liên kết bao nhiêu con
export function userSummary(db, userId) {
  const teaching = db.classes.filter((c) => c.tutorId === userId && c.status === 'active').length
  const profiles = db.studentProfiles.filter((p) => p.tutorId === userId).length
  const myProfileIds = db.studentProfiles.filter((p) => p.userId === userId).map((p) => p.id)
  const learning = db.classMembers.filter((m) => myProfileIds.includes(m.studentId) && m.status === 'active').length
  const children = db.parentLinks.filter((l) => l.parentUserId === userId).length
  return { teaching, profiles, learning, children }
}

// Đổi trạng thái khóa của 1 tài khoản (không xóa dữ liệu của tài khoản đó)
export function setUserLocked(db, userId, locked) {
  return {
    ...db,
    users: db.users.map((u) => (u.id === userId ? { ...u, status: locked ? 'locked' : 'active' } : u)),
  }
}
