// =====================================================================
// CÁC HÀM HỖ TRỢ LỚP HỌC (UC4)
// =====================================================================
import { dayLabel } from './format'

export const CLASS_NAME_MAX = 100

// Các lựa chọn tính phí khi vắng (chỉ dùng cho hình thức "Theo buổi")
export const ABSENCE_MODES = [
  { value: 'none', label: 'Không tính' },
  { value: 'always', label: 'Luôn tính' },
  { value: 'over', label: 'Chỉ tính khi vượt N buổi trong tháng' },
]

// Quy tắc mặc định: Vắng có phép = Không tính, Vắng không phép = Luôn tính
export const DEFAULT_FEE_RULES = {
  excused: { mode: 'none', limit: 0 },
  unexcused: { mode: 'always', limit: 0 },
}

// Mô tả quy tắc tính phí 1 loại vắng: { mode: 'over', limit: 2 } -> 'Chỉ tính khi vượt 2 buổi/tháng'
export function describeAbsenceRule(rule) {
  if (!rule || rule.mode === 'none') return 'Không tính'
  if (rule.mode === 'always') return 'Luôn tính'
  return `Chỉ tính khi vượt ${rule.limit} buổi/tháng`
}

// 2 khoảng giờ có giao nhau không ('18:00'-'19:30' và '19:00'-'20:00' -> có)
// Giờ kết thúc của buổi này = giờ bắt đầu buổi kia thì KHÔNG tính là trùng.
function isTimeOverlap(a, b) {
  return a.start < b.end && b.start < a.end
}

// Kiểm tra từng dòng lịch trong form. Trả về mảng lỗi, mỗi dòng 1 chuỗi ('' = hợp lệ).
export function validateScheduleRows(rows) {
  return rows.map((row, index) => {
    if (!row.start || !row.end) return 'Vui lòng chọn giờ bắt đầu và giờ kết thúc.'
    if (row.end <= row.start) return 'Giờ kết thúc phải sau giờ bắt đầu.'
    // So với các dòng phía trên trong cùng lớp
    for (let i = 0; i < index; i++) {
      const other = rows[i]
      if (Number(other.day) === Number(row.day) && other.start && other.end && isTimeOverlap(row, other)) {
        return `Trùng giờ với dòng ${i + 1}.`
      }
    }
    return ''
  })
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
        return `Trùng lịch với lớp ${other.name} (${dayLabel(clash.day)}, ${clash.start}-${clash.end}).`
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

// Lời mời vào lớp đang chờ của 1 hồ sơ
//   classId = null -> tìm ở mọi lớp
export function findPendingJoinInvitation(db, studentId, classId = null) {
  return db.invitations.find(
    (i) =>
      i.type === 'join_class' &&
      i.status === 'pending' &&
      i.studentId === studentId &&
      (classId === null || i.classId === classId)
  )
}

// Trạng thái tài khoản của 1 học sinh trong lớp (hiện Badge):
//   'confirmed' = Đã xác nhận (tài khoản HS đã xác nhận tham gia lớp)
//   'waiting'   = Chờ xác nhận (hồ sơ đã liên kết tài khoản, chưa xác nhận lớp này)
//   'unlinked'  = Chưa liên kết tài khoản
export function getMemberAccountStatus(member, profile) {
  if (member.confirmed) return 'confirmed'
  if (profile.userId) return 'waiting'
  return 'unlinked'
}

export const MEMBER_STATUS_BADGE = {
  confirmed: { color: 'green', label: 'Đã xác nhận' },
  waiting: { color: 'yellow', label: 'Chờ xác nhận' },
  unlinked: { color: 'gray', label: 'Chưa liên kết tài khoản' },
}
