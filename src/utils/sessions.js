// =====================================================================
// BUỔI HỌC, ĐIỂM DANH, NHẬN XÉT, TÀI LIỆU (GĐ5c)
//
// Cách lưu buổi học:
// - Buổi theo LỊCH CỐ ĐỊNH của lớp được TỰ SUY RA (buổi "ảo", không lưu sẵn),
//   id dạng 'v~<classId>~<ngày>~<giờ bắt đầu>'.
// - Chỉ khi có thay đổi (dời, hủy, điểm danh, nội dung, tài liệu, nhận xét) mới lưu
//   thành bản ghi thật trong bảng sessions (hàm materialize).
// - Buổi gia sư tự thêm ("Thêm buổi học", trước 13/10/2026 gọi là buổi học bù) luôn là bản ghi thật (type 'makeup').
// =====================================================================
import { todayISO, formatDate, dayLabel } from './format'
import { addDays, weekDayOf, formatDayDate, nowLocal } from './dates'

// Điểm danh 2 trạng thái (29/10/2026: bỏ Vắng có phép / Vắng không phép, chỉ còn Vắng)
export const ATTENDANCE_OPTIONS = [
  { value: 'present', label: 'Có mặt', color: 'green' },
  { value: 'absent', label: 'Vắng', color: 'red' },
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
  let end = to
  if (classItem.status === 'ended' && classItem.endDate && classItem.endDate < end) end = classItem.endDate
  // Lớp đã kết thúc: không hiện buổi sau ngày kết thúc (kể cả buổi đã lưu như buổi thêm; mở lại lớp thì hiện lại)
  const result = stored.filter((s) => s.date >= from && s.date <= end)

  // Buổi theo lịch cố định: từ ngày bắt đầu lớp và từ ngày lịch hiện tại có hiệu lực (scheduleFrom –
  // đặt khi sửa lịch cố định / mở lại lớp; các buổi trước đó đã được lưu lại theo lịch cũ)
  let start = from > classItem.startDate ? from : classItem.startDate
  if (classItem.scheduleFrom && classItem.scheduleFrom > start) start = classItem.scheduleFrom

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
// Buổi đã hủy KHÔNG được đánh số; buổi thêm có đánh số như buổi thường.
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

// Giữ lại các buổi theo lịch HIỆN TẠI của lớp từ ngày bắt đầu tới untilDate (lưu buổi ảo thành bản ghi thật),
// dùng trước khi đổi lịch cố định / mở lại lớp để buổi cũ không bị suy lại theo lịch mới. Trả về db mới.
export function keepPastSessions(db, classItem, untilDate) {
  if (untilDate < classItem.startDate) return db
  let next = db
  listClassSessions(db, classItem, classItem.startDate, untilDate)
    .filter((s) => s.virtual)
    .forEach((s) => {
      next = materialize(next, s).db
    })
  return next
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

// Nhãn hiển thị của buổi: Đã hủy / Buổi thêm / Đã dời
export function sessionBadges(session) {
  const badges = []
  if (session.status === 'cancelled') badges.push({ label: 'Đã hủy', color: 'red' })
  if (session.type === 'makeup') badges.push({ label: 'Buổi thêm', color: 'blue' })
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
// 3. DỜI / HỦY / THÊM BUỔI
// ---------------------------------------------------------------------

// Kiểm tra ô ngày giờ (dời buổi, thêm buổi học). Trả về object lỗi.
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

// Buổi còn hủy được không: chưa hủy và chưa điểm danh
export function canMoveOrCancel(db, session) {
  return session.status !== 'cancelled' && !hasAttendance(db, session.id)
}

// Buổi còn dời được không: chưa điểm danh. Buổi ĐÃ HỦY vẫn dời được (dời sang ngày giờ khác để học lại – 11/10/2026).
export function canMove(db, session) {
  return !hasAttendance(db, session.id)
}

// Dời buổi sang ngày giờ mới. Buổi đã hủy mà được dời thì trở lại bình thường (status 'scheduled').
export function rescheduleSession(db, session, { date, start, end, note }) {
  return updateSession(db, session, { date, start, end, note: note.trim() || null, status: 'scheduled' })
}

export function cancelSession(db, session, note) {
  return updateSession(db, session, { status: 'cancelled', note: note.trim() || null })
}

// ----- XÓA BUỔI HỌC (30/10/2026 – thêm lại) -----
// Chỉ xóa được BUỔI TỰ THÊM ("Buổi thêm") chưa điểm danh. Buổi theo lịch cố định không xóa (không học thì "Hủy buổi").
// Buổi còn bài tập đã giao thì phải xóa bài tập đó trước (tránh mất bài làm của học sinh).
export function canDeleteSession(db, session) {
  return session.type === 'makeup' && !hasAttendance(db, session.id)
}

// Số bài tập đã giao gắn buổi này
export function countSessionAssignments(db, sessionId) {
  return db.assignments.filter((a) => a.sessionId === sessionId).length
}

// Xóa buổi + tài liệu gắn buổi (chỉ bỏ liên kết, tệp vẫn ở menu Tài liệu) + nhận xét của buổi. Trả về db mới.
export function deleteSession(db, sessionId) {
  return {
    ...db,
    sessions: db.sessions.filter((s) => s.id !== sessionId),
    sessionDocuments: db.sessionDocuments.filter((d) => d.sessionId !== sessionId),
    sessionComments: db.sessionComments.filter((c) => c.sessionId !== sessionId),
  }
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

// { studentId: 'present' | 'absent' }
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

// Lưu điểm danh của RIÊNG 1 học sinh trong buổi (bảng điểm danh của lớp – bấm ô nào lưu ô đó).
// Điểm danh của các học sinh khác giữ nguyên. Trả về { db, session }.
export function setStudentAttendance(db, session, studentId, status) {
  const saved = materialize(db, session)
  const sessionId = saved.session.id
  const record = { id: newId('a'), sessionId, studentId, status }
  const others = saved.db.attendance.filter((a) => !(a.sessionId === sessionId && a.studentId === studentId))
  return { db: { ...saved.db, attendance: [...others, record] }, session: saved.session }
}

// ---------------------------------------------------------------------
// 5. NHẬN XÉT THEO BUỔI
// ---------------------------------------------------------------------
// Học sinh VẮNG buổi này (22/11/2026: vắng VẪN nhận xét được, chỉ KHÔNG đánh giá ý thức – không có mặt thì không đánh giá được)
export function isAbsent(db, sessionId, studentId) {
  const status = getAttendanceMap(db, sessionId)[studentId]
  return status === 'absent'
}

// Nhận xét (ý thức + nhận xét) của 1 học sinh trong 1 buổi.
// Học sinh vắng buổi đó -> ẩn ý thức (nếu trước đó lỡ nhập), vẫn giữ nhận xét.
export function getComment(db, sessionId, studentId) {
  const comment = db.sessionComments.find((c) => c.sessionId === sessionId && c.studentId === studentId) || null
  if (comment && isAbsent(db, sessionId, studentId)) return { ...comment, attitude: null }
  return comment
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
// Lưu 1 dòng nhật ký của 1 học sinh trong 1 buổi: { attitude, content (nhận xét) }.
// Nhận xét theo buổi + ý thức cùng nằm trong bảng sessionComments (22/10/2026: BỎ ghi chú – cột note cũ nếu có giữ nguyên, không hiện nữa).
// Nhận xét đã lưu KHÔNG xóa được (để trống -> giữ nguyên nhận xét cũ); ý thức xóa được.
// Học sinh vắng: chỉ lưu nhận xét, ý thức luôn để trống.
// Trả về { db, session } hoặc { error }.
export function saveSessionLog(db, session, studentId, { attitude, content }) {
  const absent = isAbsent(db, session.id, studentId)
  const old = getComment(db, session.id, studentId)
  const text = content.trim()
  if (old?.content && !text) return { error: 'Không xóa được nhận xét đã lưu. Hãy sửa nội dung thay vì để trống.' }
  const data = { attitude: absent ? null : attitude || null, content: text }
  // Chưa có gì để lưu
  if (!old && !data.attitude && !data.content) return { db, session }

  const saved = materialize(db, session)
  const sessionId = saved.session.id
  const now = nowLocal()
  let comments = saved.db.sessionComments
  const existing = comments.find((c) => c.sessionId === sessionId && c.studentId === studentId)
  if (existing) {
    const changed = existing.content !== data.content || (existing.attitude || null) !== data.attitude
    if (changed) comments = comments.map((c) => (c === existing ? { ...c, ...data, updatedAt: now } : c))
  } else {
    comments = [...comments, { id: newId('n'), sessionId, studentId, ...data, note: null, createdAt: now, updatedAt: now }]
  }
  return { db: { ...saved.db, sessionComments: comments }, session: saved.session }
}

// ---------------------------------------------------------------------
// 6. TÀI LIỆU CỦA BUỔI (24/10/2026): buổi học chỉ CHỌN tài liệu đã tải lên ở menu "Tài liệu"
//    (bảng documents, xem utils/documents.js). sessionDocuments: { id, sessionId, documentId, addedAt }
// ---------------------------------------------------------------------
// Trả về tài liệu của buổi kèm thông tin tệp: { id (id dòng gắn buổi), documentId, name, size, mimeType, dataUrl, uploadedAt }
export function getDocuments(db, sessionId) {
  return db.sessionDocuments
    .filter((d) => d.sessionId === sessionId)
    .map((d) => {
      const file = db.documents.find((doc) => doc.id === d.documentId)
      return file ? { ...file, id: d.id, documentId: file.id } : null
    })
    .filter(Boolean) // tài liệu đã bị xóa khỏi menu Tài liệu thì bỏ qua
}

// Gắn 1 tài liệu (đã có trong menu Tài liệu) vào buổi học
export function addDocument(db, session, documentId) {
  const saved = materialize(db, session)
  const link = { id: newId('d'), sessionId: saved.session.id, documentId, addedAt: todayISO() }
  return { db: { ...saved.db, sessionDocuments: [...saved.db.sessionDocuments, link] }, session: saved.session }
}

// Bỏ tài liệu khỏi buổi học (tệp vẫn còn trong menu Tài liệu)
export function removeDocument(db, sessionDocId) {
  return { ...db, sessionDocuments: db.sessionDocuments.filter((d) => d.id !== sessionDocId) }
}

// 1536 -> '1.5 KB'
export function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}
