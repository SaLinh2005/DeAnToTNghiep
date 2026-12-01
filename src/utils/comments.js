// =====================================================================
// NHẬN XÉT (GĐ5g – UC13 Đánh giá nhận xét học sinh)
// - Nhận xét theo buổi: bảng sessionComments (GĐ5c) – mỗi học sinh 1 nhận xét / buổi.
// - NHẬN XÉT GIAI ĐOẠN (20/11/2026 – thay Tổng kết tháng): bảng periodComments
//   { id, tutorId, classId, studentId, fromDate, toDate ('YYYY-MM-DD'), content, createdAt, updatedAt }
//   Gia sư nhận xét chung 1 khoảng ngày tự chọn của 1 học sinh ở 1 lớp; các giai đoạn không được trùng ngày nhau.
//   Nhập ở khung "Nhận xét giai đoạn" dưới bảng nhận xét buổi. KHÔNG có chức năng xóa nhận xét.
//   (Cũ: Tổng kết tháng – bảng monthComments, dữ liệu cũ chuyển thành giai đoạn trọn tháng: data/storage.js)
// =====================================================================
import { formatDate, formatMoney, todayISO } from './format'
import { formatDateTime, nowLocal } from './dates'
import { listClassSessions, getSessionNumbers, getComment, getAttendanceMap, ATTITUDES } from './sessions'
import { getSubmission, isExpired } from './assignments'
import { monthRange, addDays } from './dates'
import { policyAt, hasFeeAmount } from './feePolicies'

export const PERIOD_COMMENT_MAX = 2000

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

// ---------------------------------------------------------------------
// NHẬN XÉT GIAI ĐOẠN (20/11/2026)
// ---------------------------------------------------------------------
// Mọi nhận xét giai đoạn của 1 học sinh trong 1 lớp, giai đoạn mới nhất trước
export function getPeriodComments(db, classId, studentId) {
  return (db.periodComments || [])
    .filter((c) => c.classId === classId && c.studentId === studentId)
    .sort((a, b) => b.fromDate.localeCompare(a.fromDate))
}

// Các giai đoạn có ngày nằm trong tháng 'YYYY-MM' (học sinh / phụ huynh xem theo tháng)
export function getPeriodCommentsInMonth(db, classId, studentId, month) {
  const { from, to } = monthRange(`${month}-01`)
  return getPeriodComments(db, classId, studentId).filter((c) => c.fromDate <= to && c.toDate >= from)
}

// '01/09/2026 – 15/10/2026'
export function periodLabel(comment) {
  return `${formatDate(comment.fromDate)} – ${formatDate(comment.toDate)}`
}

// Ngày bắt đầu gợi ý cho giai đoạn mới: ngay sau giai đoạn gần nhất; chưa có -> ngày vào lớp
export function nextPeriodStart(db, classId, member) {
  const latest = getPeriodComments(db, classId, member.studentId)[0]
  if (latest) return addDays(latest.toDate, 1)
  return member.joinedAt || todayISO()
}

// Kiểm tra form { fromDate, toDate, content }. editingId: giai đoạn đang sửa (bỏ qua khi xét trùng). Trả về object lỗi ({} = hợp lệ)
export function validatePeriodComment(db, classId, studentId, form, editingId = null) {
  const errors = {}
  if (!form.fromDate) errors.fromDate = 'Vui lòng chọn từ ngày.'
  if (!form.toDate) errors.toDate = 'Vui lòng chọn đến ngày.'
  else if (form.fromDate && form.toDate < form.fromDate) errors.toDate = 'Đến ngày phải sau hoặc bằng từ ngày.'
  else if (form.toDate > todayISO()) errors.toDate = 'Đến ngày không được sau hôm nay.'
  if (!form.content.trim()) errors.content = 'Vui lòng nhập nhận xét.'
  else if (form.content.trim().length > PERIOD_COMMENT_MAX) errors.content = `Nhận xét tối đa ${PERIOD_COMMENT_MAX} ký tự.`
  if (!errors.fromDate && !errors.toDate) {
    const overlap = getPeriodComments(db, classId, studentId).find(
      (c) => c.id !== editingId && c.fromDate <= form.toDate && c.toDate >= form.fromDate
    )
    if (overlap) errors.toDate = `Trùng ngày với giai đoạn ${periodLabel(overlap)}.`
  }
  return errors
}

// Lưu nhận xét giai đoạn (thêm mới hoặc sửa). Trả về db mới.
export function savePeriodComment(db, tutorId, classId, studentId, form, editingId = null) {
  const now = nowLocal()
  const data = { fromDate: form.fromDate, toDate: form.toDate, content: form.content.trim() }
  const list = db.periodComments || []
  if (editingId) {
    return { ...db, periodComments: list.map((c) => (c.id === editingId ? { ...c, ...data, updatedAt: now } : c)) }
  }
  const comment = { id: newId('pc'), tutorId, classId, studentId, ...data, createdAt: now, updatedAt: now }
  return { ...db, periodComments: [...list, comment] }
}

// Dữ liệu cũ: Tổng kết tháng (monthComments) -> giai đoạn trọn tháng đó (gọi khi nạp dữ liệu mẫu)
export function withPeriodComments(db) {
  const old = db.monthComments || []
  const converted = old.map((c) => {
    const { from, to } = monthRange(`${c.month}-01`)
    return {
      id: c.id, tutorId: c.tutorId, classId: c.classId, studentId: c.studentId,
      fromDate: from, toDate: to, content: c.content, createdAt: c.createdAt, updatedAt: c.updatedAt,
    }
  })
  const rest = { ...db }
  delete rest.monthComments
  return { ...rest, periodComments: [...(db.periodComments || []), ...converted] }
}

// ---------------------------------------------------------------------
// NHẬT KÝ HỌC TẬP (01/10/2026): bảng theo buổi của 1 học sinh trong 1 lớp, 1 tháng
// Cột: Buổi (số, giờ, học phí/buổi), Ngày, Nội dung (đã dạy + bài tập gắn buổi), BTVN (% đã làm), Điểm, Ý thức, Nhận xét (bỏ Ghi chú – 22/10/2026).
// ---------------------------------------------------------------------
const ATTENDANCE_LABELS = { present: 'Có mặt', absent: 'Vắng' }

// BTVN của 1 học sinh trong 1 buổi (30/10/2026 – thay "BTVN %"), tính từ các bài tập gắn buổi đã giao cho em đó:
//   done: số bài đã làm (đã nộp); doneLabel: phần trăm đã làm "0%" / "50%" / "100%" (14/11/2026); overdue: có bài quá hạn chưa nộp
//   score: điểm trung bình các bài đã chấm (thang 10); đã nộp chưa chấm -> 'Chờ chấm'; chưa có -> '-'
// Kết quả: { total, done, overdue, doneLabel, score (số | null), scoreLabel }
export function homeworkStatus(db, assignments, studentId) {
  const total = assignments.length
  if (total === 0) return { total: 0, done: 0, overdue: false, doneLabel: '-', score: null, scoreLabel: '-' }
  let done = 0
  let overdue = false
  const scores = []
  assignments.forEach((a) => {
    const sub = getSubmission(db, a.id, studentId)
    if (sub) {
      done += 1
      if (sub.score !== null && sub.score !== undefined) scores.push(sub.score)
    } else if (isExpired(a)) {
      overdue = true
    }
  })
  // 14/11/2026: cột BTVN ghi PHẦN TRĂM bài đã làm (vd 2 bài làm 1 -> 50%) thay cho "Đã làm 1/2" / "Chưa làm"
  const doneLabel = `${Math.round((done / total) * 100)}%`
  const score = scores.length > 0 ? Math.round((scores.reduce((sum, x) => sum + x, 0) / scores.length) * 10) / 10 : null
  const scoreLabel = score !== null ? String(score).replace('.', ',') : done > 0 ? 'Chờ chấm' : '-'
  return { total, done, overdue, doneLabel, score, scoreLabel }
}

// Các dòng nhật ký của 1 học sinh (member = dòng classMembers) trong tháng 'YYYY-MM'.
// Bỏ buổi đã hủy và buổi học sinh chưa vào / đã rời lớp.
// Bảng nhận xét theo KHOẢNG NGÀY tự chọn (20/11/2026 – hộp "Tải nhận xét"): ghép các tháng rồi lọc đúng từ ngày – đến ngày
export function studentJournalRange(db, classItem, member, fromDate, toDate) {
  const rows = []
  let month = fromDate.slice(0, 7)
  while (month <= toDate.slice(0, 7)) {
    rows.push(...studentJournal(db, classItem, member, month))
    month = addDays(monthRange(`${month}-01`).to, 1).slice(0, 7) // sang tháng sau
  }
  return rows.filter((r) => r.session.date >= fromDate && r.session.date <= toDate)
}

// Các nhận xét giai đoạn có ngày nằm trong khoảng từ ngày – đến ngày (cũ trước, mới sau – để in theo thứ tự thời gian)
export function getPeriodCommentsInRange(db, classId, studentId, fromDate, toDate) {
  return getPeriodComments(db, classId, studentId)
    .filter((c) => c.fromDate <= toDate && c.toDate >= fromDate)
    .reverse()
}

export function studentJournal(db, classItem, member, month) {
  const { from, to } = monthRange(`${month}-01`)
  const numbers = getSessionNumbers(db, classItem, to)
  // Học phí / buổi: theo chính sách học phí có hiệu lực vào ngày của buổi (21/11/2026)
  const feeTextAt = (date) => {
    const policy = policyAt(db, classItem, date)
    return policy.feeType === 'per_session' && hasFeeAmount(policy) ? formatMoney(policy.feeAmount) : null
  }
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
        feeText: feeTextAt(session.date),
        started: session.date <= today, // chưa tới ngày học thì chưa nhận xét được (BR-BH-02)
        attendance,
        attendanceLabel: attendance ? ATTENDANCE_LABELS[attendance] : null,
        absent: attendance === 'absent', // vắng -> không đánh giá ý thức (vẫn nhận xét được)
        content: session.content || '',
        assignments,
        homework: homeworkStatus(db, assignments, member.studentId),
        comment,
        attitudeLabel: comment?.attitude ? ATTITUDES[comment.attitude] : '',
      }
    })
}

// Chuyên cần của 1 học sinh trong tháng đang xem (14/11/2026) – tính từ các dòng của studentJournal:
// số buổi trong tháng, đã học (đã tới ngày), có mặt, vắng, chưa điểm danh, tỷ lệ có mặt (% trên số buổi đã điểm danh; null nếu chưa có)
export function journalAttendance(rows) {
  const started = rows.filter((r) => r.started)
  const present = started.filter((r) => r.attendance === 'present').length
  const absent = started.filter((r) => r.attendance === 'absent').length
  const marked = present + absent
  return {
    total: rows.length,
    started: started.length,
    present,
    absent,
    unmarked: started.length - marked,
    rate: marked > 0 ? Math.round((present / marked) * 1000) / 10 : null,
  }
}
