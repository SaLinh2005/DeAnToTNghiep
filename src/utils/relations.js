// Xác định các mối quan hệ của 1 tài khoản để hiện menu và kiểm tra quyền.
// Không có "vai trò cố định": quyền được suy ra từ dữ liệu thật.
//   tutor   = đã tạo ít nhất 1 lớp
//   student = đã xác nhận tham gia ít nhất 1 lớp
//   parent  = đã xác nhận liên kết với ít nhất 1 học sinh
export function getRelations(db, userId) {
  if (!userId) return { tutor: false, student: false, parent: false }

  const tutor = db.classes.some((c) => c.tutorId === userId)

  const myProfileIds = db.studentProfiles
    .filter((p) => p.userId === userId)
    .map((p) => p.id)
  const student = db.classMembers.some(
    (m) => myProfileIds.includes(m.studentId) && m.confirmed && m.status === 'active'
  )

  const parent = db.parentLinks.some((l) => l.parentUserId === userId)

  return { tutor, student, parent }
}

// Đếm số lời mời đang chờ của 1 tài khoản
export function countPendingInvitations(db, userId) {
  return db.invitations.filter((i) => i.toUserId === userId && i.status === 'pending').length
}
