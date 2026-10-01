// =====================================================================
// GỬI THÔNG BÁO QUA ZALO THEO MẪU (GĐ5g – UC16) – CHỈ MÔ PHỎNG, MỘT CHIỀU, không chat.
//
// 6 mẫu (template) và "đối tượng" (target) tương ứng:
//   schedule            Thay đổi lịch học  -> { session } (buổi đã dời / hủy / học bù)
//   assignment          Giao bài tập       -> { assignment }
//   assignment_reminder Nhắc nộp bài       -> { assignment }
//   fee_reminder        Nhắc học phí       -> { month } (tháng đã chốt còn nợ)
//   comment             Gửi nhận xét       -> { kind: 'session', comment, session } | { kind: 'period', comment }
//   link                Link liên kết      -> { linkType: 'class' | 'profile' | 'parent' }
//
// Mỗi người nhận lưu 1 dòng zaloMessages:
//   { id, tutorId, classId, template, toName, toPhone, recipientType: 'student' | 'parent', content, sentAt }
// =====================================================================
import { formatMoney, formatSchedule } from './format'
import { nowLocal, formatDateTime } from './dates'
import { formatSessionTime, isMoved } from './sessions'
import { ASSIGNMENT_TYPES, formatDue, getSubmission, studentStatus, isExpired } from './assignments'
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
  class: 'Link tham gia lớp (cho học sinh mới)',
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
function activeProfiles(db, classId) {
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

  // Link liên kết: link lớp chỉ khi lớp đang dạy
  return Object.entries(LINK_TYPES)
    .filter(([linkType]) => linkType !== 'class' || classItem.status === 'active')
    .map(([linkType, label]) => ({ key: linkType, label, target: { linkType } }))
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
  // Link: lớp -> không có sẵn người nhận (học sinh mới, nhập SĐT khác); hồ sơ -> hồ sơ chưa liên kết tài khoản còn link;
  // phụ huynh -> mọi học sinh đang trong lớp có link phụ huynh
  if (target.linkType === 'class') return []
  return activeProfiles(db, classItem.id).filter(
    (p) => (target.linkType === 'parent' || !p.userId) && getActiveLink(db, target.linkType, p.id)
  )
}

// ---------------------------------------------------------------------
// 4. NỘI DUNG TIN NHẮN (điền thông tin thật)
// profile: học sinh liên quan (null khi gửi link lớp cho SĐT khác)
// ---------------------------------------------------------------------
// Bỏ dấu chấm / khoảng trắng cuối câu để không bị lặp dấu chấm khi ghép câu
function sentence(text) {
  return `${text.trim().replace(/[.\s]+$/, '')}.`
}

function templateBody(db, { template, classItem, target, profile, tutorName }) {
  const className = classItem ? `lớp "${classItem.name}"` : ''
  const online = classItem?.onlineLink ? ` Link học online: ${classItem.onlineLink}` : ''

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
  if (target.linkType === 'class') {
    const link = getActiveLink(db, 'class', classItem.id)
    return `gia sư ${tutorName} mời bạn tham gia ${className} (${[classItem.subject, formatSchedule(classItem.schedule)].filter(Boolean).join(', ')}). Bấm link để đăng nhập và xác nhận: ${link ? linkUrl(link.code) : '(chưa có link)'}`
  }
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
export function makeZaloRecord({ tutorId, classId, template, toName, toPhone, recipientType, content }) {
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
  }
}

// Thời gian gửi: tin mới 'YYYY-MM-DDTHH:mm', tin cũ dạng ISO đầy đủ
export function formatSentAt(value) {
  return formatDateTime(value.slice(0, 16))
}
