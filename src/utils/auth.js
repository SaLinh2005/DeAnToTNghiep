// =====================================================================
// CÁC HÀM HỖ TRỢ ĐĂNG NHẬP / ĐĂNG KÝ (mô phỏng, không có Backend)
// =====================================================================
import { todayISO } from './format'

// Giả lập thời gian chờ như khi gọi máy chủ (để hiện trạng thái loading)
export function wait(ms = 500) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// Tìm tài khoản theo tên đăng nhập HOẶC email (email không phân biệt hoa thường; 17/11/2026: bỏ đăng nhập bằng SĐT)
export function findUserByLogin(users, identifier) {
  const value = identifier.trim()
  if (!value) return null
  const lower = value.toLowerCase()
  return (
    users.find((u) => u.username === lower) ||
    users.find((u) => u.email && u.email.toLowerCase() === lower) ||
    null
  )
}

// Câu báo khi tài khoản bị Admin khóa (19/11/2026)
export const LOCKED_MESSAGE = 'Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên.'

// Tài khoản bị khóa? (không có trường status = đang hoạt động)
export function isLocked(user) {
  return !!user && user.status === 'locked'
}

// Kiểm tra đăng nhập. Trả về { user } nếu đúng, hoặc { error } nếu sai.
// Đúng mật khẩu nhưng tài khoản bị khóa -> báo LOCKED_MESSAGE, không cho đăng nhập.
export function checkLogin(users, identifier, password) {
  const user = findUserByLogin(users, identifier)
  if (!user || user.password !== password) {
    return { error: 'Tên đăng nhập/email hoặc mật khẩu không đúng.' }
  }
  if (isLocked(user)) return { error: LOCKED_MESSAGE }
  return { user }
}

// Tạo tài khoản mới từ dữ liệu form Đăng ký
export function createUser(form) {
  return {
    id: `u${Date.now()}`,
    fullName: form.fullName.trim(),
    username: form.username.trim(),
    email: form.email.trim().toLowerCase() || null, // không bắt buộc (29/10/2026)
    password: form.password,
    createdAt: todayISO(), // dạng YYYY-MM-DD
  }
}
