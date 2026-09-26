// Đọc / ghi dữ liệu vào LocalStorage của trình duyệt
import { initialData, DATA_VERSION } from '../data/mockData'

export const DB_KEY = 'sogiasu_db'

// Tạo bản sao mới của dữ liệu gốc (để không sửa trực tiếp vào mockData)
export function getInitialData() {
  return JSON.parse(JSON.stringify(initialData))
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

export function saveDb(db) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db))
  } catch (error) {
    console.error('Không lưu được dữ liệu vào LocalStorage', error)
  }
}
