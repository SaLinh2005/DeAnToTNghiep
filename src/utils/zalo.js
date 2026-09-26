// =====================================================================
// GỬI THÔNG BÁO QUA ZALO (UC16 – mô phỏng, một chiều, không chat)
// =====================================================================
import { findRecoveryPhone } from './auth'

// Tìm SĐT nhận tin Zalo của 1 tài khoản:
//   SĐT của chính tài khoản; nếu không có (vd học sinh nhỏ) -> SĐT phụ huynh đã liên kết.
// Trả về { phone, parentName } hoặc null nếu không có SĐT nào.
// (Dùng chung quy tắc với Quên mật khẩu.)
export function getZaloPhone(db, user) {
  if (!user) return null
  return findRecoveryPhone(db, user)
}

// Tạo bản ghi tin nhắn Zalo đã gửi (lưu vào bảng zaloMessages)
export function createZaloMessage({ tutorId, toUserId, toPhone, type, content }) {
  return {
    id: `z${Date.now()}`,
    tutorId,
    toUserId,
    toPhone,
    type,
    content,
    sentAt: new Date().toISOString(),
  }
}
