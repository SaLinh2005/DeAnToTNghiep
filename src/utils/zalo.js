// =====================================================================
// GỬI THÔNG BÁO QUA ZALO (UC16 – mô phỏng, một chiều, không chat)
// =====================================================================

// Tạo bản ghi tin nhắn Zalo đã gửi (lưu vào bảng zaloMessages)
//   toPhone: SĐT người nhận; toName: tên người nhận nếu biết (có thể null)
//   type: 'class_link' | 'profile_link' | 'parent_link' | 'session_cancelled' | 'session_comment' | ...
//         | 'assignment' (giao bài tập) | 'assignment_reminder' (nhắc nộp bài) – GĐ5d
export function createZaloMessage({ tutorId, toPhone, toName = null, type, content }) {
  return {
    id: `z${Date.now()}`,
    tutorId,
    toPhone,
    toName,
    type,
    content,
    sentAt: new Date().toISOString(),
  }
}

// Gợi ý SĐT nhận Zalo cho 1 hoặc nhiều hồ sơ học sinh (dùng cho dời/hủy/bù buổi, nhận xét):
//   - SĐT học sinh: SĐT ghi trong hồ sơ, không có thì SĐT của tài khoản học sinh đã liên kết
//   - SĐT phụ huynh: SĐT phụ huynh ghi trong hồ sơ + SĐT các tài khoản phụ huynh đã liên kết
// Kết quả: [{ label, name, phone }] (không trùng SĐT)
export function phoneSuggestionsForProfiles(db, profiles) {
  const list = []
  const add = (label, name, phone) => {
    if (phone && !list.some((s) => s.phone === phone)) list.push({ label, name, phone })
  }
  profiles.forEach((profile) => {
    const studentUser = db.users.find((u) => u.id === profile.userId)
    add('Học sinh', profile.fullName, profile.phone || studentUser?.phone)
    add('Phụ huynh', profile.parentName || `PH ${profile.fullName}`, profile.parentPhone)
    db.parentLinks
      .filter((l) => l.studentId === profile.id)
      .forEach((l) => {
        const parent = db.users.find((u) => u.id === l.parentUserId)
        if (parent) add('Phụ huynh', parent.fullName, parent.phone)
      })
  })
  return list
}
