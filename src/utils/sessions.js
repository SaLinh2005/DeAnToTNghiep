// =====================================================================
// BUỔI HỌC, ĐIỂM DANH, NHẬN XÉT, TÀI LIỆU (GĐ5c)
//
// Cách lưu buổi học:
// - Buổi theo LỊCH CỐ ĐỊNH của lớp được TỰ SUY RA (buổi "ảo", không lưu sẵn),
//   id dạng 'v~<classId>~<ngày>~<giờ bắt đầu>'.
// - Chỉ khi có thay đổi (dời, hủy, điểm danh, nội dung, tài liệu, nhận xét) mới lưu
//   thành bản ghi thật trong bảng sessions (hàm materialize).
// - Buổi học bù luôn là bản ghi thật (type 'makeup').
// =====================================================================
import { todayISO, formatDate, dayLabel } from './format'
import { addDays, weekDayOf, formatDayDate, nowLocal } from './dates'

export const ATTENDANCE_OPTIONS = [
  { value: 'present', label: 'Có mặt', color: 'green' },
  { value: 'excused', label: 'Vắng có phép', color: 'yellow' },
  { value: 'unexcused', label: 'Vắng không phép', color: 'red' },
]

export function attendanceOption(status) {
  return ATTENDANCE_OPTIONS.find((o) => o.value === status)
}

// Giới hạn dữ liệu lưu trong trình duyệt
export const MAX_DOCUMENT_SIZE = 1024 * 1024 // 1 MB mỗi tệp
export const CONTENT_MAX = 2000 // nội dung đã dạy
export const COMMENT_MAX = 1000 // nhận xét 1 học sinh

let counter = 0
function newId(prefix) {
  counter += 1
  return `${prefix}${Date.now()}_${counter}`
}

// ---------------------------------------------------------------------
// 1. DANH SÁCH BUỔI HỌC
// ---------------------------------------------------------------------
export function virtualId(classId, date, start) {
  return `v~${classId}~${date}~${start}`
}

function makeVirtualSession(classItem, date, slot) {
  return {
    id: virtualId(classItem.id, date, slot.start),
    classId: classItem.id,
    date,
    start: slot.start,
    end: slot.end,
    type: 'regular',
    status: 'scheduled',
    originalDate: date,
    originalStart: slot.start,
    originalEnd: slot.end,
    note: null,
    content: null,
    virtual: true,
  }
}

// Sắp xếp theo ngày rồi giờ bắt đầu
export function sortSessions(list) {
  return [...list].sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start))
}

// Các buổi của 1 lớp trong khoảng ngày [from, to] (gồm buổi ảo + buổi đã lưu)
export function listClassSessions(db, classItem, from, to) {
  const stored = db.sessions.filter((s) => s.classId === classItem.id)
  const result = stored.filter((s) => s.date >= from && s.date <= to)

  // Buổi theo lịch cố định: từ ngày bắt đầu lớp; lớp đã kết thúc thì tới ngày kết thúc
  const start = from > classItem.startDate ? from : classItem.startDate
  let end = to
  if (classItem.status === 'ended' && classItem.endDate && classItem.endDate < end) end = classItem.endDate

  for (let date = start; date <= end; date = addDays(date, 1)) {
    const day = weekDayOf(date)
    classItem.schedule
      .filter((slot) => Number(slot.day) === day)
      .forEach((slot) => {
        // Buổi này đã được lưu (có thể đã dời sang ngày khác / đã hủy) -> không tạo buổi ảo nữa
        const saved = stored.some(
          (s) => s.type === 'regular' && s.originalDate === date && s.originalStart === slot.start
        )
        if (!saved) result.push(makeVirtualSession(classItem, date, slot))
      })
  }
  return sortSessions(result)
}

// Đánh số buổi của 1 lớp: "Buổi 1, Buổi 2..." theo thứ tự thời gian từ ngày bắt đầu lớp tới ngày upTo.
// Buổi đã hủy KHÔNG được đánh số; buổi học bù có đánh số như buổi thường.
// Kết quả: { [sessionId]: số buổi }
export function getSessionNumbers(db, classItem, upTo) {
  const numbers = {}
  let count = 0
  listClassSessions(db, classItem, classItem.startDate, upTo).forEach((s) => {
    if (s.status === 'cancelled') return
    count += 1
    numbers[s.id] = count
  })
  return numbers
}

// Các buổi của nhiều lớp trong khoảng ngày
export function listSessionsForClasses(db, classes, from, to) {
  return sortSessions(classes.flatMap((c) => listClassSessions(db, c, from, to)))
}

// Tìm 1 buổi theo id (id thật hoặc id buổi ảo)
export function findSession(db, id) {
  if (!id.startsWith('v~')) return db.sessions.find((s) => s.id === id) || null

  const [, classId, date, start] = id.split('~')
  // Buổi ảo đã được lưu thành bản ghi thật -> trả về bản ghi thật
  const saved = db.sessions.find(
    (s) => s.classId === classId && s.type === 'regular' && s.originalDate === date && s.originalStart === start
  )
  if (saved) return saved
  const classItem = db.classes.find((c) => c.id === classId)
  if (!classItem) return null
  return listClassSessions(db, classItem, date, date).find((s) => s.id === id) || null
}

// Lưu buổi ảo thành bản ghi thật. Trả về { db, session }.
export function materialize(db, session) {
  if (!session.virtual) return { db, session }
  const { virtual, ...rest } = session
  const stored = { ...rest, id: newId('s'), createdAt: todayISO() }
  return { db: { ...db, sessions: [...db.sessions, stored] }, session: stored }
}

// Cập nhật 1 buổi (tự lưu buổi ảo trước). Trả về { db, session }.
export function updateSession(db, session, changes) {
  const saved = materialize(db, session)
  const updated = { ...saved.session, ...changes }
  return {
    db: { ...saved.db, sessions: saved.db.sessions.map((s) => (s.id === updated.id ? updated : s)) },
    session: updated,
  }
}

// ---------------------------------------------------------------------
// 2. TRẠNG THÁI BUỔI
// ---------------------------------------------------------------------
export function isMoved(session) {
  return (
    session.type === 'regular' &&
    (session.date !== session.originalDate || session.start !== session.originalStart || session.end !== session.originalEnd)
  )
}

// Nhãn hiển thị của buổi: Đã hủy / Học bù / Đã dời
export function sessionBadges(session) {
  const badges = []
  if (session.status === 'cancelled') badges.push({ label: 'Đã hủy', color: 'red' })
  if (session.type === 'makeup') badges.push({ label: 'Học bù', color: 'blue' })
  if (isMoved(session)) badges.push({ label: 'Đã dời', color: 'yellow' })
  return badges
}

// 'Thứ 3, 29/09/2026 · 18:00-19:30'
export function formatSessionTime(session) {
  return `${formatDayDate(session.date)} · ${session.start}-${session.end}`
}

// Buổi đã có điểm danh chưa
export function hasAttendance(db, sessionId) {
  return db.attendance.some((a) => a.sessionId === sessionId)
}

// ---------------------------------------------------------------------
// 3. DỜI / HỦY / HỌC BÙ
// ---------------------------------------------------------------------

// Kiểm tra ô ngày giờ (dời buổi, thêm buổi bù). Trả về object lỗi.
export function validateSessionTime(form, classItem) {
  const errors = { date: '', time: '' }
  if (!form.date) errors.date = 'Vui lòng chọn ngày học.'
  else if (form.date < classItem.startDate) {
    errors.date = `Ngày học không được trước ngày bắt đầu lớp (${formatDate(classItem.startDate)}).`
  }
  if (!form.start || !form.end) errors.time = 'Vui lòng chọn giờ bắt đầu và giờ kết thúc.'
  else if (form.end <= form.start) errors.time = 'Giờ kết thúc phải sau giờ bắt đầu.'
  return errors
}

// Trùng giờ với buổi khác (chưa hủy) của CÙNG gia sư trong ngày đó.
// excludeSessionId: bỏ qua chính buổi đang dời. Trả về câu lỗi hoặc ''.
export function findTimeConflict(db, tutorId, { date, start, end }, excludeSessionId = null) {
  const classes = db.classes.filter((c) => c.tutorId === tutorId)
  const clash = listSessionsForClasses(db, classes, date, date).find(
    (s) => s.status !== 'cancelled' && s.id !== excludeSessionId && s.start < end && start < s.end
  )
  if (!clash) return ''
  const className = classes.find((c) => c.id === clash.classId)?.name
  return `Trùng giờ với buổi học lớp ${className} (${dayLabel(weekDayOf(date))}, ${formatDate(date)}, ${clash.start}-${clash.end}).`
}

// Buổi còn dời / hủy được không: chưa hủy và chưa điểm danh
export function canMoveOrCancel(db, session) {
  return session.status !== 'cancelled' && !hasAttendance(db, session.id)
}

export function rescheduleSession(db, session, { date, start, end, note }) {
  return updateSession(db, session, { date, start, end, note: note.trim() || null })
}

export function cancelSession(db, session, note) {
  return updateSession(db, session, { status: 'cancelled', note: note.trim() || null })
}

export function addMakeupSession(db, classItem, { date, start, end, note }) {
  const session = {
    id: newId('s'),
    classId: classItem.id,
    date,
    start,
    end,
    type: 'makeup',
    status: 'scheduled',
    originalDate: null,
    originalStart: null,
    originalEnd: null,
    note: note.trim() || null,
    content: null,
    createdAt: todayISO(),
  }
  return { db: { ...db, sessions: [...db.sessions, session] }, session }
}

// ---------------------------------------------------------------------
// 4. HỌC SINH CỦA BUỔI, ĐIỂM DANH
// ---------------------------------------------------------------------

// Học sinh của 1 buổi: học sinh đang trong lớp + học sinh đã có điểm danh ở buổi này (vd đã bị gỡ sau đó)
export function getSessionStudents(db, session) {
  const activeIds = db.classMembers
    .filter((m) => m.classId === session.classId && m.status === 'active')
    .map((m) => m.studentId)
  const attendedIds = db.attendance.filter((a) => a.sessionId === session.id).map((a) => a.studentId)
  const ids = [...new Set([...activeIds, ...attendedIds])]
  return db.studentProfiles.filter((p) => ids.includes(p.id))
}

// { studentId: 'present' | 'excused' | 'unexcused' }
export function getAttendanceMap(db, sessionId) {
  const map = {}
  db.attendance.filter((a) => a.sessionId === sessionId).forEach((a) => (map[a.studentId] = a.status))
  return map
}

// Lưu điểm danh cả buổi (ghi đè điểm danh cũ). Trả về { db, session }.
export function saveAttendance(db, session, statusMap) {
  const saved = materialize(db, session)
  const sessionId = saved.session.id
  const records = Object.entries(statusMap).map(([studentId, status]) => ({
    id: newId('a'),
    sessionId,
    studentId,
    status,
  }))
  const attendance = [...saved.db.attendance.filter((a) => a.sessionId !== sessionId), ...records]
  return { db: { ...saved.db, attendance }, session: saved.session }
}

// ---------------------------------------------------------------------
// 5. NHẬN XÉT THEO BUỔI
// ---------------------------------------------------------------------
export function getComment(db, sessionId, studentId) {
  return db.sessionComments.find((c) => c.sessionId === sessionId && c.studentId === studentId) || null
}

// Lưu nhận xét của nhiều học sinh: { studentId: 'nội dung' }. Nội dung trống -> bỏ qua (không xóa nhận xét đã có).
// createdAt / updatedAt: 'YYYY-MM-DDTHH:mm' (GĐ5g: sửa nhận xét thì cập nhật updatedAt, hiện "Đã sửa lúc ...")
export function saveComments(db, session, contentMap) {
  const saved = materialize(db, session)
  const sessionId = saved.session.id
  const now = nowLocal()
  let comments = saved.db.sessionComments
  Object.entries(contentMap).forEach(([studentId, text]) => {
    const content = text.trim()
    const old = comments.find((c) => c.sessionId === sessionId && c.studentId === studentId)
    if (!content) {
      // Nội dung trống: không lưu (KHÔNG có chức năng xóa nhận xét – GĐ5g), nhận xét cũ giữ nguyên
    } else if (old) {
      if (old.content !== content) comments = comments.map((c) => (c === old ? { ...c, content, updatedAt: now } : c))
    } else {
      comments = [...comments, { id: newId('n'), sessionId, studentId, content, createdAt: now, updatedAt: now }]
    }
  })
  return { db: { ...saved.db, sessionComments: comments }, session: saved.session }
}

// Ý thức học tập của học sinh trong buổi (nhập ở Nhật ký học tập – 01/10/2026)
export const ATTITUDES = {
  good: 'Tốt',
  fair: 'Khá',
  average: 'Trung bình',
  poor: 'Chưa tốt',
}
export const LOG_NOTE_MAX = 500 // ghi chú 1 học sinh / buổi

// Lưu 1 dòng nhật ký của 1 học sinh trong 1 buổi: { attitude, content (nhận xét), note }.
// Nhận xét theo buổi + ý thức + ghi chú cùng nằm trong bảng sessionComments.
// Nhận xét đã lưu KHÔNG xóa được (để trống -> giữ nguyên nhận xét cũ); ý thức, ghi chú xóa được.
// Trả về { db, session } hoặc { error }.
export function saveSessionLog(db, session, studentId, { attitude, content, note }) {
  const old = getComment(db, session.id, studentId)
  const text = content.trim()
  if (old?.content && !text) return { error: 'Không xóa được nhận xét đã lưu. Hãy sửa nội dung thay vì để trống.' }
  const data = { attitude: attitude || null, content: text, note: note.trim() || null }
  // Chưa có gì để lưu
  if (!old && !data.attitude && !data.content && !data.note) return { db, session }

  const saved = materialize(db, session)
  const sessionId = saved.session.id
  const now = nowLocal()
  let comments = saved.db.sessionComments
  const existing = comments.find((c) => c.sessionId === sessionId && c.studentId === studentId)
  if (existing) {
    const changed = existing.content !== data.content || (existing.attitude || null) !== data.attitude || (existing.note || null) !== data.note
    if (changed) comments = comments.map((c) => (c === existing ? { ...c, ...data, updatedAt: now } : c))
  } else {
    comments = [...comments, { id: newId('n'), sessionId, studentId, ...data, createdAt: now, updatedAt: now }]
  }
  return { db: { ...saved.db, sessionComments: comments }, session: saved.session }
}

// ---------------------------------------------------------------------
// 6. TÀI LIỆU CỦA BUỔI (lưu dạng dataUrl trong trình duyệt – chỉ là mô phỏng)
// ---------------------------------------------------------------------
export function getDocuments(db, sessionId) {
  return db.sessionDocuments.filter((d) => d.sessionId === sessionId)
}

export function addDocument(db, session, { name, size, mimeType, dataUrl }) {
  const saved = materialize(db, session)
  const doc = { id: newId('d'), sessionId: saved.session.id, name, size, mimeType, dataUrl, uploadedAt: todayISO() }
  return { db: { ...saved.db, sessionDocuments: [...saved.db.sessionDocuments, doc] }, session: saved.session }
}

export function removeDocument(db, docId) {
  return { ...db, sessionDocuments: db.sessionDocuments.filter((d) => d.id !== docId) }
}

// 1536 -> '1.5 KB'
export function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}
