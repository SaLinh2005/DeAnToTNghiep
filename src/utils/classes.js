// =====================================================================
// CÁC HÀM HỖ TRỢ LỚP HỌC (UC4)
// =====================================================================
import { dayLabel, todayISO } from './format'

export const CLASS_NAME_MAX = 100

// Các lựa chọn tính phí khi vắng (chỉ dùng cho hình thức "Theo buổi")
export const ABSENCE_MODES = [
  { value: 'none', label: 'Không tính' },
  { value: 'always', label: 'Luôn tính' },
  { value: 'over', label: 'Chỉ tính khi vượt N buổi trong kỳ' },
]

// Quy tắc mặc định khi VẮNG (29/10/2026: chỉ còn 1 loại vắng – bỏ có phép / không phép): Không tính
export const DEFAULT_FEE_RULES = {
  absent: { mode: 'none', limit: 0 },
}

// Mô tả quy tắc tính phí khi vắng: { mode: 'over', limit: 1 } -> 'Tính phí từ buổi vắng thứ 2'
// (31/10/2026: trước là 'Chỉ tính khi vượt 1 buổi/kỳ' – N buổi vắng đầu trong kỳ không tính, từ buổi thứ N+1 mới tính)
export function describeAbsenceRule(rule) {
  if (!rule || rule.mode === 'none') return 'Không tính'
  if (rule.mode === 'always') return 'Luôn tính'
  return `Tính phí từ buổi vắng thứ ${Number(rule.limit) + 1}`
}

// 2 khoảng giờ có giao nhau không ('18:00'-'19:30' và '19:00'-'20:00' -> có)
// Giờ kết thúc của buổi này = giờ bắt đầu buổi kia thì KHÔNG tính là trùng.
function isTimeOverlap(a, b) {
  return a.start < b.end && b.start < a.end
}

// Dòng lịch còn trống hoàn toàn (chưa chọn giờ nào) -> bỏ qua khi lưu
export function isBlankScheduleRow(row) {
  return !row.start && !row.end
}

// Kiểm tra các dòng lịch trong form (lịch cố định KHÔNG bắt buộc, dòng trống tự bỏ qua).
// Trả về { rowErrors: [lỗi từng dòng, '' = hợp lệ], overlapError: lỗi trùng giờ giữa các dòng hoặc '' }
export function validateScheduleRows(rows) {
  const rowErrors = rows.map((row) => {
    if (isBlankScheduleRow(row)) return ''
    // Thiếu 1 trong 2 giờ, hoặc giờ kết thúc không sau giờ bắt đầu
    if (!row.start || !row.end || row.end <= row.start) return 'Giờ kết thúc phải sau giờ bắt đầu'
    return ''
  })
  // Trùng giờ giữa các dòng hợp lệ trong cùng lớp
  let overlapError = ''
  rows.forEach((row, index) => {
    if (rowErrors[index] || isBlankScheduleRow(row)) return
    for (let i = 0; i < index; i++) {
      const other = rows[i]
      if (!rowErrors[i] && !isBlankScheduleRow(other) && Number(other.day) === Number(row.day) && isTimeOverlap(row, other)) {
        overlapError = 'Lịch bị trùng giờ.'
      }
    }
  })
  return { rowErrors, overlapError }
}

// Kiểm tra trùng lịch với các lớp ĐANG HOẠT ĐỘNG khác của cùng gia sư.
// excludeClassId: bỏ qua chính lớp đang sửa / đang mở lại.
// Trả về câu báo lỗi, hoặc '' nếu không trùng.
export function findScheduleConflict(db, tutorId, schedule, excludeClassId = null) {
  const otherClasses = db.classes.filter(
    (c) => c.tutorId === tutorId && c.status === 'active' && c.id !== excludeClassId
  )
  for (const slot of schedule) {
    for (const other of otherClasses) {
      const clash = other.schedule.find(
        (o) => Number(o.day) === Number(slot.day) && isTimeOverlap(slot, o)
      )
      if (clash) {
        return `Trùng lịch với lớp ${other.name} (${dayLabel(clash.day)}, ${clash.start}-${clash.end})`
      }
    }
  }
  return ''
}

// Các lớp mà người dùng đang dạy (tạo)
export function getTutorClasses(db, tutorId) {
  return db.classes.filter((c) => c.tutorId === tutorId)
}

// Số học sinh đang trong lớp (chưa bị gỡ)
export function countActiveMembers(db, classId) {
  return db.classMembers.filter((m) => m.classId === classId && m.status === 'active').length
}

// Thêm các hồ sơ học sinh vào lớp (UC4 – 4.5), dùng chung cho hộp thoại "Thêm học sinh" và form Tạo lớp.
// Học sinh vào lớp NGAY (đang học). Trả về db mới.
export function addMembersToClass(db, classId, profileIds) {
  const today = todayISO()
  const stamp = Date.now()
  const newMembers = profileIds.map((studentId, index) => ({
    id: `m${stamp}_${index}`,
    classId,
    studentId,
    status: 'active',
    customFee: null,
    joinedAt: today,
    removedAt: null,
  }))
  return { ...db, classMembers: [...db.classMembers, ...newMembers] }
}
