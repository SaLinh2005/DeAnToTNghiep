// =====================================================================
// DỮ LIỆU DEMO HỌC PHÍ THEO NGÀY HIỆN TẠI (02/10/2026)
// Dữ liệu mẫu cố định chỉ có buổi học tới cuối tháng 9/2026 -> sang tháng sau trang Học phí gần như toàn 0đ.
// Mỗi khi nạp / đặt lại dữ liệu mẫu, hàm này tự bổ sung theo NGÀY HÔM NAY:
//   1. Điểm danh mọi buổi theo lịch cố định đã qua (trước hôm nay) mà chưa điểm danh, của các lớp đang dạy
//      (hầu hết Có mặt, thỉnh thoảng Vắng – cố định theo ngày + học sinh, không ngẫu nhiên).
//   2. Chốt học phí THÁNG TRƯỚC cho các lớp (trừ lớp Tiếng Anh 7 – c6 – để gia sư tự bấm chốt khi demo)
//      và ghi nhận thanh toán: em đầu danh sách đóng đủ, em thứ hai đóng một phần, các em còn lại chưa đóng
//      -> có học sinh còn nợ để demo công nợ.
//   Lớp của cô Trang (c7-c10): chốt mọi tháng đã qua, tháng cũ đã đóng đủ.
//   Tháng hiện tại để Tạm tính.
//   3. (22/10/2026) Nhận xét buổi mẫu (ý thức + nhận xét) cho học sinh CÓ MẶT ở mọi buổi đã điểm danh của các lớp KHÔNG thuộc
//      FULL_HISTORY (c1-c6: cô Lan, thầy Minh, thầy Nam – lớp c7-c13 đã có nhận xét sinh ở demoTutor.js); buổi đã có nhận xét thì giữ nguyên.
//   Lớp theo buổi (22/10/2026): chốt theo ĐỢT, ngày cuối đợt = ngày cuối tháng đó (lớp thường: 1 đợt từ ngày vào lớp tới hết tháng trước).
// =====================================================================
import { todayISO } from '../utils/format'
import { listClassSessions, getAttendanceMap, saveAttendance, updateSession } from '../utils/sessions'
import { monthRange } from '../utils/dates'
import { currentMonth, shiftMonth, closeClassPeriods, listClassMonthFees } from '../utils/fee'

// Nội dung đã dạy ghi cho các buổi tự sinh
const TOPICS = {
  c1: 'Luyện đề ôn thi vào 10.',
  c2: 'Ôn tập và luyện bài tập Toán 6.',
  c3: 'Luyện kỹ năng IELTS theo chủ đề.',
  c4: 'Ôn tập và làm bài tập Hóa 10.',
  c6: 'Từ vựng và ngữ pháp Tiếng Anh 7.',
  // 14/11/2026: thêm nội dung cho 4 lớp của cô Trang (trước đó bảng Nhận xét ghi "Chưa ghi nội dung.")
  c7: 'Luyện tập số hữu tỉ, tỉ lệ thức và hình học 7.',
  c8: 'Đọc hiểu văn bản và luyện viết đoạn văn nghị luận.',
  c9: 'Luyện nói theo chủ đề và mẫu câu giao tiếp.',
  c10: 'Ôn lý thuyết và luyện bài tập Vật lý 8.',
  c11: 'Hóa 11 – luyện bài tập nâng cao.',
  c12: 'Hóa 12 – luyện đề thi THPT.',
  c13: 'Hóa 9 – ôn lại kiến thức nền.',
}

// Lớp KHÔNG chốt sẵn tháng trước (để demo bấm "Chốt học phí tháng")
const LEAVE_OPEN = ['c6']
// Lớp chỉ chốt tới 2 tháng trước (tháng trước + tháng này để mở) – để thử chốt gộp 2 tháng (Hóa 11 theo tháng của thầy Nam – 22/11/2026)
const OPEN_TWO_MONTHS = ['c11']
// Lớp của tài khoản demo 3 vai trò (cô Trang – u13) và 3 lớp thêm của thầy Nam (u4 – data/demoNam.js): chốt đủ mọi tháng đã qua
const FULL_HISTORY = ['c7', 'c8', 'c9', 'c10', 'c11', 'c12', 'c13']

// Trạng thái điểm danh cố định theo ngày + học sinh: khoảng 1/6 số buổi Vắng
function demoStatus(date, studentId) {
  const text = `${date}${studentId}`
  let hash = 0
  for (let i = 0; i < text.length; i += 1) hash = (hash * 31 + text.charCodeAt(i)) % 1000
  if (hash % 10 === 0 || hash % 15 === 1) return 'absent'
  return 'present'
}

let paymentCount = 0

// Câu nhận xét mẫu theo ý thức (chọn cố định theo ngày + học sinh)
const DEMO_COMMENTS = {
  good: [
    'Tập trung tốt, làm hết bài luyện tập trên lớp và trả lời đúng hầu hết câu hỏi.',
    'Hiểu bài nhanh, chủ động hỏi khi chưa rõ. Tiếp tục giữ phong độ.',
    'Làm bài cẩn thận, trình bày rõ ràng. Bài về nhà hoàn thành đầy đủ.',
  ],
  fair: [
    'Nắm được phần chính của bài, còn sai vài lỗi nhỏ khi làm bài tập.',
    'Có cố gắng, cần làm thêm bài tập để nhớ công thức lâu hơn.',
    'Tham gia tốt, đôi lúc còn mất tập trung ở cuối buổi.',
  ],
  average: [
    'Còn lúng túng ở dạng bài mới, cần ôn lại lý thuyết trước buổi sau.',
    'Làm bài chậm, cần luyện thêm để quen dạng bài.',
  ],
  poor: ['Chưa chuẩn bị bài, hay mất tập trung. Cần nhắc nhở thêm ở nhà.'],
}

// Ý thức mẫu cố định theo chuỗi: ~1/2 Tốt, ~1/3 Khá, còn lại Trung bình / Chưa tốt
function demoAttitude(text) {
  let hash = 0
  for (let i = 0; i < text.length; i += 1) hash = (hash * 17 + text.charCodeAt(i)) % 997
  const n = hash % 12
  const attitude = n < 6 ? 'good' : n < 10 ? 'fair' : n < 11 ? 'average' : 'poor'
  const pool = DEMO_COMMENTS[attitude]
  return { attitude, content: pool[hash % pool.length] }
}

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
        // Học sinh đang học, hoặc đã rời lớp nhưng buổi này trước ngày rời lớp
        const members = db.classMembers.filter(
          (m) =>
            m.classId === classItem.id &&
            m.joinedAt <= session.date &&
            (m.status === 'active' || (m.removedAt && session.date <= m.removedAt))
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
      const lastClosed = OPEN_TWO_MONTHS.includes(classItem.id) ? shiftMonth(lastMonth, -1) : lastMonth
      for (let m = firstMonth; m <= lastClosed; m = shiftMonth(m, 1)) months.push(m)
      months.forEach((month) => {
        // Mọi hình thức (29/10/2026): chốt kỳ đang tạm tính tới hết tháng (theo khóa: chốt cả khóa ở lần đầu)
        db = closeClassPeriods(db, classItem, monthRange(`${month}-01`).to)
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
                id: `pm_demo_${paymentCount}`, classId: classItem.id, studentId: row.member.studentId,
                month: null, fromDate: row.fee.key, amount,
                paidAt, method: full ? 'transfer' : 'cash', note: full ? 'Phụ huynh chuyển khoản' : 'Đóng trước một phần', createdAt: paidAt,
              },
            ],
          }
        })
      })
    })

  // ----- 3. Nhận xét buổi mẫu cho các lớp chưa có dữ liệu nhận xét sinh sẵn -----
  const comments = []
  db.sessions
    .filter((session) => !FULL_HISTORY.includes(session.classId) && session.date < today && session.status !== 'cancelled')
    .forEach((session) => {
      db.attendance
        .filter((a) => a.sessionId === session.id && a.status === 'present')
        .forEach((a) => {
          if (db.sessionComments.some((c) => c.sessionId === session.id && c.studentId === a.studentId)) return // đã có nhận xét
          const { attitude, content } = demoAttitude(`${session.date}${a.studentId}`)
          const stamp = `${session.date}T${session.end}`
          comments.push({
            id: `n_demo_${session.id}_${a.studentId}`, sessionId: session.id, studentId: a.studentId, attitude, note: null, content,
            createdAt: stamp, updatedAt: stamp,
          })
        })
    })
  return { ...db, sessionComments: [...db.sessionComments, ...comments] }
}

// =====================================================================
// TỰ BỔ SUNG DỮ LIỆU DEMO THEO NGÀY (14/11/2026)
// Dữ liệu mẫu được sinh 1 lần theo ngày mở app đầu tiên -> để vài tuần, các buổi mới đều "chưa điểm danh", trang Nhận xét / Trang chủ trống.
// Mỗi lần mở app (storage.js loadDb), nếu đã sang ngày mới so với lần bổ sung trước (db.demoDate):
//   - CHỈ các lớp mẫu (DEMO_CLASS_IDS) đang dạy, CHỈ các buổi từ ngày demoDate tới hôm qua chưa điểm danh, chưa hủy:
//     điểm danh (giống bước 1), ghi nội dung đã dạy nếu trống, nhận xét buổi mẫu cho em có mặt (giống bước 3).
//   - Lớp do người dùng tự tạo KHÔNG bị đụng tới; buổi đã điểm danh / đã có nhận xét giữ nguyên.
// =====================================================================
export const DEMO_CLASS_IDS = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'c9', 'c10', 'c11', 'c12', 'c13']

export function topUpDemo(data) {
  const today = todayISO()
  if (!data.demoDate || data.demoDate >= today) return data.demoDate ? data : { ...data, demoDate: today }
  let db = data
  const comments = []
  db.classes
    .filter((c) => DEMO_CLASS_IDS.includes(c.id) && c.status === 'active')
    .forEach((classItem) => {
      const from = classItem.startDate > data.demoDate ? classItem.startDate : data.demoDate
      listClassSessions(db, classItem, from, today).forEach((session) => {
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
        let current = saved.session
        if (!current.content && TOPICS[classItem.id]) {
          const updated = updateSession(db, current, { content: TOPICS[classItem.id] })
          db = updated.db
          current = updated.session || current
        }
        // Nhận xét buổi mẫu cho em có mặt
        members
          .filter((m) => statusMap[m.studentId] === 'present')
          .filter((m) => !db.sessionComments.some((c) => c.sessionId === current.id && c.studentId === m.studentId))
          .forEach((m) => {
            const { attitude, content } = demoAttitude(`${session.date}${m.studentId}`)
            const stamp = `${session.date}T${session.end}`
            comments.push({
              id: `n_top_${current.id}_${m.studentId}`, sessionId: current.id, studentId: m.studentId, attitude, note: null, content,
              createdAt: stamp, updatedAt: stamp,
            })
          })
      })
    })
  return { ...db, sessionComments: [...db.sessionComments, ...comments], demoDate: today }
}
