// =====================================================================
// CÁC QUY TẮC KIỂM TRA DỮ LIỆU DÙNG CHUNG
// Mỗi hàm trả về: chuỗi rỗng '' nếu hợp lệ, hoặc câu báo lỗi nếu sai.
// Dùng cho: Đăng ký, Quên mật khẩu, Thông tin cá nhân, Đổi mật khẩu, Lớp học, Hồ sơ học sinh.
// =====================================================================

// Tên đăng nhập: 4-30 ký tự, chỉ gồm chữ thường không dấu, số, dấu chấm, gạch dưới
export const USERNAME_REGEX = /^[a-z0-9._]{4,30}$/

// Số điện thoại: đúng 10 chữ số, bắt đầu bằng số 0
export const PHONE_REGEX = /^0\d{9}$/

export const FULL_NAME_MAX = 50
// Giới hạn độ dài các ô chữ khác (GĐ6 – rà soát): tránh dán đoạn quá dài vào ô ngắn
export const SUBJECT_MAX = 50 // môn học
export const SHORT_TEXT_MAX = 100 // trường học
export const GRADE_MAX = 30 // lớp / khối
export const LINK_MAX = 300 // link học online
export const NOTE_MAX = 500 // ghi chú lớp, ghi chú hồ sơ
export const MONEY_INPUT_MAX = 15 // ô nhập tiền (tối đa 12 chữ số + dấu chấm)
export const PASSWORD_MIN = 8

// ----- Họ tên -----
export function validateFullName(value) {
  const name = value.trim()
  if (!name) return 'Vui lòng nhập họ tên.'
  if (name.length > FULL_NAME_MAX) return `Họ tên tối đa ${FULL_NAME_MAX} ký tự.`
  return ''
}

// ----- Tên đăng nhập (users: danh sách tài khoản để kiểm tra trùng) -----
export function validateUsername(value, users) {
  const username = value.trim()
  if (!username) return 'Vui lòng nhập tên đăng nhập.'
  if (!USERNAME_REGEX.test(username)) {
    return 'Tên đăng nhập 4-30 ký tự, chỉ gồm chữ thường không dấu, số, dấu chấm (.) và gạch dưới (_).'
  }
  if (users.some((u) => u.username === username)) return 'Tên đăng nhập đã được sử dụng.'
  return ''
}

// ----- Mật khẩu: >= 8 ký tự, có cả chữ và số -----
export function validatePassword(value) {
  if (!value) return 'Vui lòng nhập mật khẩu.'
  if (value.length < PASSWORD_MIN || !/[a-zA-Z]/.test(value) || !/\d/.test(value)) {
    return `Mật khẩu phải có ít nhất ${PASSWORD_MIN} ký tự, gồm cả chữ và số.`
  }
  return ''
}

// ----- Nhập lại mật khẩu -----
export function validateConfirmPassword(password, confirm) {
  if (!confirm) return 'Vui lòng nhập lại mật khẩu.'
  if (password !== confirm) return 'Mật khẩu nhập lại không khớp.'
  return ''
}

// ----- Số điện thoại (không bắt buộc) -----
// excludeUserId: bỏ qua chính tài khoản đang sửa khi kiểm tra trùng
export function validatePhone(value, users, excludeUserId = null) {
  const phone = value.trim()
  if (!phone) return '' // Bỏ trống thì hợp lệ
  if (!PHONE_REGEX.test(phone)) return 'Số điện thoại phải gồm 10 chữ số và bắt đầu bằng số 0.'
  if (users.some((u) => u.id !== excludeUserId && u.phone === phone)) {
    return 'Số điện thoại đã được sử dụng bởi tài khoản khác.'
  }
  return ''
}

// Kiểm tra xem object lỗi còn lỗi nào không
export function hasErrors(errors) {
  return Object.values(errors).some((message) => message)
}

// ----- SĐT không bắt buộc, KHÔNG kiểm tra trùng (dùng cho hồ sơ học sinh) -----
export function validatePhoneFormat(value) {
  const phone = value.trim()
  if (!phone) return ''
  if (!PHONE_REGEX.test(phone)) return 'Số điện thoại phải gồm 10 chữ số và bắt đầu bằng số 0.'
  return ''
}

// ----- Năm sinh (không bắt buộc): số nguyên từ 1950 đến năm hiện tại -----
export const BIRTH_YEAR_MIN = 1950
export function validateBirthYear(value) {
  const text = String(value).trim()
  if (!text) return ''
  const year = Number(text)
  const currentYear = new Date().getFullYear()
  if (!/^\d{4}$/.test(text) || year < BIRTH_YEAR_MIN || year > currentYear) {
    return `Năm sinh phải từ ${BIRTH_YEAR_MIN} đến ${currentYear}.`
  }
  return ''
}

// ----- Link học online (không bắt buộc): phải là địa chỉ web bắt đầu bằng http:// hoặc https:// -----
export const URL_REGEX = /^https?:\/\/\S+$/
export function validateOnlineLink(value) {
  const link = value.trim()
  if (!link) return ''
  if (!URL_REGEX.test(link)) return 'Link học online phải bắt đầu bằng http:// hoặc https:// và không có khoảng trắng.'
  return ''
}
