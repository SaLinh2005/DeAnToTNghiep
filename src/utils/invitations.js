// =====================================================================
// LỜI MỜI LIÊN KẾT (UC5 – Tạo lời mời, UC2 – Xác nhận liên kết)
// Lời mời có 2 loại:
//   'join_class'  : gia sư mời tài khoản học sinh vào lớp (gắn với 1 hồ sơ + 1 lớp)
//   'link_parent' : gia sư mời tài khoản phụ huynh liên kết với 1 hồ sơ học sinh
// Không có chức năng thu hồi lời mời.
// =====================================================================
import { findUserByLogin } from './auth'
import { todayISO } from './format'

export const INVITATION_TYPE_LABEL = {
  join_class: 'Mời vào lớp',
  link_parent: 'Mời liên kết phụ huynh',
}

export const INVITATION_STATUS_BADGE = {
  pending: { color: 'yellow', label: 'Đang chờ' },
  accepted: { color: 'green', label: 'Đã xác nhận' },
  rejected: { color: 'gray', label: 'Đã từ chối' },
}

// Kiểm tra trước khi gửi lời mời. Trả về { user } nếu hợp lệ, hoặc { error }.
//   type: 'join_class' | 'link_parent'
//   target: tài khoản người được mời (đã tìm sẵn), hoặc null nếu chưa tìm thấy
//   profile: hồ sơ học sinh; classId: lớp (chỉ với join_class)
export function checkInvitationTarget(db, { type, target, tutorId, profile, classId }) {
  if (!target) return { error: 'Không tìm thấy tài khoản với tên đăng nhập/SĐT này.' }
  if (target.isAdmin) return { error: 'Không thể gửi lời mời tới tài khoản quản trị viên.' }
  if (target.status === 'locked') return { error: 'Tài khoản này đã bị khóa, không thể gửi lời mời.' }
  if (target.id === tutorId) return { error: 'Bạn không thể gửi lời mời cho chính mình.' }

  if (type === 'join_class') {
    const samePending = db.invitations.some(
      (i) => i.type === 'join_class' && i.status === 'pending' &&
        i.studentId === profile.id && i.classId === classId && i.toUserId === target.id
    )
    if (samePending) return { error: 'Đã có lời mời đang chờ xác nhận gửi tới tài khoản này.' }

    // Tài khoản đã liên kết (hoặc đang được mời liên kết) với hồ sơ khác của cùng gia sư
    const otherProfile = db.studentProfiles.find(
      (p) =>
        p.tutorId === tutorId && p.id !== profile.id &&
        (p.userId === target.id ||
          db.invitations.some(
            (i) => i.type === 'join_class' && i.status === 'pending' && i.studentId === p.id && i.toUserId === target.id
          ))
    )
    if (otherProfile) {
      return { error: `Tài khoản này đã liên kết với hồ sơ học sinh khác của bạn (${otherProfile.fullName}).` }
    }
  }

  if (type === 'link_parent') {
    if (profile.userId === target.id) return { error: 'Tài khoản này chính là học sinh của hồ sơ này.' }
    const linked = db.parentLinks.some((l) => l.studentId === profile.id && l.parentUserId === target.id)
    if (linked) return { error: 'Tài khoản này đã liên kết phụ huynh với học sinh này rồi.' }
    const samePending = db.invitations.some(
      (i) => i.type === 'link_parent' && i.status === 'pending' && i.studentId === profile.id && i.toUserId === target.id
    )
    if (samePending) return { error: 'Đã có lời mời đang chờ xác nhận gửi tới tài khoản này.' }
  }

  return { user: target }
}

// Tìm tài khoản theo ô nhập "Tên đăng nhập hoặc SĐT" rồi kiểm tra
export function checkInvitationInput(db, { type, identifier, tutorId, profile, classId }) {
  const target = findUserByLogin(db.users, identifier)
  return checkInvitationTarget(db, { type, target, tutorId, profile, classId })
}

// Tạo 1 lời mời mới (chưa lưu vào db)
let counter = 0
export function createInvitation({ type, tutorId, studentId, classId, toUserId }) {
  counter += 1
  return {
    id: `i${Date.now()}_${counter}`,
    type,
    tutorId,
    studentId,
    classId: type === 'join_class' ? classId : null,
    toUserId,
    status: 'pending',
    createdAt: todayISO(),
  }
}

// Kiểm tra lời mời còn xác nhận được không (dữ liệu có thể đã thay đổi sau khi gửi).
// Trả về câu báo lỗi, hoặc '' nếu hợp lệ.
export function checkInvitationStillValid(db, invitation) {
  const profile = db.studentProfiles.find((p) => p.id === invitation.studentId)
  if (!profile) return 'Lời mời không còn hiệu lực. Vui lòng liên hệ gia sư.'

  if (invitation.type === 'join_class') {
    const member = db.classMembers.find(
      (m) => m.classId === invitation.classId && m.studentId === profile.id
    )
    // Học sinh đã bị gỡ khỏi lớp, hoặc hồ sơ đã liên kết với tài khoản khác
    const linkedToOther = profile.userId && profile.userId !== invitation.toUserId
    // Tài khoản đã liên kết với hồ sơ khác của cùng gia sư
    const hasOtherProfile = db.studentProfiles.some(
      (p) => p.tutorId === profile.tutorId && p.id !== profile.id && p.userId === invitation.toUserId
    )
    if (!member || member.status !== 'active' || linkedToOther || hasOtherProfile) {
      return 'Lời mời không còn hiệu lực. Vui lòng liên hệ gia sư.'
    }
  }
  return ''
}

// Xác nhận lời mời -> trả về db mới
export function acceptInvitation(db, invitation) {
  const invitations = db.invitations.map((i) =>
    i.id === invitation.id ? { ...i, status: 'accepted' } : i
  )

  if (invitation.type === 'join_class') {
    return {
      ...db,
      invitations,
      // Gắn hồ sơ học sinh với tài khoản (nếu hồ sơ chưa liên kết)
      studentProfiles: db.studentProfiles.map((p) =>
        p.id === invitation.studentId && !p.userId ? { ...p, userId: invitation.toUserId } : p
      ),
      // Chỉ xác nhận ĐÚNG lớp trong lời mời, không tự xác nhận các lớp khác
      classMembers: db.classMembers.map((m) =>
        m.classId === invitation.classId && m.studentId === invitation.studentId ? { ...m, confirmed: true } : m
      ),
    }
  }

  // link_parent: thêm liên kết phụ huynh (nếu chưa có)
  const exists = db.parentLinks.some(
    (l) => l.studentId === invitation.studentId && l.parentUserId === invitation.toUserId
  )
  const newLink = {
    id: `l${Date.now()}`,
    studentId: invitation.studentId,
    parentUserId: invitation.toUserId,
    linkedAt: todayISO(),
  }
  return {
    ...db,
    invitations,
    parentLinks: exists ? db.parentLinks : [...db.parentLinks, newLink],
  }
}

// Nội dung tin Zalo báo có lời mời
export function buildInvitationZaloContent({ type, tutorName, className, studentName }) {
  if (type === 'join_class') {
    return `[Sổ Gia Sư] Gia sư ${tutorName} mời bạn tham gia lớp "${className}". Vui lòng đăng nhập Sổ Gia Sư, vào mục "Lời mời liên kết" để xác nhận.`
  }
  return `[Sổ Gia Sư] Gia sư ${tutorName} mời bạn liên kết phụ huynh với học sinh ${studentName}. Vui lòng đăng nhập Sổ Gia Sư, vào mục "Lời mời liên kết" để xác nhận.`
}

// Lời nhắn để gia sư sao chép, gửi qua Messenger / SMS... (khi không dùng Zalo)
// link: đường dẫn tới trang "Lời mời liên kết", vd http://localhost:5173/loi-moi
export function buildInvitationCopyText({ type, tutorName, className, studentName, link }) {
  if (type === 'join_class') {
    return `[Sổ Gia Sư] Gia sư ${tutorName} mời bạn tham gia lớp "${className}". Đăng nhập tại: ${link} để xác nhận.`
  }
  return `[Sổ Gia Sư] Gia sư ${tutorName} mời bạn liên kết phụ huynh với học sinh ${studentName}. Đăng nhập tại: ${link} để xác nhận.`
}
