// =====================================================================
// GỬI THÔNG BÁO QUA ZALO THEO MẪU (GĐ5g – UC16) – CHỈ MÔ PHỎNG, MỘT CHIỀU, không chat.
//
// 6 mẫu (template) và "đối tượng" (target) tương ứng:
//   schedule            Thay đổi lịch học  -> { session } (buổi đã dời / hủy / học bù)
//   assignment          Giao bài tập       -> { assignment }
//   assignment_reminder Nhắc nộp bài       -> { assignment }
//   fee_reminder        Nhắc học phí       -> { month } (tháng đã chốt còn nợ)
//   comment             Gửi nhận xét       -> { kind: 'session', comment, session } | { kind: 'period', comment }
//   link                Link liên kết      -> { linkType: 'profile' | 'parent' } (link lớp đã bỏ)
//
// Mỗi người nhận lưu 1 dòng zaloMessages:
//   { id, tutorId, classId, template, toName, toPhone, recipientType: 'student' | 'parent', content, sentAt,
//     mode: 'auto' (tự động) | 'manual' (thủ công), status: 'sent' (Đã gửi) | 'no_phone' (Không có SĐT) }
//
// GỬI TỰ ĐỘNG (01/10/2026) – xem mục 6 cuối tệp:
//   - Theo sự kiện, khi gia sư lưu thành công (ô "Tự động gửi thông báo qua Zalo" đang tick):
//     dời / hủy buổi, thêm buổi bù, sửa lịch cố định của lớp (mẫu Thay đổi lịch học); giao bài (mẫu Giao bài tập).
//   - Theo thời gian: nhắc hạn nộp khi còn <= 3 giờ (mẫu Nhắc hạn nộp (tự động)), mỗi học sinh 1 lần / bài.
//   Hệ thống thật dùng bộ hẹn giờ ở Backend; bản Front-end kiểm tra khi mở web và mỗi 60 giây.
// =====================================================================
import { formatMoney, formatDate, formatSchedule } from './format'
import { nowLocal, formatDateTime } from './dates'
import { formatSessionTime, isMoved } from './sessions'
import { ASSIGNMENT_TYPES, formatDue, getSubmission, studentStatus, isExpired, dueMs } from './assignments'
import { calcMonthFee, listClassMonthFees, monthLabel } from './fee'
import { getActiveLink, linkUrl } from './inviteLinks'
import { periodLabel } from './comments'

export const ZALO_TEMPLATES = {
  schedule: 'Thay đổi lịch học',
  assignment: 'Giao bài tập',
  assignment_reminder: 'Nhắc nộp bài',
  fee_reminder: 'Nhắc học phí',
  comment: 'Gửi nhận xét',
  link: 'Link liên kết',
}

// Mẫu chỉ dùng khi gửi tự động (không chọn được ở trang Gửi thông báo)
export const AUTO_ONLY_TEMPLATES = {
  deadline_auto: 'Nhắc hạn nộp (tự động)',
}

// Mọi mẫu (dùng cho Lịch sử gửi)
export const ALL_TEMPLATES = { ...ZALO_TEMPLATES, ...AUTO_ONLY_TEMPLATES }

// Cách gửi, trạng thái (Lịch sử gửi). Tin cũ không có 2 trường này = Thủ công, Đã gửi.
export const SEND_MODES = { auto: 'Tự động', manual: 'Thủ công' }
export const SEND_STATUSES = { sent: 'Đã gửi', no_phone: 'Không có SĐT' }
export const modeOf = (message) => message.mode || 'manual'
export const statusOf = (message) => message.status || 'sent'

// Tin nhắn cũ (trước GĐ5g) chỉ có trường type -> đổi sang mẫu tương ứng để hiện trong lịch sử
const OLD_TYPES = {
  class_link: 'link',
  profile_link: 'link',
  parent_link: 'link',
  session_cancelled: 'schedule',
  session_rescheduled: 'schedule',
  session_makeup: 'schedule',
  session_comment: 'comment',
}
export function templateOf(message) {
  return message.template || OLD_TYPES[message.type] || message.type
}

export const LINK_TYPES = {
  profile: 'Link liên kết tài khoản (hồ sơ chưa có tài khoản)',
  parent: 'Link cho phụ huynh',
}

export const NOTE_MAX = 200

// ---------------------------------------------------------------------
// 1. SĐT NGƯỜI NHẬN
// ---------------------------------------------------------------------
// Học sinh: SĐT trong hồ sơ -> SĐT tài khoản đã liên kết
export function studentContact(db, profile) {
  const account = db.users.find((u) => u.id === profile.userId)
  return { name: profile.fullName, phone: profile.phone || account?.phone || null }
}

// Phụ huynh: tài khoản phụ huynh đã liên kết (có SĐT) -> SĐT phụ huynh trong hồ sơ
export function parentContact(db, profile) {
  const parentIds = db.parentLinks.filter((l) => l.studentId === profile.id).map((l) => l.parentUserId)
  const parent = db.users.find((u) => parentIds.includes(u.id) && u.phone)
  if (parent) return { name: parent.fullName, phone: parent.phone }
  return { name: profile.parentName || `Phụ huynh em ${profile.fullName}`, phone: profile.parentPhone || null }
}

// Mẫu gửi mặc định cho phụ huynh trước (các mẫu khác gửi học sinh trước)
export function prefersParent(template, target) {
  return template === 'fee_reminder' || (template === 'link' && target?.linkType === 'parent')
}

// ---------------------------------------------------------------------
// 2. ĐỐI TƯỢNG THEO MẪU (bước 1 của trang Gửi qua Zalo)
// Kết quả: [{ key, label, target }]
// ---------------------------------------------------------------------
export function activeProfiles(db, classId) {
  const ids = db.classMembers.filter((m) => m.classId === classId && m.status === 'active').map((m) => m.studentId)
  return db.studentProfiles.filter((p) => ids.includes(p.id))
}

export function targetOptions(db, template, classItem) {
  if (!classItem) return []
  const classId = classItem.id

  if (template === 'schedule') {
    return db.sessions
      .filter((s) => s.classId === classId && (s.status === 'cancelled' || s.type === 'makeup' || isMoved(s)))
      .sort((a, b) => b.date.localeCompare(a.date))
      .map((s) => {
        const kind = s.status === 'cancelled' ? 'Đã hủy' : s.type === 'makeup' ? 'Học bù' : 'Đã dời'
        return { key: s.id, label: `${kind} · ${formatSessionTime(s)}`, target: { session: s } }
      })
  }

  if (template === 'assignment' || template === 'assignment_reminder') {
    return db.assignments
      .filter((a) => a.classId === classId && a.status === 'assigned')
      .filter((a) => template === 'assignment' || (!isExpired(a) && reminderProfiles(db, a).length > 0))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((a) => ({ key: a.id, label: `${a.title} · Hạn nộp: ${formatDue(a)}`, target: { assignment: a } }))
  }

  if (template === 'fee_reminder') {
    const months = [...new Set(db.feeClosings.filter((c) => c.classId === classId).map((c) => c.month))].sort().reverse()
    return months
      .filter((month) => listClassMonthFees(db, classItem, month).some((r) => r.fee.closed && r.fee.remaining > 0))
      .map((month) => ({ key: month, label: monthLabel(month), target: { month } }))
  }

  if (template === 'comment') {
    const options = []
    db.sessionComments.forEach((comment) => {
      if (!comment.content) return // chỉ có ý thức / ghi chú (Nhật ký học tập), chưa có nhận xét để gửi
      const session = db.sessions.find((s) => s.id === comment.sessionId && s.classId === classId)
      const profile = db.studentProfiles.find((p) => p.id === comment.studentId)
      if (session && profile) {
        options.push({
          key: `s-${comment.id}`,
          sort: session.date,
          label: `${profile.fullName} · Theo buổi ${formatSessionTime(session)}`,
          target: { kind: 'session', comment, session },
        })
      }
    })
    db.periodComments
      .filter((c) => c.classId === classId)
      .forEach((comment) => {
        const profile = db.studentProfiles.find((p) => p.id === comment.studentId)
        if (profile) {
          options.push({
            key: `p-${comment.id}`,
            sort: comment.toDate,
            label: `${profile.fullName} · Theo giai đoạn ${periodLabel(comment)}`,
            target: { kind: 'period', comment },
          })
        }
      })
    return options.sort((a, b) => b.sort.localeCompare(a.sort))
  }

  // Link liên kết: link hồ sơ, link phụ huynh
  return Object.entries(LINK_TYPES).map(([linkType, label]) => ({ key: linkType, label, target: { linkType } }))
}

// ---------------------------------------------------------------------
// 3. HỌC SINH NHẬN THÔNG BÁO THEO MẪU (bước 2)
// ---------------------------------------------------------------------
function reminderProfiles(db, assignment) {
  return db.studentProfiles.filter(
    (p) => assignment.studentIds.includes(p.id) && studentStatus(assignment, getSubmission(db, assignment.id, p.id)) === 'todo'
  )
}

// Danh sách hồ sơ học sinh phù hợp với mẫu + đối tượng
export function candidateProfiles(db, template, classItem, target) {
  if (!target) return []
  if (template === 'schedule') return activeProfiles(db, target.session.classId)
  if (template === 'assignment') return db.studentProfiles.filter((p) => target.assignment.studentIds.includes(p.id))
  if (template === 'assignment_reminder') return reminderProfiles(db, target.assignment)
  if (template === 'fee_reminder') {
    return listClassMonthFees(db, classItem, target.month)
      .filter((r) => r.fee.closed && r.fee.remaining > 0)
      .map((r) => r.profile)
  }
  if (template === 'comment') return db.studentProfiles.filter((p) => p.id === target.comment.studentId)
  // Link: hồ sơ -> hồ sơ chưa liên kết tài khoản còn link; phụ huynh -> mọi học sinh đang trong lớp có link phụ huynh
  return activeProfiles(db, classItem.id).filter(
    (p) => (target.linkType === 'parent' || !p.userId) && getActiveLink(db, target.linkType, p.id)
  )
}

// ---------------------------------------------------------------------
// 4. NỘI DUNG TIN NHẮN (điền thông tin thật)
// profile: học sinh liên quan
// ---------------------------------------------------------------------
// Bỏ dấu chấm / khoảng trắng cuối câu để không bị lặp dấu chấm khi ghép câu
function sentence(text) {
  return `${text.trim().replace(/[.\s]+$/, '')}.`
}

function templateBody(db, { template, classItem, target, profile, tutorName }) {
  const className = classItem ? `lớp "${classItem.name}"` : ''
  const online = classItem?.onlineLink ? ` Link học online: ${classItem.onlineLink}` : ''

  if (template === 'schedule' && target.fixedSchedule) {
    // Sửa lịch cố định của lớp (UC4 – 4.3)
    const { schedule, from } = target.fixedSchedule
    return `${className} đổi lịch học cố định thành: ${formatSchedule(schedule)}, áp dụng từ ngày ${formatDate(from)}.${online}`
  }
  if (template === 'schedule') {
    const s = target.session
    if (s.status === 'cancelled') return `${className} hủy buổi học ${formatSessionTime(s)}.${s.note ? ` Lý do: ${s.note}.` : ''}`
    if (s.type === 'makeup') return `${className} có buổi học bù vào ${formatSessionTime(s)}.${s.note ? ` (${s.note})` : ''}${online}`
    const old = { date: s.originalDate, start: s.originalStart, end: s.originalEnd }
    return `${className} dời buổi học ${formatSessionTime(old)} sang ${formatSessionTime(s)}.${s.note ? ` Lý do: ${s.note}.` : ''}${online}`
  }
  if (template === 'assignment') {
    const a = target.assignment
    return `${className} có bài tập mới "${a.title}" (${ASSIGNMENT_TYPES[a.type].label})${a.dueAt ? `, hạn nộp ${formatDue(a)}` : ''}. Vào mục "Bài tập của tôi" trên Sổ Gia Sư để làm bài.`
  }
  if (template === 'assignment_reminder') {
    const a = target.assignment
    return `em ${profile.fullName} chưa ${a.type === 'flashcard' ? 'học' : 'nộp'} bài tập "${a.title}" của ${className}${a.dueAt ? `, hạn nộp ${formatDue(a)}` : ''}.`
  }
  if (template === 'deadline_auto') {
    const a = target.assignment
    return `em ${profile.fullName} chưa nộp bài tập "${a.title}" của ${className}, hạn nộp ${formatDue(a)} (còn dưới ${REMIND_BEFORE_HOURS} giờ). Vui lòng nộp bài trước hạn.`
  }
  if (template === 'fee_reminder') {
    const member = db.classMembers.find((m) => m.classId === classItem.id && m.studentId === profile.id)
    const fee = calcMonthFee(db, classItem, member, target.month)
    return `học phí ${monthLabel(target.month).toLowerCase()} ${className} của em ${profile.fullName}: phải thu ${formatMoney(fee.totalAmount)}, đã đóng ${formatMoney(fee.paidAmount)}, còn nợ ${formatMoney(fee.remaining)}. Vui lòng thanh toán trực tiếp cho gia sư.`
  }
  if (template === 'comment') {
    const c = target.comment
    if (target.kind === 'session') {
      return `nhận xét buổi học ${formatSessionTime(target.session)} ${className} của em ${profile.fullName}: ${c.content}`
    }
    return `nhận xét giai đoạn ${periodLabel(c)} ${className} của em ${profile.fullName}: ${sentence(c.content)}${c.strengths ? ` Điểm mạnh: ${sentence(c.strengths)}` : ''}${c.improvements ? ` Cần cải thiện: ${sentence(c.improvements)}` : ''}`
  }
  // Link liên kết
  if (!profile) return '' // link hồ sơ / phụ huynh luôn gắn với 1 học sinh
  const link = getActiveLink(db, target.linkType, profile.id)
  const url = link ? linkUrl(link.code) : '(chưa có link)'
  if (target.linkType === 'profile') {
    return `gia sư ${tutorName} mời em ${profile.fullName} liên kết tài khoản Sổ Gia Sư với hồ sơ học sinh của mình. Bấm link để đăng nhập và xác nhận: ${url}`
  }
  return `gia sư ${tutorName} mời phụ huynh liên kết để theo dõi việc học của em ${profile.fullName}. Bấm link để đăng nhập và xác nhận: ${url}`
}

export function buildTemplateMessage(db, { template, classItem, target, profile, recipientType, note, tutorName }) {
  let greeting = 'Chào bạn,'
  if (profile) greeting = recipientType === 'parent' ? `Kính gửi phụ huynh em ${profile.fullName},` : `Chào ${profile.fullName},`
  const extra = note && note.trim() ? ` Ghi chú: ${note.trim()}` : ''
  return `[Sổ Gia Sư] ${greeting} ${templateBody(db, { template, classItem, target, profile, tutorName })}${extra}`
}

// Tên đối tượng để hiện trong hộp thoại (vd tên bài tập, tháng học phí)
export function targetLabel(db, template, classItem, target) {
  if (!target) return ''
  if (template === 'schedule') return formatSessionTime(target.session)
  if (template === 'assignment' || template === 'assignment_reminder') return target.assignment.title
  if (template === 'fee_reminder') return monthLabel(target.month)
  if (template === 'comment') return target.kind === 'session' ? `Nhận xét buổi ${formatSessionTime(target.session)}` : `Nhận xét giai đoạn ${periodLabel(target.comment)}`
  return LINK_TYPES[target.linkType]
}

// ---------------------------------------------------------------------
// 5. BẢN GHI zaloMessages
// ---------------------------------------------------------------------
let counter = 0
export function makeZaloRecord({ tutorId, classId, template, toName, toPhone, recipientType, content, mode = 'manual', status = 'sent' }) {
  counter += 1
  return {
    id: `z${Date.now()}_${counter}`,
    tutorId,
    classId: classId || null,
    template,
    toName: toName || null,
    toPhone,
    recipientType,
    content,
    sentAt: nowLocal(),
    mode,
    status,
  }
}

// Thời gian gửi: tin mới 'YYYY-MM-DDTHH:mm', tin cũ dạng ISO đầy đủ
export function formatSentAt(value) {
  return formatDateTime(value.slice(0, 16))
}

// ---------------------------------------------------------------------
// 6. GỬI TỰ ĐỘNG
// ---------------------------------------------------------------------
export const REMIND_BEFORE_HOURS = 3 // nhắc hạn nộp khi còn <= 3 giờ
const REMIND_BEFORE_MS = REMIND_BEFORE_HOURS * 60 * 60 * 1000

// Người nhận tự động của 1 hồ sơ: học sinh + phụ huynh.
// Phụ huynh chỉ tính khi hồ sơ có phụ huynh (đã liên kết tài khoản, hoặc có tên / SĐT phụ huynh trong hồ sơ).
function autoRecipients(db, profile) {
  const list = [{ recipientType: 'student', ...studentContact(db, profile) }]
  const hasParent =
    db.parentLinks.some((l) => l.studentId === profile.id) || profile.parentName || profile.parentPhone
  if (hasParent) list.push({ recipientType: 'parent', ...parentContact(db, profile) })
  return list
}

// Gửi tự động 1 thông báo theo mẫu cho các hồ sơ (học sinh + phụ huynh).
// Người không có SĐT: không gửi, vẫn ghi lịch sử với trạng thái "Không có SĐT".
// Trả về { db, sent, noPhone }
export function autoSendZalo(db, { classItem, template, target, profiles }) {
  const tutor = db.users.find((u) => u.id === classItem.tutorId)
  const records = []
  profiles.forEach((profile) => {
    autoRecipients(db, profile).forEach((r) => {
      records.push(
        makeZaloRecord({
          tutorId: classItem.tutorId,
          classId: classItem.id,
          template,
          toName: r.name,
          toPhone: r.phone,
          recipientType: r.recipientType,
          content: buildTemplateMessage(db, { template, classItem, target, profile, recipientType: r.recipientType, tutorName: tutor?.fullName }),
          mode: 'auto',
          status: r.phone ? 'sent' : 'no_phone',
        })
      )
    })
  })
  const sent = records.filter((r) => r.status === 'sent').length
  return {
    db: { ...db, zaloMessages: [...(db.zaloMessages || []), ...records] },
    sent,
    noPhone: records.length - sent,
  }
}

// Toast gộp: "<thông báo thành công>. Đã gửi Zalo tới <n> người[, <m> người không có SĐT]."
// result = null (không gửi) -> chỉ thông báo thành công
export function withZaloSummary(message, result) {
  if (!result) return message
  const extra = result.noPhone > 0 ? `, ${result.noPhone} người không có SĐT` : ''
  return `${message}. Đã gửi Zalo tới ${result.sent} người${extra}.`
}

// Nhắc hạn nộp tự động: bài đã giao, còn <= 3 giờ tới hạn (chưa quá hạn), học sinh CHƯA NỘP.
// - Bài được giao khi đã còn dưới 3 giờ tới hạn: không nhắc.
// - Mỗi học sinh chỉ nhắc 1 lần cho mỗi bài (cờ trong bảng deadlineReminders).
// - Lớp đã kết thúc: không nhắc.
// Trả về { db, count } (count = số học sinh vừa được nhắc; 0 thì db giữ nguyên)
export function runDeadlineReminders(db, nowMs = Date.now()) {
  let next = db
  let count = 0
  db.assignments.forEach((a) => {
    if (a.status !== 'assigned' || !a.dueAt) return
    const due = dueMs(a)
    const left = due - nowMs
    if (left <= 0 || left > REMIND_BEFORE_MS) return
    const assignedMs = new Date(a.assignedAt || a.createdAt).getTime()
    if (due - assignedMs < REMIND_BEFORE_MS) return
    const classItem = db.classes.find((c) => c.id === a.classId)
    if (!classItem || classItem.status !== 'active') return

    const flags = next.deadlineReminders || []
    const profiles = db.studentProfiles
      .filter((p) => a.studentIds.includes(p.id))
      .filter((p) => !flags.some((f) => f.assignmentId === a.id && f.studentId === p.id))
      .filter((p) => studentStatus(a, getSubmission(db, a.id, p.id)) === 'todo')
    if (profiles.length === 0) return

    const result = autoSendZalo(next, { classItem, template: 'deadline_auto', target: { assignment: a }, profiles })
    const newFlags = profiles.map((p) => ({ assignmentId: a.id, studentId: p.id, sentAt: nowLocal() }))
    next = { ...result.db, deadlineReminders: [...flags, ...newFlags] }
    count += profiles.length
  })
  return { db: next, count }
}
