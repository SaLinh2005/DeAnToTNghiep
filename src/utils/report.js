// =====================================================================
// BÁO CÁO THỐNG KÊ (GĐ5h – UC12 Xem báo cáo thống kê)
// Tính từ dữ liệu có sẵn (buổi học, điểm danh, bài tập, bài nộp, học phí) – KHÔNG có bảng riêng.
// Mọi hàm nhận "phạm vi" (scope) gồm:
//   { classes: [lớp của gia sư, đã lọc], studentId: '' | id hồ sơ, from: 'YYYY-MM-DD', to: 'YYYY-MM-DD', months: ['YYYY-MM'...] }
// =====================================================================
import { todayISO } from './format'
import { monthRange, addMonths } from './dates'
import { listClassSessions } from './sessions'
import { calcMonthFee } from './fee'
import { getSubmission, studentStatus, refDate } from './assignments'

export const MAX_RANGE_MONTHS = 12
export const LOW_ATTENDANCE_RATE = 80 // tỷ lệ có mặt dưới mức này tô màu cảnh báo

export const PERIOD_OPTIONS = {
  thisMonth: 'Tháng này',
  lastMonth: 'Tháng trước',
  last3: '3 tháng gần nhất',
  last6: '6 tháng',
  last12: '12 tháng',
  custom: 'Tùy chọn',
}

// ---------------------------------------------------------------------
// 1. KHOẢNG THỜI GIAN
// ---------------------------------------------------------------------
// Khoảng ngày theo lựa chọn nhanh: tính trọn các tháng, tới hết tháng hiện tại
export function presetRange(period) {
  const today = todayISO()
  const thisMonth = monthRange(today)
  if (period === 'lastMonth') return monthRange(addMonths(today, -1))
  const back = { last3: 2, last6: 5, last12: 11 }[period] || 0
  return { from: addMonths(today, -back), to: thisMonth.to }
}

// Các tháng 'YYYY-MM' nằm trong khoảng ngày
export function monthsBetween(from, to) {
  const months = []
  for (let m = from.slice(0, 7); m <= to.slice(0, 7); m = addMonths(`${m}-01`, 1).slice(0, 7)) months.push(m)
  return months
}

// Kiểm tra khoảng tùy chọn. Trả về câu lỗi hoặc ''.
export function validateCustomRange(from, to) {
  if (!from || !to) return 'Vui lòng chọn Từ ngày và Đến ngày.'
  if (to < from) return 'Đến ngày phải bằng hoặc sau Từ ngày.'
  if (monthsBetween(from, to).length > MAX_RANGE_MONTHS) return 'Khoảng thời gian tối đa 12 tháng.'
  return ''
}

// '2026-09' -> 'T9/2026' (nhãn trục biểu đồ)
export function shortMonth(month) {
  return `T${Number(month.slice(5, 7))}/${month.slice(0, 4)}`
}

// Phần trăm làm tròn 1 chữ số; mẫu số 0 -> null
export function percent(part, total) {
  return total > 0 ? Math.round((part / total) * 1000) / 10 : null
}

function average(values) {
  return values.length > 0 ? Math.round((values.reduce((sum, x) => sum + x, 0) / values.length) * 10) / 10 : null
}

// ---------------------------------------------------------------------
// 2. HỌC SINH TRONG PHẠM VI
// ---------------------------------------------------------------------
// Các cặp (lớp, học sinh) trong phạm vi: mọi học sinh từng ở trong lớp (kể cả đã rời lớp)
export function scopeMembers(db, scope) {
  const rows = []
  scope.classes.forEach((classItem) => {
    db.classMembers
      .filter((m) => m.classId === classItem.id && (!scope.studentId || m.studentId === scope.studentId))
      .forEach((member) => {
        const profile = db.studentProfiles.find((p) => p.id === member.studentId)
        if (profile) rows.push({ classItem, member, profile })
      })
  })
  return rows
}

// ---------------------------------------------------------------------
// 3. CHUYÊN CẦN
// Chỉ tính buổi CHƯA HỦY, ĐÃ ĐIỂM DANH, có ngày trong khoảng. Buổi chưa điểm danh không tính (đếm riêng để ghi chú).
// ---------------------------------------------------------------------
function emptyCounts() {
  return { total: 0, present: 0, excused: 0, unexcused: 0 }
}

export function attendanceReport(db, scope) {
  const classIds = scope.classes.map((c) => c.id)
  const sessionsById = {}
  db.sessions
    .filter((s) => classIds.includes(s.classId) && s.status !== 'cancelled' && s.date >= scope.from && s.date <= scope.to)
    .forEach((s) => (sessionsById[s.id] = s))

  const records = db.attendance.filter(
    (a) => sessionsById[a.sessionId] && (!scope.studentId || a.studentId === scope.studentId)
  )

  // Tổng
  const totals = emptyCounts()
  const sessionIds = new Set()
  records.forEach((a) => {
    totals.total += 1
    totals[a.status] += 1
    sessionIds.add(a.sessionId)
  })

  // Theo tháng (biểu đồ) và theo học sinh (bảng)
  const byMonth = {}
  scope.months.forEach((m) => (byMonth[m] = emptyCounts()))
  const byStudent = {}
  records.forEach((a) => {
    const session = sessionsById[a.sessionId]
    const month = byMonth[session.date.slice(0, 7)]
    if (month) {
      month.total += 1
      month[a.status] += 1
    }
    const key = `${session.classId}-${a.studentId}`
    if (!byStudent[key]) byStudent[key] = { classId: session.classId, studentId: a.studentId, ...emptyCounts() }
    byStudent[key].total += 1
    byStudent[key][a.status] += 1
  })

  // Buổi đã tới ngày mà chưa điểm danh (buổi chưa hủy, không có điểm danh nào)
  const today = todayISO()
  const end = scope.to < today ? scope.to : today
  let unmarked = 0
  if (scope.from <= end) {
    scope.classes.forEach((classItem) => {
      const member = scope.studentId && db.classMembers.find((m) => m.classId === classItem.id && m.studentId === scope.studentId)
      listClassSessions(db, classItem, scope.from, end)
        .filter((s) => s.status !== 'cancelled' && !db.attendance.some((a) => a.sessionId === s.id))
        .filter((s) => !member || s.date >= member.joinedAt) // xem 1 học sinh: chỉ buổi sau khi vào lớp
        .forEach(() => (unmarked += 1))
    })
  }

  const findClass = (id) => scope.classes.find((c) => c.id === id)
  const findProfile = (id) => db.studentProfiles.find((p) => p.id === id)
  return {
    sessionCount: sessionIds.size,
    ...totals,
    rate: percent(totals.present, totals.total),
    unmarked,
    chart: scope.months.map((m) => ({ month: shortMonth(m), rate: percent(byMonth[m].present, byMonth[m].total) })),
    students: Object.values(byStudent)
      .map((x) => ({ ...x, classItem: findClass(x.classId), profile: findProfile(x.studentId), rate: percent(x.present, x.total) }))
      .sort((a, b) => a.rate - b.rate || a.profile.fullName.localeCompare(b.profile.fullName)),
    monthsRows: scope.months
      .map((m) => ({ month: m, ...byMonth[m], rate: percent(byMonth[m].present, byMonth[m].total) }))
      .filter((x) => x.total > 0),
  }
}

// ---------------------------------------------------------------------
// 4. HỌC PHÍ (dùng calcMonthFee của GĐ5f – tháng đã chốt lấy số đã chốt, chưa chốt = tạm tính)
// ---------------------------------------------------------------------
// Trạng thái gộp nhiều tháng: xét các tháng đã chốt; hasProvisional = có tháng tạm tính
function combinedStatus(fees) {
  const closed = fees.filter((f) => f.closed)
  const hasProvisional = fees.some((f) => !f.closed)
  if (closed.length === 0) return { status: 'provisional', hasProvisional }
  const total = closed.reduce((sum, f) => sum + f.totalAmount, 0)
  const paid = closed.reduce((sum, f) => sum + f.paidAmount, 0)
  const status = paid >= total ? 'paid' : paid === 0 ? 'unpaid' : 'partial'
  return { status, hasProvisional }
}

function sumFeeList(fees) {
  const total = fees.reduce((sum, f) => sum + f.totalAmount, 0)
  const paid = fees.reduce((sum, f) => sum + f.paidAmount, 0)
  return { total, paid, remaining: total - paid }
}

export function feeReport(db, scope) {
  const all = [] // [{ classItem, profile, fee }]
  scopeMembers(db, scope).forEach(({ classItem, member, profile }) => {
    scope.months.forEach((month) => {
      const fee = calcMonthFee(db, classItem, member, month)
      if (fee.applicable) all.push({ classItem, profile, fee })
    })
  })

  const totals = sumFeeList(all.map((x) => x.fee))

  // Theo học sinh
  const groups = {}
  all.forEach((x) => {
    const key = `${x.classItem.id}-${x.profile.id}`
    if (!groups[key]) groups[key] = { classItem: x.classItem, profile: x.profile, fees: [] }
    groups[key].fees.push(x.fee)
  })
  const students = Object.values(groups)
    .map((g) => ({ ...g, ...sumFeeList(g.fees), ...combinedStatus(g.fees) }))
    .sort((a, b) => b.remaining - a.remaining || a.profile.fullName.localeCompare(b.profile.fullName))

  // Theo tháng
  const monthsRows = scope.months
    .map((month) => {
      const fees = all.filter((x) => x.fee.month === month).map((x) => x.fee)
      return { month, count: fees.length, ...sumFeeList(fees), ...combinedStatus(fees) }
    })
    .filter((x) => x.count > 0)

  return {
    count: all.length,
    ...totals,
    rate: percent(totals.paid, totals.total),
    chart: scope.months.map((month) => {
      const fees = all.filter((x) => x.fee.month === month).map((x) => x.fee)
      const sum = sumFeeList(fees)
      return { month: shortMonth(month), total: sum.total, paid: sum.paid }
    }),
    students,
    monthsRows,
  }
}

// ---------------------------------------------------------------------
// 5. KẾT QUẢ HỌC TẬP (bài ĐÃ GIAO có hạn nộp trong khoảng)
// - Điểm trung bình: chỉ bài đã chấm CÓ ĐIỂM (flashcard không có điểm nên không tính)
// - Tỷ lệ hoàn thành flashcard: trung bình tỷ lệ thẻ đã thuộc của các bài flashcard đã nộp
// ---------------------------------------------------------------------
export const SCORE_BUCKETS = [
  { label: '< 5', test: (x) => x < 5 },
  { label: '5 – < 6,5', test: (x) => x >= 5 && x < 6.5 },
  { label: '6,5 – < 8', test: (x) => x >= 6.5 && x < 8 },
  { label: '≥ 8', test: (x) => x >= 8 },
]

function emptyResult() {
  return { assigned: 0, submitted: 0, overdue: 0, scores: [], flashcards: [] }
}

function addPair(target, assignment, submission, status) {
  target.assigned += 1
  if (submission) target.submitted += 1
  if (status === 'overdue') target.overdue += 1
  if (submission?.gradedAt && submission.score !== null) target.scores.push(submission.score)
  if (assignment.type === 'flashcard' && submission) {
    target.flashcards.push(percent(submission.remembered.length, assignment.content.cards.length))
  }
}

function finishResult(x) {
  return {
    assigned: x.assigned,
    submitted: x.submitted,
    overdue: x.overdue,
    average: average(x.scores),
    flashcardRate: average(x.flashcards),
  }
}

export function resultReport(db, scope) {
  const classIds = scope.classes.map((c) => c.id)
  const assignments = db.assignments.filter(
    (a) =>
      classIds.includes(a.classId) &&
      a.status === 'assigned' &&
      refDate(a).slice(0, 10) >= scope.from &&
      refDate(a).slice(0, 10) <= scope.to &&
      (!scope.studentId || a.studentIds.includes(scope.studentId))
  )

  const totals = emptyResult()
  const byMonth = {}
  scope.months.forEach((m) => (byMonth[m] = emptyResult()))
  const byStudent = {}

  assignments.forEach((assignment) => {
    assignment.studentIds
      .filter((id) => !scope.studentId || id === scope.studentId)
      .forEach((studentId) => {
        const submission = getSubmission(db, assignment.id, studentId)
        const status = studentStatus(assignment, submission)
        addPair(totals, assignment, submission, status)
        const month = byMonth[refDate(assignment).slice(0, 7)]
        if (month) addPair(month, assignment, submission, status)
        const key = `${assignment.classId}-${studentId}`
        if (!byStudent[key]) byStudent[key] = { classId: assignment.classId, studentId, ...emptyResult() }
        addPair(byStudent[key], assignment, submission, status)
      })
  })

  const findClass = (id) => scope.classes.find((c) => c.id === id)
  const findProfile = (id) => db.studentProfiles.find((p) => p.id === id)
  return {
    assignmentCount: assignments.length,
    pairCount: totals.assigned,
    ...finishResult(totals),
    submitRate: percent(totals.submitted, totals.assigned),
    scoreChart: scope.months.map((m) => ({ month: shortMonth(m), average: average(byMonth[m].scores) })),
    distribution: SCORE_BUCKETS.map((b) => ({ label: b.label, count: totals.scores.filter(b.test).length })),
    students: Object.values(byStudent)
      .filter((x) => findProfile(x.studentId))
      .map((x) => ({ classItem: findClass(x.classId), profile: findProfile(x.studentId), ...finishResult(x) }))
      .sort((a, b) => a.profile.fullName.localeCompare(b.profile.fullName)),
    monthsRows: scope.months.map((m) => ({ month: m, ...finishResult(byMonth[m]) })).filter((x) => x.assigned > 0),
  }
}
