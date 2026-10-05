// Đọc / ghi dữ liệu vào LocalStorage của trình duyệt
import { initialData, DATA_VERSION, withDeadlineDemo } from '../data/mockData'
import { withFeeDemo } from '../data/demoFee'
import { withTutorDemo } from '../data/demoTutor'

export const DB_KEY = 'sogiasu_db'

// Tạo bản sao mới của dữ liệu gốc (để không sửa trực tiếp vào mockData)
// + bài tập demo hạn nộp sau 2 giờ (để thấy nhắc hạn nộp tự động)
// + điểm danh / chốt học phí demo theo ngày hôm nay (data/demoFee.js)
// + bài tập, bài nộp, nhận xét của tài khoản demo 3 vai trò thutrang (data/demoTutor.js)
export function getInitialData() {
  return withDeadlineDemo(withTutorDemo(withFeeDemo(JSON.parse(JSON.stringify(initialData)))))
}

export function loadDb() {
  try {
    const saved = localStorage.getItem(DB_KEY)
    if (!saved) return getInitialData()
    const parsed = JSON.parse(saved)
    // Nếu cấu trúc dữ liệu đã đổi phiên bản -> nạp lại dữ liệu gốc
    if (parsed.version !== DATA_VERSION) return getInitialData()
    return parsed
  } catch (error) {
    return getInitialData()
  }
}

// Lưu dữ liệu. Lỗi (vd bộ nhớ trình duyệt đầy vì tệp đính kèm lớn) -> phát sự kiện SAVE_ERROR_EVENT
// để ToastContext hiện thông báo cho người dùng (GĐ6).
export const SAVE_ERROR_EVENT = 'sogiasu-save-error'

export function saveDb(db) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db))
    return true
  } catch (error) {
    console.error('Không lưu được dữ liệu vào LocalStorage', error)
    window.dispatchEvent(new Event(SAVE_ERROR_EVENT))
    return false
  }
}
