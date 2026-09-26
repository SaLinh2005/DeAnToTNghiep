// =====================================================================
// LINK LIÊN KẾT (UC5 – 5.4 Tạo link liên kết, UC2 – Xác nhận liên kết)
// 3 loại link:
//   'class'   : link lớp – dùng chung cho học sinh mới vào lớp
//   'profile' : link hồ sơ – gắn tài khoản vào đúng 1 hồ sơ chưa liên kết
//   'parent'  : link phụ huynh – liên kết phụ huynh với 1 hồ sơ
// Link dùng nhiều lần, không hết hạn. "Tạo link mới" -> link cũ mất hiệu lực.
// =====================================================================
import { todayISO, formatSchedule } from './format'

export const INVALID_LINK_MESSAGE = 'Link không hợp lệ hoặc đã hết hiệu lực.'

// Tạo mã ngẫu nhiên 8 ký tự (chữ thường + số), không trùng mã đã có
export function generateCode(db) {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789'
  let code = ''
  do {
    code = ''
    for (let i = 0; i < 8; i++) code += chars[Math.floor(Math.random() * chars.length)]
  } while (db.inviteLinks.some((l) => l.code === code))
  return code
}

// Đường dẫn đầy đủ của link, vd http://localhost:5173/lien-ket/k7m2q9ta
export function linkUrl(code) {
  return `${window.location.origin}/lien-ket/${code}`
}

// Link đang dùng được của 1 lớp / 1 hồ sơ
//   type 'class'   -> targetId = classId
//   type 'profile' | 'parent' -> targetId = studentId
export function getActiveLink(db, type, targetId) {
  return db.inviteLinks.find(
    (l) => l.type === type && l.active && (type === 'class' ? l.classId === targetId : l.studentId === targetId)
  )
}

// Tạo link mới (link cũ cùng loại, cùng lớp/hồ sơ bị tắt). Trả về db mới.
let counter = 0
export function createLink(db, { type, tutorId, classId = null, studentId = null }) {
  const isSameTarget = (l) =>
    l.type === type && (type === 'class' ? l.classId === classId : l.studentId === studentId)
  counter += 1
  const newLink = {
    id: `k${Date.now()}_${counter}`,
    code: generateCode(db),
    type,
    tutorId,
    classId: type === 'class' ? classId : null,
    studentId: type === 'class' ? null : studentId,
    active: true,
    createdAt: todayISO(),
  }
  return {
    ...db,
    inviteLinks: [...db.inviteLinks.map((l) => (isSameTarget(l) ? { ...l, active: false } : l)), newLink],
  }
}

// Tạo hồ sơ học sinh mới kèm link hồ sơ + link phụ huynh. Trả về { db, profile }.
export function addProfileWithLinks(db, profile) {
  let next = { ...db, studentProfiles: [...db.studentProfiles, profile] }
  if (!profile.userId) {
    next = createLink(next, { type: 'profile', tutorId: profile.tutorId, studentId: profile.id })
  }
  next = createLink(next, { type: 'parent', tutorId: profile.tutorId, studentId: profile.id })
  return { db: next, profile }
}

// ---------------------------------------------------------------------
// KIỂM TRA LINK khi người dùng mở /lien-ket/:code
// Trả về { link, classItem, profile, tutor } nếu link còn hiệu lực, hoặc { error }.
// ---------------------------------------------------------------------
export function findLinkInfo(db, code) {
  const link = db.inviteLinks.find((l) => l.code === code)
  if (!link || !link.active) return { error: INVALID_LINK_MESSAGE }

  const tutor = db.users.find((u) => u.id === link.tutorId)
  if (link.type === 'class') {
    const classItem = db.classes.find((c) => c.id === link.classId)
    // Lớp đã kết thúc -> link lớp không dùng được
    if (!classItem || classItem.status !== 'active') return { error: INVALID_LINK_MESSAGE }
    return { link, classItem, tutor }
  }

  const profile = db.studentProfiles.find((p) => p.id === link.studentId)
  if (!profile) return { error: INVALID_LINK_MESSAGE }
  return { link, profile, tutor }
}

// Hồ sơ của tài khoản với 1 gia sư (mỗi tài khoản chỉ gắn với tối đa 1 hồ sơ của mỗi gia sư)
export function findMyProfileWithTutor(db, userId, tutorId) {
  return db.studentProfiles.find((p) => p.tutorId === tutorId && p.userId === userId)
}

// Kiểm tra tài khoản có được xác nhận link không. Trả về câu báo lỗi hoặc ''.
export function checkCanConfirm(db, info, user) {
  const { link, classItem, profile } = info
  if (user.isAdmin) return 'Tài khoản quản trị viên không dùng được link liên kết.'

  if (link.type === 'class') {
    if (user.id === link.tutorId) return 'Bạn là gia sư của lớp này nên không thể tham gia bằng link.'
    const myProfile = findMyProfileWithTutor(db, user.id, link.tutorId)
    const isMember =
      myProfile &&
      db.classMembers.some((m) => m.classId === classItem.id && m.studentId === myProfile.id && m.status === 'active')
    if (isMember) return 'Bạn đã là học sinh của lớp này.'
    return ''
  }

  if (link.type === 'profile') {
    if (user.id === link.tutorId) return 'Bạn là gia sư tạo hồ sơ này nên không thể liên kết.'
    if (profile.userId === user.id) return 'Tài khoản của bạn đã liên kết với hồ sơ này rồi.'
    if (profile.userId) return 'Hồ sơ này đã được liên kết với tài khoản khác.'
    const other = findMyProfileWithTutor(db, user.id, link.tutorId)
    if (other) return `Tài khoản của bạn đã liên kết với hồ sơ học sinh khác của gia sư này (${other.fullName}).`
    return ''
  }

  // link.type === 'parent'
  if (profile.userId === user.id) return 'Bạn chính là học sinh của hồ sơ này nên không thể liên kết làm phụ huynh.'
  const linked = db.parentLinks.some((l) => l.studentId === profile.id && l.parentUserId === user.id)
  if (linked) return 'Bạn đã liên kết với học sinh này rồi.'
  return ''
}

// ---------------------------------------------------------------------
// XÁC NHẬN LINK -> trả về db mới
// ---------------------------------------------------------------------
export function confirmLink(db, info, user) {
  const { link, classItem, profile } = info
  const today = todayISO()

  if (link.type === 'class') {
    let next = db
    // Dùng lại hồ sơ đã có với gia sư này, chưa có thì tạo hồ sơ mới từ tài khoản
    let myProfile = findMyProfileWithTutor(db, user.id, link.tutorId)
    if (!myProfile) {
      myProfile = {
        id: `p${Date.now()}`,
        tutorId: link.tutorId,
        userId: user.id,
        fullName: user.fullName,
        birthYear: null,
        school: null,
        grade: null,
        phone: user.phone || null,
        parentName: null,
        parentPhone: null,
        note: null,
      }
      next = addProfileWithLinks(next, myProfile).db
    }
    // Đang bị gỡ khỏi lớp -> thêm lại; chưa từng ở trong lớp -> thêm mới
    const oldMember = next.classMembers.find((m) => m.classId === classItem.id && m.studentId === myProfile.id)
    const classMembers = oldMember
      ? next.classMembers.map((m) => (m.id === oldMember.id ? { ...m, status: 'active' } : m))
      : [
          ...next.classMembers,
          { id: `m${Date.now()}`, classId: classItem.id, studentId: myProfile.id, status: 'active', customFee: null, joinedAt: today },
        ]
    return { ...next, classMembers }
  }

  if (link.type === 'profile') {
    // Gắn tài khoản vào hồ sơ; link hồ sơ hết tác dụng nên tắt luôn
    return {
      ...db,
      studentProfiles: db.studentProfiles.map((p) => (p.id === profile.id ? { ...p, userId: user.id } : p)),
      inviteLinks: db.inviteLinks.map((l) => (l.id === link.id ? { ...l, active: false } : l)),
    }
  }

  // link.type === 'parent'
  const newParentLink = { id: `l${Date.now()}`, studentId: profile.id, parentUserId: user.id, linkedAt: today }
  return { ...db, parentLinks: [...db.parentLinks, newParentLink] }
}

// ---------------------------------------------------------------------
// NỘI DUNG TIN NHẮN kèm link (dùng khi Gửi qua Zalo)
// ---------------------------------------------------------------------
export const LINK_ZALO_TYPE = { class: 'class_link', profile: 'profile_link', parent: 'parent_link' }

export function buildLinkMessage({ type, tutorName, classItem, profile, url }) {
  if (type === 'class') {
    return `[Sổ Gia Sư] Gia sư ${tutorName} mời bạn tham gia lớp "${classItem.name}" (${classItem.subject}, ${formatSchedule(classItem.schedule)}). Bấm link để đăng nhập và xác nhận: ${url}`
  }
  if (type === 'profile') {
    return `[Sổ Gia Sư] Gia sư ${tutorName} mời bạn liên kết tài khoản với hồ sơ học sinh ${profile.fullName}. Bấm link để đăng nhập và xác nhận: ${url}`
  }
  return `[Sổ Gia Sư] Gia sư ${tutorName} mời phụ huynh liên kết để theo dõi việc học của ${profile.fullName}. Bấm link để đăng nhập và xác nhận: ${url}`
}
