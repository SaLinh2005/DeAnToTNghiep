// Đọc / ghi dữ liệu vào LocalStorage của trình duyệt
import { initialData, DATA_VERSION, withDeadlineDemo } from '../data/mockData'
import { todayISO } from './format'
import { withFeeDemo, topUpDemo } from '../data/demoFee'
import { withTutorDemo } from '../data/demoTutor'
import { withNamDemo } from '../data/demoNam'
import { withAssignmentBank } from '../data/demoBaiTap'
import { withPeriodComments } from './comments'
import { withFeePolicies } from './feePolicies'

export const DB_KEY = 'sogiasu_db'

// Tạo bản sao mới của dữ liệu gốc (để không sửa trực tiếp vào mockData)
// + bài tập demo hạn nộp sau 2 giờ (để thấy nhắc hạn nộp tự động)
// + điểm danh / chốt học phí demo theo ngày hôm nay (data/demoFee.js)
// + bài tập, bài nộp, nhận xét của tài khoản demo 3 vai trò thutrang (data/demoTutor.js)
// + 3 lớp thêm của thầy Nam – nam.le (data/demoNam.js: thêm lớp trước)
// + kho bài tập, bài đã giao gắn buổi học (data/demoBaiTap.js: chạy cuối cùng – 24/10/2026)
export function getInitialData() {
  const base = withNamDemo(JSON.parse(JSON.stringify(initialData)))
  // demoDate: ngày sinh dữ liệu mẫu – các ngày sau topUpDemo tự bổ sung điểm danh / nhận xét cho buổi mới (14/11/2026)
  // 20/11/2026: Tổng kết tháng mẫu (monthComments) chuyển thành Nhận xét giai đoạn trọn tháng (periodComments)
  // 21/11/2026: mỗi lớp có ít nhất 1 chính sách học phí (bảng feePolicies – utils/feePolicies.js)
  return { ...withFeePolicies(withPeriodComments(withAssignmentBank(withDeadlineDemo(withTutorDemo(withFeeDemo(base)))))), demoDate: todayISO() }
}

export function loadDb() {
  try {
    const saved = localStorage.getItem(DB_KEY)
    if (!saved) return getInitialData()
    const parsed = JSON.parse(saved)
    // Nếu cấu trúc dữ liệu đã đổi phiên bản -> nạp lại dữ liệu gốc
    if (parsed.version !== DATA_VERSION) return getInitialData()
    // Sang ngày mới: tự bổ sung điểm danh / nhận xét mẫu cho các buổi đã qua của lớp mẫu (data/demoFee.js topUpDemo)
    // Dữ liệu đã lưu trước khi có bảng feePolicies -> tạo chính sách từ học phí đang có của lớp
    return withFeePolicies(topUpDemo(parsed))
  } catch (error) {
    return getInitialData()
  }
}

// Lưu dữ liệu. Lỗi (vd bộ nhớ trình duyệt đầy vì tệp đính kèm lớn) -> chỉ ghi ra console
// (21/10/2026: bỏ toast lưu thất bại).

export function saveDb(db) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db))
    return true
  } catch (error) {
    console.error('Không lưu được dữ liệu vào LocalStorage', error)
    return false
  }
}
