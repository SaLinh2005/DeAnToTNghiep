// =====================================================================
// TRANG CHỦ (GĐ4 – Dashboard): gom số liệu cho khối Dạy học.
// 25/10/2026: Trang chủ CHỈ dành cho gia sư – bỏ khối Học tập / Con của tôi (learningDashboard, childDashboard, upcomingSessions).
// KHÔNG tự tính lại kiểu khác: mọi số dùng chung hàm của các trang chi tiết
// (sessions.js, assignments.js, fee.js, report.js, relations.js) để số liệu luôn khớp.
// =====================================================================
import { todayISO } from './format'
import { addDays, monthRange, nowLocal } from './dates'
import { listSessionsForClasses, getAttendanceMap, hasAttendance } from './sessions'
import { countSubmissions } from './assignments'
import { listStudentFees, listClassOpenPeriods, closingReminder } from './fee'
import { attendanceReport, feeReport, monthsBetween } from './report'

// Thời điểm hiện tại 'HH:mm'
function nowTime() {
  return nowLocal().slice(11, 16)
}

// Buổi đã kết thúc chưa (ngày trước hôm nay, hoặc hôm nay và đã qua giờ kết thúc)
function isPast(session, today) {
  return session.date < today || (session.date === today && session.end <= nowTime())
}

// Còn nợ học phí của 1 học sinh ở 1 lớp: cộng các tháng ĐÃ CHỐT còn nợ (tháng tạm tính chưa phải nợ) – như trang Học phí
function closedDebt(db, classItem, member) {
  return listStudentFees(db, classItem, member)
    .filter((fee) => fee.closed && fee.remaining > 0)
    .reduce((sum, fee) => sum + fee.remaining, 0)
}

// Phạm vi "tháng này" giống bộ lọc mặc định của trang Báo cáo
function thisMonthScope(classes, studentId = '') {
  const { from, to } = monthRange(todayISO())
  return { classes, studentId, from, to, months: monthsBetween(from, to) }
}

// ---------------------------------------------------------------------
// 1. KHỐI DẠY HỌC
// ---------------------------------------------------------------------
export function tutorDashboard(db, tutorId) {
  const today = todayISO()
  const classes = db.classes.filter((c) => c.tutorId === tutorId)
  const activeClasses = classes.filter((c) => c.status === 'active')

  // Lịch dạy hôm nay + số buổi ngày mai (buổi chưa hủy)
  const todaySessions = listSessionsForClasses(db, classes, today, today).map((session) => {
    const statuses = Object.values(getAttendanceMap(db, session.id))
    return { session, classItem: classes.find((c) => c.id === session.classId), attended: statuses.length, present: statuses.filter((s) => s === 'present').length }
  })
  const tomorrowCount = listSessionsForClasses(db, classes, addDays(today, 1), addDays(today, 1)).filter((s) => s.status !== 'cancelled').length

  // Việc cần làm 1: buổi đã qua chưa điểm danh (lớp đang dạy, buổi chưa hủy, từ ngày bắt đầu lớp) – mới nhất trước
  const unmarkedSessions = activeClasses
    .flatMap((c) => listSessionsForClasses(db, [c], c.startDate, today).map((session) => ({ session, classItem: c })))
    .filter(({ session }) => session.status !== 'cancelled' && isPast(session, today) && !hasAttendance(db, session.id))
    .sort((a, b) => b.session.date.localeCompare(a.session.date) || b.session.start.localeCompare(a.session.start))

  // Việc cần làm 2: bài nộp chờ chấm (như cột "Chờ chấm" của danh sách bài tập)
  const pendingAssignments = db.assignments
    .filter((a) => a.tutorId === tutorId && a.status === 'assigned')
    .map((a) => ({ assignment: a, classItem: classes.find((c) => c.id === a.classId), pending: countSubmissions(db, a).pending }))
    .filter((x) => x.pending > 0)
  const pendingCount = pendingAssignments.reduce((sum, x) => sum + x.pending, 0)

  // Việc cần làm 3 (24/11/2026): lớp cần chốt / sắp đến lúc chốt học phí – cùng quy tắc nhắc chốt của bảng Học phí (fee.js closingReminder):
  // theo buổi: đủ số buổi / tuần × 4; theo tháng: từ ngày 25 hoặc còn tháng trước chưa chốt. level 'due' = có em cần chốt, 'soon' = chỉ sắp đến lúc.
  const unclosedClasses = classes
    .map((c) => {
      const reminders = listClassOpenPeriods(db, c)
        .map((r) => closingReminder(c, r.member, r.fee))
        .filter(Boolean)
      const level = reminders.some((x) => x.level === 'due') ? 'due' : reminders.length > 0 ? 'soon' : null
      return { classItem: c, count: reminders.length, level }
    })
    .filter((x) => x.count > 0)
    .sort((a, b) => (a.level === b.level ? 0 : a.level === 'due' ? -1 : 1)) // lớp cần chốt lên trước

  // Việc cần làm 4: học sinh còn nợ học phí (các tháng đã chốt)
  const debtors = classes
    .flatMap((c) =>
      db.classMembers
        .filter((m) => m.classId === c.id)
        .map((member) => ({
          classItem: c,
          member,
          profile: db.studentProfiles.find((p) => p.id === member.studentId),
          debt: closedDebt(db, c, member),
        }))
    )
    .filter((x) => x.profile && x.debt > 0)
    .sort((a, b) => b.debt - a.debt)
  const debtorCount = new Set(debtors.map((x) => x.profile.id)).size
  const debtTotal = debtors.reduce((sum, x) => sum + x.debt, 0)

  // Tóm tắt tháng này (dùng chung hàm của trang Báo cáo, bộ lọc Tất cả lớp – Tháng này)
  const scope = thisMonthScope(classes)
  const attendance = attendanceReport(db, scope)
  const fee = feeReport(db, scope)
  // Thẻ "Học sinh" (14/11/2026): tổng số hồ sơ học sinh của gia sư + số em đang học (đang trong ≥ 1 lớp đang dạy)
  const profileCount = db.studentProfiles.filter((p) => p.tutorId === tutorId).length
  const studentIds = new Set(
    db.classMembers.filter((m) => m.status === 'active' && activeClasses.some((c) => c.id === m.classId)).map((m) => m.studentId)
  )

  return {
    todaySessions,
    tomorrowCount,
    unmarkedSessions,
    pendingAssignments,
    pendingCount,
    unclosedClasses,
    debtors,
    debtorCount,
    debtTotal,
    summary: {
      activeClassCount: activeClasses.length,
      studentCount: studentIds.size, // số học sinh đang học
      profileCount,
      attendanceRate: attendance.rate, // null khi tháng này chưa điểm danh
      absentCount: attendance.absent,
      attendedCount: attendance.total,
      paid: fee.paid,
      total: fee.total,
    },
  }
}
