// =====================================================================
// TRANG CHỦ (GĐ4 – Dashboard): gom số liệu cho các khối Dạy học / Học tập / Con của tôi.
// KHÔNG tự tính lại kiểu khác: mọi số dùng chung hàm của các trang chi tiết
// (sessions.js, assignments.js, fee.js, report.js, relations.js) để số liệu luôn khớp.
// =====================================================================
import { todayISO } from './format'
import { addDays, monthRange, nowLocal } from './dates'
import { listSessionsForClasses, getAttendanceMap, hasAttendance } from './sessions'
import { countSubmissions, getStudentAssignments } from './assignments'
import { listClassMonthFees, listStudentFeeMonths, shiftMonth, currentMonth } from './fee'
import { attendanceReport, feeReport, monthsBetween } from './report'
import { getMembershipsOfProfiles } from './relations'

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
  return listStudentFeeMonths(db, classItem, member)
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

  // Việc cần làm 3: lớp còn học sinh chưa chốt học phí THÁNG TRƯỚC (như nút "Chốt học phí tháng" của trang Học phí)
  const lastMonth = shiftMonth(currentMonth(), -1)
  const unclosedClasses = classes
    .map((c) => ({ classItem: c, count: listClassMonthFees(db, c, lastMonth).filter((r) => !r.fee.closed).length }))
    .filter((x) => x.count > 0)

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
  const studentIds = new Set(
    db.classMembers.filter((m) => m.status === 'active' && activeClasses.some((c) => c.id === m.classId)).map((m) => m.studentId)
  )

  return {
    todaySessions,
    tomorrowCount,
    unmarkedSessions,
    pendingAssignments,
    pendingCount,
    lastMonth,
    unclosedClasses,
    debtors,
    debtorCount,
    debtTotal,
    summary: {
      activeClassCount: activeClasses.length,
      studentCount: studentIds.size,
      attendanceRate: attendance.rate,
      paid: fee.paid,
      total: fee.total,
    },
  }
}

// ---------------------------------------------------------------------
// 2. KHỐI HỌC TẬP (và dùng lại cho từng con)
// memberships: [{ classItem, profile }]
// ---------------------------------------------------------------------
// Buổi học trong 7 ngày tới (gồm hôm nay), tối đa `limit` buổi
export function upcomingSessions(db, memberships, limit = 5) {
  const today = todayISO()
  const classes = memberships.map((m) => m.classItem)
  return listSessionsForClasses(db, classes, today, addDays(today, 6))
    .filter((s) => s.date > today || s.end > nowTime())
    .slice(0, limit)
    .map((session) => ({ session, classItem: classes.find((c) => c.id === session.classId) }))
}

export function learningDashboard(db, memberships) {
  const items = getStudentAssignments(db, memberships) // cùng hàm với trang Bài tập của tôi
  const soon = addDays(todayISO(), 3)
  const todo = items
    .filter((x) => x.status === 'todo')
    .map((x) => ({ ...x, urgent: !!x.assignment.dueAt && x.assignment.dueAt.slice(0, 10) <= soon })) // còn <= 3 ngày (flashcard không có hạn)
  const graded = items
    .filter((x) => x.submission?.gradedAt)
    .sort((a, b) => b.submission.gradedAt.localeCompare(a.submission.gradedAt))

  // Học phí còn nợ: như "Tổng còn nợ (các tháng đã chốt)" của trang Học phí của tôi / của con
  const debt = memberships.reduce((sum, { classItem, profile }) => {
    const member = db.classMembers.find((m) => m.classId === classItem.id && m.studentId === profile.id)
    return sum + (member ? closedDebt(db, classItem, member) : 0)
  }, 0)

  return { upcoming: upcomingSessions(db, memberships), todo, recentResults: graded.slice(0, 3), latestGraded: graded[0] || null, debt }
}

// ---------------------------------------------------------------------
// 3. THẺ CỦA 1 CON (con = kết quả getChildren, gộp các hồ sơ cùng 1 tài khoản)
// ---------------------------------------------------------------------
export function childDashboard(db, child) {
  const memberships = getMembershipsOfProfiles(db, child.profiles)
  const learning = learningDashboard(db, memberships)

  // Tỷ lệ có mặt tháng này: cộng số liệu trang Báo cáo của từng lớp (mỗi lớp 1 hồ sơ)
  let present = 0
  let total = 0
  memberships.forEach(({ classItem, profile }) => {
    const report = attendanceReport(db, thisMonthScope([classItem], profile.id))
    present += report.present
    total += report.total
  })

  const nextSession = upcomingSessions(db, memberships, 20).find((x) => x.session.status !== 'cancelled') || null
  return {
    classCount: memberships.length,
    nextSession,
    attendanceRate: total > 0 ? Math.round((present / total) * 1000) / 10 : null,
    todoCount: learning.todo.length,
    latestGraded: learning.latestGraded,
    debt: learning.debt,
  }
}
