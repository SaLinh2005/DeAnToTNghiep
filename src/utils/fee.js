// =====================================================================
// HỌC PHÍ (GĐ5f – UC11 Quản lý học phí, UC17 Theo dõi học phí)
//
// Kỳ tính phí theo THÁNG ('YYYY-MM').
// - Theo buổi: chỉ tính buổi đã điểm danh trong tháng. Có mặt luôn tính; vắng có phép / không phép
//   theo feeRules của lớp: 'none' (không tính) | 'always' (luôn tính) | 'over' (N buổi đầu không tính).
//   Buổi hủy không tính; buổi bù tính như buổi thường; buổi đã tới ngày mà chưa điểm danh -> chưa tính, cảnh báo.
// - Theo tháng: mỗi tháng còn trong lớp tính đủ 1 tháng.
// - Theo khóa: tính 1 lần vào tháng học sinh vào lớp.
// - Gỡ khỏi lớp / kết thúc lớp: không phát sinh từ tháng sau thời điểm đó.
// - Mức phí riêng (classMembers.customFee) thay mức phí lớp. Điều chỉnh cộng / trừ: bảng feeAdjustments.
// - Chốt tháng (feeClosings): lưu cố định số tiền. Chưa chốt = Tạm tính (tính trực tiếp).
// - Thanh toán (payments): chỉ cho tháng đã chốt, mỗi lần > 0 và không vượt số còn nợ.
// =====================================================================
import { todayISO, formatMoney } from './format'
import { monthRange, addMonths, formatMonth } from './dates'
import { listClassSessions, getAttendanceMap } from './sessions'

export const FEE_STATUS = {
  provisional: { label: 'Tạm tính', color: 'gray' },
  unpaid: { label: 'Chưa đóng', color: 'red' },
  partial: { label: 'Đóng một phần', color: 'yellow' },
  paid: { label: 'Đã đóng đủ', color: 'green' },
}

export const PAYMENT_METHODS = {
  cash: 'Tiền mặt',
  transfer: 'Chuyển khoản',
}

export const REASON_MAX = 200
export const PAYMENT_NOTE_MAX = 200

let counter = 0
function newId(prefix) {
  counter += 1
  return `${prefix}${Date.now()}_${counter}`
}

// ---------------------------------------------------------------------
// 1. THÁNG
// ---------------------------------------------------------------------
export function currentMonth() {
  return todayISO().slice(0, 7)
}

// '2026-09' + 1 -> '2026-10'
export function shiftMonth(month, n) {
  return addMonths(`${month}-01`, n).slice(0, 7)
}

// '2026-09' -> 'Tháng 09/2026'
export function monthLabel(month) {
  return formatMonth(month)
}

// +50.000đ / -100.000đ
export function formatSignedMoney(amount) {
  return `${amount > 0 ? '+' : amount < 0 ? '-' : ''}${formatMoney(Math.abs(amount))}`
}

// Tháng đầu và tháng cuối học sinh phát sinh học phí ở lớp (không vượt quá tháng hiện tại)
export function feeMonthRange(classItem, member) {
  const start = (member.joinedAt > classItem.startDate ? member.joinedAt : classItem.startDate).slice(0, 7)
  let end = currentMonth()
  if (classItem.status === 'ended' && classItem.endDate && classItem.endDate.slice(0, 7) < end) end = classItem.endDate.slice(0, 7)
  if (member.status === 'removed') {
    const removedMonth = (member.removedAt || todayISO()).slice(0, 7)
    if (removedMonth < end) end = removedMonth
  }
  return { start, end }
}

// ---------------------------------------------------------------------
// 2. TÍNH HỌC PHÍ 1 HỌC SINH / 1 LỚP / 1 THÁNG
// ---------------------------------------------------------------------
// Buổi có tính tiền không theo quy tắc vắng: 'over' -> N buổi đầu không tính (count: thứ tự buổi vắng loại đó)
function chargeAbsence(rule, count) {
  if (!rule || rule.mode === 'none') return false
  if (rule.mode === 'always') return true
  return count > rule.limit
}

// Các buổi của học sinh trong tháng (lớp theo buổi), theo thứ tự thời gian:
// [{ session, status: 'present' | 'excused' | 'unexcused' | null (chưa điểm danh), charged }]
export function monthSessionRows(db, classItem, member, month) {
  const { from, to } = monthRange(`${month}-01`)
  const today = todayISO()
  const rules = classItem.feeRules || {}
  const rows = []
  listClassSessions(db, classItem, from, to)
    .filter((s) => s.status !== 'cancelled') // buổi hủy không tính
    .forEach((session) => {
      const map = getAttendanceMap(db, session.id)
      const status = map[member.studentId]
      if (status) {
        rows.push({ session, status })
        return
      }
      // Buổi đã điểm danh nhưng không có học sinh này (chưa vào lớp / đã rời lớp lúc đó) -> bỏ qua
      if (Object.keys(map).length > 0) return
      // Buổi đã tới ngày, học sinh đang trong lớp mà chưa điểm danh -> cảnh báo
      const inClass =
        session.date >= member.joinedAt && (member.status === 'active' || !member.removedAt || session.date <= member.removedAt)
      if (session.date <= today && inClass) rows.push({ session, status: null })
    })

  // Đánh dấu buổi tính tiền
  let excused = 0
  let unexcused = 0
  return rows.map((row) => {
    let charged = false
    if (row.status === 'present') charged = true
    if (row.status === 'excused') {
      excused += 1
      charged = chargeAbsence(rules.excused, excused)
    }
    if (row.status === 'unexcused') {
      unexcused += 1
      charged = chargeAbsence(rules.unexcused, unexcused)
    }
    return { ...row, charged }
  })
}

// Kết quả:
// { month, applicable, closed, closing, counts: { present, excused, unexcused }, sessionCount, unmarkedCount,
//   rows, unitPrice, baseAmount, adjustments, adjustmentTotal, totalAmount, payments, paidAmount, remaining, status }
// Tháng đã chốt: tiền gốc, điều chỉnh, phải thu, số buổi tính tiền lấy theo số đã chốt.
export function calcMonthFee(db, classItem, member, month) {
  const match = (x) => x.classId === classItem.id && x.studentId === member.studentId && x.month === month
  const adjustments = db.feeAdjustments.filter(match)
  const payments = db.payments.filter(match).sort((a, b) => a.paidAt.localeCompare(b.paidAt))
  const closing = db.feeClosings.find(match) || null
  const paidAmount = payments.reduce((sum, p) => sum + p.amount, 0)

  const range = feeMonthRange(classItem, member)
  const inRange = month >= range.start && month <= range.end
  const unitPrice = member.customFee ?? classItem.feeAmount

  let rows = []
  let sessionCount = null
  let unmarkedCount = 0
  const counts = { present: 0, excused: 0, unexcused: 0 }
  let baseAmount = 0

  if (classItem.feeType === 'per_session') {
    rows = inRange ? monthSessionRows(db, classItem, member, month) : []
    rows.forEach((r) => {
      if (r.status) counts[r.status] += 1
    })
    sessionCount = rows.filter((r) => r.charged).length
    unmarkedCount = rows.filter((r) => !r.status).length
    baseAmount = sessionCount * unitPrice
  } else if (classItem.feeType === 'monthly') {
    baseAmount = inRange ? unitPrice : 0
  } else {
    baseAmount = inRange && month === range.start ? unitPrice : 0 // theo khóa: tính 1 lần vào tháng vào lớp
  }
  let adjustmentTotal = adjustments.reduce((sum, a) => sum + a.amount, 0)
  let totalAmount = baseAmount + adjustmentTotal
  let shownUnit = unitPrice

  // Tháng đã chốt: dùng số đã lưu
  if (closing) {
    sessionCount = closing.sessionCount
    baseAmount = closing.baseAmount
    adjustmentTotal = closing.adjustmentTotal
    totalAmount = closing.totalAmount
    if (classItem.feeType === 'per_session' && closing.sessionCount) shownUnit = closing.baseAmount / closing.sessionCount
    if (classItem.feeType !== 'per_session') shownUnit = closing.baseAmount
  }

  // Có phát sinh học phí tháng này không (lớp theo khóa chỉ phát sinh ở tháng vào lớp)
  const applicable =
    !!closing ||
    payments.length > 0 ||
    (inRange && (classItem.feeType !== 'course' || month === range.start || adjustments.length > 0))

  let status = 'provisional'
  if (closing) status = paidAmount >= totalAmount ? 'paid' : paidAmount === 0 ? 'unpaid' : 'partial'

  return {
    month,
    applicable,
    closed: !!closing,
    closing,
    counts,
    sessionCount,
    unmarkedCount,
    rows,
    unitPrice: shownUnit,
    baseAmount,
    adjustments,
    adjustmentTotal,
    totalAmount,
    payments,
    paidAmount,
    remaining: totalAmount - paidAmount,
    status,
  }
}

// ---------------------------------------------------------------------
// 3. DANH SÁCH
// ---------------------------------------------------------------------
// Học phí 1 tháng của các học sinh trong 1 lớp: [{ classItem, member, profile, fee }]
export function listClassMonthFees(db, classItem, month) {
  return db.classMembers
    .filter((m) => m.classId === classItem.id)
    .map((member) => ({
      classItem,
      member,
      profile: db.studentProfiles.find((p) => p.id === member.studentId),
      fee: calcMonthFee(db, classItem, member, month),
    }))
    .filter((row) => row.profile && row.fee.applicable)
}

// Các tháng có học phí của 1 học sinh trong 1 lớp, tháng mới nhất lên trước: [fee...]
export function listStudentFeeMonths(db, classItem, member) {
  const { start, end } = feeMonthRange(classItem, member)
  const months = []
  for (let m = start; m <= end; m = shiftMonth(m, 1)) months.push(m)
  // Tháng có chốt / thanh toán nằm ngoài khoảng (vd sau khi gỡ khỏi lớp)
  ;[...db.feeClosings, ...db.payments]
    .filter((x) => x.classId === classItem.id && x.studentId === member.studentId && !months.includes(x.month))
    .forEach((x) => months.push(x.month))
  return months
    .sort()
    .reverse()
    .map((m) => calcMonthFee(db, classItem, member, m))
    .filter((fee) => fee.applicable)
}

// Cộng dồn số liệu cho 4 thẻ tổng hợp
export function sumFees(rows) {
  const total = rows.reduce((sum, r) => sum + r.fee.totalAmount, 0)
  const paid = rows.reduce((sum, r) => sum + r.fee.paidAmount, 0)
  const debtors = new Set(rows.filter((r) => r.fee.remaining > 0).map((r) => r.profile.id))
  return { total, paid, remaining: total - paid, debtorCount: debtors.size }
}

// ---------------------------------------------------------------------
// 4. CHỐT / MỞ CHỐT
// ---------------------------------------------------------------------
// Chỉ chốt tháng hiện tại hoặc các tháng trước
export function canCloseMonth(month) {
  return month <= currentMonth()
}

export function makeClosing(classItem, member, month, fee) {
  return {
    id: newId('fc'),
    classId: classItem.id,
    studentId: member.studentId,
    month,
    sessionCount: classItem.feeType === 'per_session' ? fee.sessionCount : null,
    baseAmount: fee.baseAmount,
    adjustmentTotal: fee.adjustmentTotal,
    totalAmount: fee.totalAmount,
    closedAt: todayISO(),
  }
}

// Chốt tất cả học sinh chưa chốt của lớp trong tháng. Trả về db mới.
export function closeClassMonth(db, classItem, month) {
  const closings = listClassMonthFees(db, classItem, month)
    .filter((row) => !row.fee.closed)
    .map((row) => makeClosing(classItem, row.member, month, row.fee))
  return { ...db, feeClosings: [...db.feeClosings, ...closings] }
}

// ---------------------------------------------------------------------
// 5. KIỂM TRA FORM
// ---------------------------------------------------------------------
// Chuỗi số tiền -> số nguyên (bỏ dấu chấm ngăn cách). Không hợp lệ -> NaN
export function parseMoney(text) {
  const clean = String(text).trim().replace(/\./g, '')
  if (!/^-?\d+$/.test(clean)) return NaN
  return Number(clean)
}

// Mức phí riêng: để trống = dùng mức lớp; nếu nhập: số nguyên >= 0
export function validateCustomFee(text) {
  if (!String(text).trim()) return ''
  const value = parseMoney(text)
  if (Number.isNaN(value) || value < 0) return 'Mức phí phải là số nguyên từ 0 trở lên.'
  return ''
}

// Điều chỉnh: số tiền khác 0 (được âm), lý do bắt buộc; phải thu sau điều chỉnh không được âm
export function validateAdjustment(form, currentTotal) {
  const errors = {}
  const value = parseMoney(form.amount)
  if (!String(form.amount).trim()) errors.amount = 'Vui lòng nhập số tiền.'
  else if (Number.isNaN(value) || value === 0) errors.amount = 'Số tiền phải là số nguyên khác 0 (số âm là khoản trừ).'
  else if (currentTotal + value < 0) errors.amount = 'Khoản trừ làm phải thu nhỏ hơn 0.'
  if (!form.reason.trim()) errors.reason = 'Vui lòng nhập lý do điều chỉnh.'
  return errors
}

// Thanh toán: số tiền > 0 và <= còn nợ; ngày đóng bắt buộc, không sau hôm nay
export function validatePayment(form, remaining) {
  const errors = {}
  const value = parseMoney(form.amount)
  if (!String(form.amount).trim()) errors.amount = 'Vui lòng nhập số tiền.'
  else if (Number.isNaN(value) || value <= 0) errors.amount = 'Số tiền phải là số nguyên lớn hơn 0.'
  else if (value > remaining) errors.amount = `Số tiền không được vượt số còn nợ (${formatMoney(remaining)}).`
  if (!form.paidAt) errors.paidAt = 'Vui lòng chọn ngày đóng.'
  else if (form.paidAt > todayISO()) errors.paidAt = 'Ngày đóng không được sau hôm nay.'
  return errors
}

export function makeAdjustment(classItem, member, month, form) {
  return {
    id: newId('fa'),
    classId: classItem.id,
    studentId: member.studentId,
    month,
    amount: parseMoney(form.amount),
    reason: form.reason.trim(),
    createdAt: todayISO(),
  }
}

export function makePayment(classItem, member, month, form) {
  return {
    id: newId('pm'),
    classId: classItem.id,
    studentId: member.studentId,
    month,
    amount: parseMoney(form.amount),
    paidAt: form.paidAt,
    method: form.method || null,
    note: form.note.trim() || null,
    createdAt: todayISO(),
  }
}

// ---------------------------------------------------------------------
// 6. NHẮC HỌC PHÍ QUA ZALO
// ---------------------------------------------------------------------
// SĐT nhận: phụ huynh đã liên kết -> SĐT phụ huynh trong hồ sơ -> SĐT học sinh. Không có -> null.
export function findFeeReminderPhone(db, profile) {
  const parentIds = db.parentLinks.filter((l) => l.studentId === profile.id).map((l) => l.parentUserId)
  const parent = db.users.find((u) => parentIds.includes(u.id) && u.phone)
  if (parent) return { phone: parent.phone, name: parent.fullName }
  if (profile.parentPhone) return { phone: profile.parentPhone, name: profile.parentName || null }
  const account = db.users.find((u) => u.id === profile.userId)
  const studentPhone = profile.phone || account?.phone
  if (studentPhone) return { phone: studentPhone, name: profile.fullName }
  return null
}

export function buildFeeReminderMessage(classItem, profile, month, remaining) {
  return `[Sổ Gia Sư] Nhắc học phí ${monthLabel(month).toLowerCase()} – lớp "${classItem.name}" – học sinh ${profile.fullName}: còn nợ ${formatMoney(remaining)}. Vui lòng thanh toán trực tiếp cho gia sư.`
}
