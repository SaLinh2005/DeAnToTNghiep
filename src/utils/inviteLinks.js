// =====================================================================
// LINK LIÊN KẾT (UC5 – 5.4 Tạo link liên kết, UC2 – Xác nhận liên kết)
// 2 loại link, đều thuộc 1 hồ sơ học sinh (đã bỏ link lớp):
//   'profile' : link hồ sơ – gắn tài khoản vào đúng 1 hồ sơ chưa liên kết
//   'parent'  : link phụ huynh – liên kết phụ huynh với 1 hồ sơ
// Học sinh vào lớp: gia sư thêm hồ sơ vào lớp rồi chia sẻ link hồ sơ.
// Mỗi hồ sơ chỉ có 1 link mỗi loại, dùng nhiều lần, không hết hạn, KHÔNG tạo lại.
// =====================================================================
import { todayISO } from './format'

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

// Đường dẫn đầy đủ của link, vd http://localhost:5173/lien-ket/q8d4s1ga
export function linkUrl(code) {
  return `${window.location.origin}/lien-ket/${code}`
}

// Link đang dùng được của 1 hồ sơ (type 'profile' | 'parent', targetId = studentId)
export function getActiveLink(db, type, targetId) {
  return db.inviteLinks.find((l) => l.type === type && l.active && l.studentId === targetId)
}

// Tạo link cho 1 hồ sơ (gọi khi tạo hồ sơ). Trả về db mới.
let counter = 0
export function createLink(db, { type, tutorId, studentId }) {
  counter += 1
  const newLink = {
    id: `k${Date.now()}_${counter}`,
    code: generateCode(db),
    type,
    tutorId,
    classId: null,
    studentId,
    active: true,
    createdAt: todayISO(),
  }
  return {
    ...db,
    inviteLinks: [...db.inviteLinks, newLink],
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
// Trả về { link, profile, tutor } nếu link còn hiệu lực, hoặc { error }.
// Mã không tồn tại, link đã tắt, hoặc link lớp cũ (đã bỏ) -> link không hợp lệ.
// ---------------------------------------------------------------------
export function findLinkInfo(db, code) {
  const link = db.inviteLinks.find((l) => l.code === code)
  if (!link || !link.active) return { error: INVALID_LINK_MESSAGE }
  if (link.type !== 'profile' && link.type !== 'parent') return { error: INVALID_LINK_MESSAGE }

  const tutor = db.users.find((u) => u.id === link.tutorId)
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
  const { link, profile } = info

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
  const { link, profile } = info
  const today = todayISO()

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
// GỠ LIÊN KẾT (UC 5.5 – 23/11/2026): gia sư gỡ tài khoản liên kết nhầm khỏi hồ sơ.
// Chỉ bỏ liên kết, dữ liệu học tập của hồ sơ (điểm danh, bài nộp, nhận xét, học phí) giữ nguyên.
// ---------------------------------------------------------------------

// Gỡ tài khoản học sinh khỏi hồ sơ.
// Mỗi hồ sơ chỉ có 1 link hồ sơ: GIỮ đúng link đó, ĐỔI MÃ MỚI rồi bật lại
// -> người liên kết nhầm còn giữ link cũ thì mở ra báo "Link không hợp lệ...".
export function unlinkStudentAccount(db, profile) {
  const next = {
    ...db,
    studentProfiles: db.studentProfiles.map((p) => (p.id === profile.id ? { ...p, userId: null } : p)),
  }
  const oldLink = db.inviteLinks.find((l) => l.type === 'profile' && l.studentId === profile.id)
  if (!oldLink) {
    // hồ sơ chưa từng có link hồ sơ (dữ liệu mẫu cũ) -> tạo 1 link
    return createLink(next, { type: 'profile', tutorId: profile.tutorId, studentId: profile.id })
  }
  const newCode = generateCode(db)
  return {
    ...next,
    inviteLinks: db.inviteLinks.map((l) => (l.id === oldLink.id ? { ...l, code: newCode, active: true } : l)),
  }
}

// Gỡ 1 phụ huynh đã liên kết khỏi hồ sơ (xóa dòng parentLinks)
export function unlinkParent(db, parentLinkId) {
  return { ...db, parentLinks: db.parentLinks.filter((l) => l.id !== parentLinkId) }
}
