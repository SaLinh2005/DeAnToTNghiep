// =====================================================================
// NHẬN XÉT (GĐ5g – UC13 Đánh giá nhận xét học sinh)
// - Nhận xét theo buổi: bảng sessionComments (GĐ5c) – mỗi học sinh 1 nhận xét / buổi.
// - Nhận xét giai đoạn: bảng periodComments
//   { id, tutorId, classId, studentId, fromDate, toDate, content, strengths, improvements, createdAt, updatedAt }
//   createdAt / updatedAt: 'YYYY-MM-DDTHH:mm'. KHÔNG có chức năng xóa nhận xét.
// =====================================================================
import { formatDate, formatMoney, todayISO } from './format'
import { formatDateTime, nowLocal } from './dates'
import {
  formatSessionTime, findSession, listClassSessions, getSessionNumbers, getComment, getAttendanceMap, ATTITUDES,
} from './sessions'
import { refDate, getSubmission, isExpired } from './assignments'
import { monthRange, formatDayDate } from './dates'

export const PERIOD_CONTENT_MAX = 2000
export const PERIOD_NOTE_MAX = 1000 // Điểm mạnh, Cần cải thiện

let counter = 0
function newId(prefix) {
  counter += 1
  return `${prefix}${Date.now()}_${counter}`
}

// Thời gian lưu có thể là 'YYYY-MM-DD' (dữ liệu cũ) hoặc 'YYYY-MM-DDTHH:mm'
export function formatStamp(value) {
  if (!value) return ''
  return value.includes('T') ? formatDateTime(value) : formatDate(value)
}

// Nhận xét đã được sửa sau khi tạo -> hiện "Đã sửa lúc ..."
export function isEdited(comment) {
  return !!comment.updatedAt && comment.updatedAt !== comment.createdAt
}

// '01/09/2026 – 26/09/2026'
export function periodLabel(comment) {
  return `${formatDate(comment.fromDate)} – ${formatDate(comment.toDate)}`
}

// ---------------------------------------------------------------------
// 1. TÓM TẮT GIAI ĐOẠN (tự tính theo khoảng ngày)
// Kết quả: { present, excused, unexcused, assigned, submitted, average (null nếu chưa có bài chấm điểm) }
// ---------------------------------------------------------------------
export function periodSummary(db, classId, studentId, fromDate, toDate) {
  const result = { present: 0, excused: 0, unexcused: 0, assigned: 0, submitted: 0, average: null }
  if (!classId || !studentId || !fromDate || !toDate || toDate < fromDate) return result

  // Điểm danh: các buổi (chưa hủy) của lớp trong khoảng ngày
  const sessionIds = db.sessions
    .filter((s) => s.classId === classId && s.status !== 'cancelled' && s.date >= fromDate && s.date <= toDate)
    .map((s) => s.id)
  db.attendance
    .filter((a) => a.studentId === studentId && sessionIds.includes(a.sessionId))
    .forEach((a) => (result[a.status] += 1))

  // Bài tập: bài đã giao cho học sinh, có hạn nộp trong khoảng ngày
  const assignments = db.assignments.filter(
    (a) =>
      a.classId === classId &&
      a.status === 'assigned' &&
      a.studentIds.includes(studentId) &&
      refDate(a).slice(0, 10) >= fromDate &&
      refDate(a).slice(0, 10) <= toDate
  )
  result.assigned = assignments.length
  const submissions = db.submissions.filter(
    (s) => s.studentId === studentId && assignments.some((a) => a.id === s.assignmentId)
  )
  result.submitted = submissions.length
  const scores = submissions.filter((s) => s.gradedAt && s.score !== null).map((s) => s.score)
  if (scores.length > 0) result.average = Math.round((scores.reduce((sum, x) => sum + x, 0) / scores.length) * 10) / 10
  return result
}

// ---------------------------------------------------------------------
// 2. FORM NHẬN XÉT GIAI ĐOẠN
// ---------------------------------------------------------------------
export function validatePeriodForm(form) {
  const errors = {}
  if (!form.classId) errors.classId = 'Vui lòng chọn lớp.'
  if (!form.studentId) errors.studentId = 'Vui lòng chọn học sinh.'
  if (!form.fromDate) errors.fromDate = 'Vui lòng chọn từ ngày.'
  if (!form.toDate) errors.toDate = 'Vui lòng chọn đến ngày.'
  else if (form.fromDate && form.toDate < form.fromDate) errors.toDate = 'Đến ngày phải bằng hoặc sau Từ ngày.'
  if (!form.content.trim()) errors.content = 'Vui lòng nhập nội dung nhận xét.'
  return errors
}

// Lưu nhận xét giai đoạn (thêm mới hoặc cập nhật). Trả về { db, comment }
export function savePeriodComment(db, tutorId, form, existing = null) {
  const now = nowLocal()
  const fields = {
    classId: form.classId,
    studentId: form.studentId,
    fromDate: form.fromDate,
    toDate: form.toDate,
    content: form.content.trim(),
    strengths: form.strengths.trim() || null,
    improvements: form.improvements.trim() || null,
  }
  if (existing) {
    const comment = { ...existing, ...fields, updatedAt: now }
    return { db: { ...db, periodComments: db.periodComments.map((c) => (c.id === comment.id ? comment : c)) }, comment }
  }
  const comment = { id: newId('pc'), tutorId, ...fields, createdAt: now, updatedAt: now }
  return { db: { ...db, periodComments: [...db.periodComments, comment] }, comment }
}

// ---------------------------------------------------------------------
// 3. DANH SÁCH
// ---------------------------------------------------------------------
// Nhận xét giai đoạn của 1 học sinh trong 1 lớp, mới nhất trước (dùng cho học sinh / phụ huynh)
export function getPeriodComments(db, classId, studentId) {
  return db.periodComments
    .filter((c) => c.classId === classId && c.studentId === studentId)
    .sort((a, b) => b.toDate.localeCompare(a.toDate) || b.createdAt.localeCompare(a.createdAt))
}

// Mọi nhận xét (theo buổi + giai đoạn) của các lớp gia sư dạy, mới nhất trước.
// Kết quả: [{ key, kind: 'session' | 'period', comment, classItem, profile, session, sortDate, timeLabel, link }]
export function listTutorComments(db, tutorId) {
  const classes = db.classes.filter((c) => c.tutorId === tutorId)
  const findClass = (id) => classes.find((c) => c.id === id)
  const findProfile = (id) => db.studentProfiles.find((p) => p.id === id)
  const rows = []

  db.sessionComments.forEach((comment) => {
    if (!comment.content) return // chỉ có ý thức / ghi chú, chưa có nhận xét
    const session = findSession(db, comment.sessionId)
    const classItem = session && findClass(session.classId)
    const profile = findProfile(comment.studentId)
    if (!classItem || !profile) return
    rows.push({
      key: `s-${comment.id}`,
      kind: 'session',
      comment,
      classItem,
      profile,
      session,
      sortDate: session.date,
      timeLabel: formatSessionTime(session),
      link: `/day-hoc/buoi/${session.id}`,
    })
  })

  db.periodComments.forEach((comment) => {
    const classItem = findClass(comment.classId)
    const profile = findProfile(comment.studentId)
    if (!classItem || !profile) return
    rows.push({
      key: `p-${comment.id}`,
      kind: 'period',
      comment,
      classItem,
      profile,
      session: null,
      sortDate: comment.toDate,
      timeLabel: periodLabel(comment),
      link: `/day-hoc/nhan-xet/${comment.id}`,
    })
  })

  return rows.sort((a, b) => b.sortDate.localeCompare(a.sortDate) || (b.comment.updatedAt || '').localeCompare(a.comment.updatedAt || ''))
}

// ---------------------------------------------------------------------
// NHẬT KÝ HỌC TẬP (01/10/2026): bảng theo buổi của 1 học sinh trong 1 lớp, 1 tháng
// Cột: Buổi (số, giờ, học phí/buổi), Ngày, Nội dung (đã dạy + bài tập gắn buổi), BTVN %, Ý thức, Nhận xét, Ghi chú.
// ---------------------------------------------------------------------
const ATTENDANCE_LABELS = { present: 'Có mặt', excused: 'Vắng có phép', unexcused: 'Vắng không phép' }

// % BTVN của 1 học sinh trong 1 buổi, tính từ các bài tập gắn buổi đã giao cho em đó:
//   bài có điểm -> điểm × 10 %; flashcard -> % thẻ đã thuộc; quá hạn chưa nộp -> 0 %;
//   chưa tới hạn / chờ chấm -> chưa tính. Kết quả: { percent: số | null, label: '80%' | 'Chưa có' | '-' }
export function homeworkPercent(db, assignments, studentId) {
  if (assignments.length === 0) return { percent: null, label: '-' }
  const values = []
  assignments.forEach((a) => {
    const sub = getSubmission(db, a.id, studentId)
    if (a.type === 'flashcard') {
      if (sub) values.push((sub.remembered.length / a.content.cards.length) * 100)
    } else if (sub && sub.score !== null) {
      values.push(sub.score * 10)
    } else if (!sub && isExpired(a)) {
      values.push(0)
    }
  })
  if (values.length === 0) return { percent: null, label: 'Chưa có' }
  const percent = Math.round(values.reduce((sum, x) => sum + x, 0) / values.length)
  return { percent, label: `${percent}%` }
}

// Các dòng nhật ký của 1 học sinh (member = dòng classMembers) trong tháng 'YYYY-MM'.
// Bỏ buổi đã hủy và buổi học sinh chưa vào / đã rời lớp.
export function studentJournal(db, classItem, member, month) {
  const { from, to } = monthRange(`${month}-01`)
  const numbers = getSessionNumbers(db, classItem, to)
  const unitPrice = member.customFee ?? classItem.feeAmount
  const feeText =
    classItem.feeType === 'per_session' && unitPrice !== null && unitPrice !== undefined ? formatMoney(unitPrice) : null
  const today = todayISO()

  return listClassSessions(db, classItem, from, to)
    .filter((s) => s.status !== 'cancelled')
    .filter((s) => s.date >= member.joinedAt && (member.status === 'active' || !member.removedAt || s.date <= member.removedAt))
    .map((session) => {
      const assignments = db.assignments.filter(
        (a) => a.sessionId === session.id && a.status === 'assigned' && a.studentIds.includes(member.studentId)
      )
      const comment = getComment(db, session.id, member.studentId)
      const attendance = getAttendanceMap(db, session.id)[member.studentId] || null
      return {
        session,
        number: numbers[session.id] || null,
        feeText,
        started: session.date <= today, // chưa tới ngày học thì chưa nhận xét được (BR-BH-02)
        attendance,
        attendanceLabel: attendance ? ATTENDANCE_LABELS[attendance] : null,
        content: session.content || '',
        assignments,
        homework: homeworkPercent(db, assignments, member.studentId),
        comment,
        attitudeLabel: comment?.attitude ? ATTITUDES[comment.attitude] : '',
      }
    })
}

// Bảng nhật ký -> nội dung tệp CSV (mở bằng Excel). Thêm BOM để Excel đọc đúng tiếng Việt.
export function journalCsv({ profile, classItem, month, rows }) {
  const cell = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`
  const [year, mm] = month.split('-')
  const lines = [
    [`NHẬT KÝ HỌC TẬP – ${profile.fullName} – ${classItem.name} – Tháng ${mm}/${year}`],
    [],
    ['STT', 'Ngày', 'Giờ', 'Học phí/buổi', 'Điểm danh', 'Nội dung', 'BTVN', 'BTVN (%)', 'Ý thức', 'Nhận xét', 'Ghi chú'],
    ...rows.map((r) => [
      r.number ? `Buổi ${r.number}` : '',
      formatDayDate(r.session.date),
      `${r.session.start}-${r.session.end}`,
      r.feeText || '',
      r.attendanceLabel || '',
      r.content,
      r.assignments.map((a) => a.title).join('; '),
      r.homework.label,
      r.attitudeLabel,
      r.comment?.content || '',
      r.comment?.note || '',
    ]),
  ]
  const BOM = '\uFEFF'
  return BOM + lines.map((line) => line.map(cell).join(',')).join('\r\n')
}
