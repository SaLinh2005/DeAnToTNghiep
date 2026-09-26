// =====================================================================
// CÁC HÀM HỖ TRỢ ĐĂNG NHẬP / ĐĂNG KÝ / QUÊN MẬT KHẨU (mô phỏng, không có Backend)
// =====================================================================
import { todayISO } from './format'

// Mã OTP mô phỏng. KHÔNG hiển thị mã này trên giao diện.
// Người thử hệ thống xem mã trong README (mục "Cách thử").
export const DEMO_OTP = '123456'

// Thông báo khi tài khoản bị khóa (dùng ở Đăng nhập và Quên mật khẩu)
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

// Tìm số điện thoại để gửi mã khôi phục mật khẩu:
//   1. SĐT của chính tài khoản
//   2. Nếu không có -> SĐT của phụ huynh đã liên kết (qua hồ sơ học sinh)
//   3. Không có cả hai -> trả về null
// Kết quả: { phone, parentName } (parentName = null nếu là SĐT của chính tài khoản)
export function findRecoveryPhone(db, user) {
  if (user.phone) return { phone: user.phone, parentName: null }

  // Các hồ sơ học sinh gắn với tài khoản này
  const myProfileIds = db.studentProfiles.filter((p) => p.userId === user.id).map((p) => p.id)

  // Các phụ huynh đã xác nhận liên kết với những hồ sơ đó
  const parentIds = db.parentLinks
    .filter((l) => myProfileIds.includes(l.studentId))
    .map((l) => l.parentUserId)

  // Lấy phụ huynh đầu tiên có SĐT
  const parent = db.users.find((u) => parentIds.includes(u.id) && u.phone)
  if (parent) return { phone: parent.phone, parentName: parent.fullName }

  return null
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
    email: form.email.trim() || null,
    password: form.password,
    isAdmin: false,
    status: 'active',
    createdAt: todayISO(), // dạng YYYY-MM-DD
  }
}
