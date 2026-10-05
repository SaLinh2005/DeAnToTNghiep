// =====================================================================
// DỮ LIỆU DEMO HỌC PHÍ THEO NGÀY HIỆN TẠI (02/10/2026)
// Dữ liệu mẫu cố định chỉ có buổi học tới cuối tháng 9/2026 -> sang tháng sau trang Học phí gần như toàn 0đ.
// Mỗi khi nạp / đặt lại dữ liệu mẫu, hàm này tự bổ sung theo NGÀY HÔM NAY:
//   1. Điểm danh mọi buổi theo lịch cố định đã qua (trước hôm nay) mà chưa điểm danh, của các lớp đang dạy
//      (hầu hết Có mặt, thỉnh thoảng Vắng có phép / Vắng không phép – cố định theo ngày + học sinh, không ngẫu nhiên).
//   2. Chốt học phí THÁNG TRƯỚC cho các lớp (trừ lớp Tiếng Anh 7 – c6 – để gia sư tự bấm chốt khi demo)
//      và ghi nhận thanh toán: em đầu danh sách đóng đủ, em thứ hai đóng một phần, các em còn lại chưa đóng
//      -> có học sinh còn nợ để demo nút "Gửi qua Zalo".
//   Lớp của cô Trang (c7-c10): chốt mọi tháng đã qua, tháng cũ đã đóng đủ.
//   Tháng hiện tại để Tạm tính.
// =====================================================================
import { todayISO } from '../utils/format'
import { listClassSessions, getAttendanceMap, saveAttendance, updateSession } from '../utils/sessions'
import { currentMonth, shiftMonth, closeClassMonth, listClassMonthFees } from '../utils/fee'

// Nội dung đã dạy ghi cho các buổi tự sinh
const TOPICS = {
  c1: 'Luyện đề ôn thi vào 10.',
  c2: 'Ôn tập và luyện bài tập Toán 6.',
  c3: 'Luyện kỹ năng IELTS theo chủ đề.',
  c4: 'Ôn tập và làm bài tập Hóa 10.',
  c6: 'Từ vựng và ngữ pháp Tiếng Anh 7.',
}

// Lớp KHÔNG chốt sẵn tháng trước (để demo bấm "Chốt học phí tháng")
const LEAVE_OPEN = ['c6']
// Lớp của tài khoản demo 3 vai trò (cô Trang – u13): chốt đủ mọi tháng đã qua
const FULL_HISTORY = ['c7', 'c8', 'c9', 'c10']

// Trạng thái điểm danh cố định theo ngày + học sinh: ~1/10 Vắng có phép, ~1/15 Vắng không phép
function demoStatus(date, studentId) {
  const text = `${date}${studentId}`
  let hash = 0
  for (let i = 0; i < text.length; i += 1) hash = (hash * 31 + text.charCodeAt(i)) % 1000
  if (hash % 10 === 0) return 'excused'
  if (hash % 15 === 1) return 'unexcused'
  return 'present'
}

let paymentCount = 0

export function withFeeDemo(data) {
  let db = data
  const today = todayISO()

  // ----- 1. Điểm danh các buổi đã qua -----
  db.classes
    .filter((c) => c.status === 'active')
    .forEach((classItem) => {
      listClassSessions(db, classItem, classItem.startDate, today).forEach((session) => {
        if (session.date >= today || session.status === 'cancelled') return
        if (Object.keys(getAttendanceMap(db, session.id)).length > 0) return // đã điểm danh
        const members = db.classMembers.filter(
          (m) => m.classId === classItem.id && m.status === 'active' && m.joinedAt <= session.date
        )
        if (members.length === 0) return
        const statusMap = {}
        members.forEach((m) => (statusMap[m.studentId] = demoStatus(session.date, m.studentId)))
        const saved = saveAttendance(db, session, statusMap)
        db = saved.db
        if (!saved.session.content) db = updateSession(db, saved.session, { content: TOPICS[classItem.id] || null }).db
      })
    })

  // ----- 2. Chốt học phí + thanh toán mẫu -----
  // Lớp thường: chỉ chốt tháng trước. Lớp của tài khoản demo 3 vai trò (FULL_HISTORY): chốt mọi tháng từ khi mở lớp,
  // các tháng cũ đã đóng đủ hết; tháng trước: em đầu đóng đủ, em thứ hai đóng một phần, còn lại chưa đóng.
  const lastMonth = shiftMonth(currentMonth(), -1)
  db.classes
    .filter((c) => c.status === 'active' && !LEAVE_OPEN.includes(c.id))
    .forEach((classItem) => {
      const months = []
      const firstMonth = FULL_HISTORY.includes(classItem.id) ? classItem.startDate.slice(0, 7) : lastMonth
      for (let m = firstMonth; m <= lastMonth; m = shiftMonth(m, 1)) months.push(m)
      months.forEach((month) => {
        db = closeClassMonth(db, classItem, month)
        // Ngày đóng: mùng 1 tháng sau (không sau hôm nay)
        const nextFirst = `${shiftMonth(month, 1)}-01`
        const paidAt = nextFirst <= today ? nextFirst : today
        const rows = listClassMonthFees(db, classItem, month).filter((r) => r.fee.closed && r.fee.totalAmount > 0)
        rows.forEach((row, index) => {
          if (row.fee.payments.length > 0) return // đã có khoản thu
          let amount = row.fee.remaining // tháng cũ: đóng đủ
          if (month === lastMonth) {
            if (index > 1) return // từ em thứ 3: chưa đóng
            if (index === 1) amount = Math.round(row.fee.remaining / 2 / 10000) * 10000 // đóng khoảng một nửa
          }
          if (amount <= 0) return
          paymentCount += 1
          const full = amount === row.fee.remaining
          db = {
            ...db,
            payments: [
              ...db.payments,
              {
                id: `pm_demo_${paymentCount}`, classId: classItem.id, studentId: row.member.studentId, month, amount,
                paidAt, method: full ? 'transfer' : 'cash', note: full ? 'Phụ huynh chuyển khoản' : 'Đóng trước một phần', createdAt: paidAt,
              },
            ],
          }
        })
      })
    })
  return db
}
