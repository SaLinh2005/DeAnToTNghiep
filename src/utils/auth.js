// =====================================================================
// CÁC HÀM HỖ TRỢ ĐĂNG NHẬP / ĐĂNG KÝ (mô phỏng, không có Backend)
// =====================================================================
import { todayISO } from './format'

// Thông báo khi tài khoản bị khóa (dùng ở Đăng nhập)
export const LOCKED_MESSAGE = 'Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên qua email admin@sogiasu.vn.'

// Giả lập thời gian chờ như khi gọi máy chủ (để hiện trạng thái loading)
export function wait(ms = 500) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// Tìm tài khoản theo tên đăng nhập HOẶC số điện thoại
export function findUserByLogin(users, identifier) {
  const value = identifier.trim()
  if (!value) return null
  return (
    users.find((u) => u.username === value.toLowerCase()) ||
    users.find((u) => u.phone && u.phone === value) ||
    null
  )
}

// Kiểm tra đăng nhập. Trả về { user } nếu đúng, hoặc { error } nếu sai.
export function checkLogin(users, identifier, password) {
  const user = findUserByLogin(users, identifier)
  if (!user || user.password !== password) {
    return { error: 'Tên đăng nhập/SĐT hoặc mật khẩu không đúng.' }
  }
  if (user.status === 'locked') {
    return { error: LOCKED_MESSAGE }
  }
  return { user }
}

// Che bớt số điện thoại: 0935222333 -> 0935***333
export function maskPhone(phone) {
  return `${phone.slice(0, 4)}***${phone.slice(-3)}`
}

// Tạo tài khoản mới từ dữ liệu form Đăng ký
export function createUser(form) {
  return {
    id: `u${Date.now()}`,
    fullName: form.fullName.trim(),
    username: form.username.trim(),
    phone: form.phone.trim() || null,
    password: form.password,
    isAdmin: false,
    status: 'active',
    createdAt: todayISO(), // dạng YYYY-MM-DD
  }
}
