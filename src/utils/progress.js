// =====================================================================
// TỔNG QUAN HỌC TẬP (UC14 Theo dõi quá trình học tập – 25/10/2026)
// Gom số liệu của 1 học sinh (hồ sơ) trong 1 lớp cho học sinh / phụ huynh xem, dùng lại các hàm tính sẵn có:
//   Lịch học · Điểm danh · Bài tập · Kết quả học tập · Học phí
//   (27/10/2026: bỏ phần Nhận xét – học sinh / phụ huynh xem nhận xét ở bảng Nhật ký học tập)
// Tính từ ngày học sinh vào lớp tới hôm nay. Không thêm bảng dữ liệu mới.
// =====================================================================
import { todayISO } from './format'
import { addDays } from './dates'
import { listClassSessions, getAttendanceMap } from './sessions'
import { getSubmission, studentStatus, refDate } from './assignments'
import { listStudentFees } from './fee'

function round1(value) {
  return Math.round(value * 10) / 10
}

function average(list) {
  return list.length === 0 ? null : round1(list.reduce((sum, x) => sum + x, 0) / list.length)
}

// Xu hướng điểm: so điểm TB 3 bài gần nhất với 3 bài trước đó (cần ít nhất 4 bài có điểm)
// 'up' (tiến bộ, tăng >= 0.5) | 'down' (giảm >= 0.5) | 'same' (giữ vững) | null (chưa đủ bài)
function scoreTrend(scores) {
  if (scores.length < 4) return null
  const recent = average(scores.slice(-3))
  const before = average(scores.slice(-6, -3))
  if (recent - before >= 0.5) return 'up'
  if (before - recent >= 0.5) return 'down'
  return 'same'
}

export function learningOverview(db, classItem, profile) {
  const today = todayISO()
  const member = db.classMembers.find((m) => m.classId === classItem.id && m.studentId === profile.id)
  const from = member?.joinedAt || classItem.startDate

  // ----- Lịch học: buổi đã học (đã qua) và 3 buổi sắp tới, bỏ buổi đã hủy -----
  const sessions = listClassSessions(db, classItem, from, addDays(today, 60)).filter((s) => s.status !== 'cancelled')
  const pastSessions = sessions.filter((s) => s.date < today)
  const upcoming = sessions.filter((s) => s.date >= today).slice(0, 3)

  // ----- Điểm danh: các buổi đã điểm danh của học sinh -----
  const attendance = { present: 0, absent: 0 }
  pastSessions.concat(sessions.filter((s) => s.date === today)).forEach((s) => {
    const status = getAttendanceMap(db, s.id)[profile.id]
    if (status) attendance[status] += 1
  })
  const marked = attendance.present + attendance.absent
  attendance.total = marked
  attendance.rate = marked === 0 ? null : round1((attendance.present / marked) * 100)

  // ----- Bài tập: bài đã giao cho học sinh ở lớp này -----
  const assignments = db.assignments
    .filter((a) => a.classId === classItem.id && a.status === 'assigned' && a.studentIds.includes(profile.id))
    .map((a) => {
      const submission = getSubmission(db, a.id, profile.id)
      return { assignment: a, submission, status: studentStatus(a, submission) }
    })
  const homework = {
    assigned: assignments.length,
    submitted: assignments.filter((x) => x.submission).length,
    todo: assignments.filter((x) => x.status === 'todo').length, // chưa nộp, còn hạn
    overdue: assignments.filter((x) => x.status === 'overdue').length, // quá hạn chưa nộp
  }

  // ----- Kết quả học tập: các bài đã có điểm, cũ -> mới -----
  const graded = assignments
    .filter((x) => x.submission && x.submission.gradedAt && x.submission.score !== null)
    .sort((a, b) => refDate(a.assignment).localeCompare(refDate(b.assignment)))
  const scores = graded.map((x) => x.submission.score)
  const results = {
    average: average(scores),
    trend: scoreTrend(scores),
    recent: graded.slice(-5).reverse(), // 5 bài gần nhất, mới nhất trước
  }

  // ----- Học phí: cộng các kỳ (tháng / đợt) -----
  const fees = member ? listStudentFees(db, classItem, member) : []
  const closed = fees.filter((f) => f.closed)
  const fee = {
    total: closed.reduce((sum, f) => sum + f.totalAmount, 0), // phải đóng (các kỳ đã chốt)
    paid: fees.reduce((sum, f) => sum + f.paidAmount, 0),
    debt: closed.reduce((sum, f) => sum + Math.max(0, f.remaining), 0),
    provisional: fees.filter((f) => !f.closed).reduce((sum, f) => sum + f.totalAmount, 0), // kỳ đang tạm tính
    hasFee: fees.length > 0,
  }
  fee.status = !fee.hasFee ? 'none' : fee.debt > 0 ? (fee.paid > 0 ? 'partial' : 'unpaid') : closed.length > 0 ? 'paid' : 'provisional'

  return { from, pastCount: pastSessions.length, upcoming, attendance, homework, results, fee }
}
