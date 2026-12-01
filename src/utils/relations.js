// Xác định các mối quan hệ của 1 tài khoản để hiện menu và kiểm tra quyền.
// Không có "vai trò cố định": quyền được suy ra từ dữ liệu thật.
//   tutor   = MỌI tài khoản người dùng thường (14/11/2026: ai đăng ký cũng là gia sư – menu Dạy học luôn hiện; trước đó: đã tạo ≥ 1 lớp)
//   student = có hồ sơ học sinh đã liên kết với tài khoản (userId) và đang ở trong ít nhất 1 lớp
//   parent  = đã xác nhận liên kết với ít nhất 1 học sinh
export function getRelations(db, userId) {
  if (!userId) return { tutor: false, student: false, parent: false }

  const user = db.users.find((u) => u.id === userId)
  // 19/11/2026: tài khoản Admin không dạy / học / làm phụ huynh
  if (!user || user.isAdmin) return { tutor: false, student: false, parent: false }
  const tutor = true // mọi tài khoản người dùng thường đều là gia sư

  const myProfileIds = db.studentProfiles
    .filter((p) => p.userId === userId)
    .map((p) => p.id)
  const student = db.classMembers.some((m) => myProfileIds.includes(m.studentId) && m.status === 'active')

  const parent = db.parentLinks.some((l) => l.parentUserId === userId)

  return { tutor, student, parent }
}

// Danh sách con của 1 phụ huynh (dùng cho "Con của tôi" ở GĐ5c).
// - Các hồ sơ gắn cùng 1 tài khoản học sinh (userId) gộp thành 1 con
//   (vd 1 học sinh học 2 gia sư khác nhau -> 2 hồ sơ nhưng chỉ là 1 con).
// - Hồ sơ chưa có tài khoản thì mỗi hồ sơ là 1 con.
// Kết quả: [{ key, userId, fullName, profiles: [hồ sơ...] }]
export function getChildren(db, parentUserId) {
  const profileIds = db.parentLinks.filter((l) => l.parentUserId === parentUserId).map((l) => l.studentId)
  const profiles = db.studentProfiles.filter((p) => profileIds.includes(p.id))

  const children = []
  profiles.forEach((profile) => {
    if (profile.userId) {
      const existing = children.find((c) => c.userId === profile.userId)
      if (existing) {
        existing.profiles.push(profile)
        return
      }
      const account = db.users.find((u) => u.id === profile.userId)
      children.push({
        key: `user-${profile.userId}`,
        userId: profile.userId,
        fullName: account ? account.fullName : profile.fullName,
        profiles: [profile],
      })
    } else {
      children.push({ key: `profile-${profile.id}`, userId: null, fullName: profile.fullName, profiles: [profile] })
    }
  })
  return children
}

// Các lớp mà 1 nhóm hồ sơ đang học (học sinh chưa bị gỡ khỏi lớp).
// Kết quả: [{ classItem, profile }] – dùng cho "Học tập" (hồ sơ của chính mình) và "Con của tôi" (hồ sơ của con)
export function getMembershipsOfProfiles(db, profiles) {
  const result = []
  profiles.forEach((profile) => {
    db.classMembers
      .filter((m) => m.studentId === profile.id && m.status === 'active')
      .forEach((m) => {
        const classItem = db.classes.find((c) => c.id === m.classId)
        if (classItem) result.push({ classItem, profile })
      })
  })
  return result
}

// Các lớp đang học của tài khoản học sinh
export function getMyMemberships(db, userId) {
  return getMembershipsOfProfiles(db, db.studentProfiles.filter((p) => p.userId === userId))
}
