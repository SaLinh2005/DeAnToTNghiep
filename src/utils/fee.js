// =====================================================================
// HỌC PHÍ (GĐ5f – UC11 Quản lý học phí, UC17 Theo dõi học phí)
//
// LUỒNG CHUNG CHO CẢ 3 HÌNH THỨC (29/10/2026):
//   Chọn kỳ (từ ngày – đến ngày) -> Tính tiền gốc (CHỈ bước này khác nhau theo hình thức)
//   -> Phải thu = tiền gốc + điều chỉnh (âm giảm, dương tăng) -> Chốt ("Đã chốt", "Chưa đóng")
//   -> Ghi nhận các khoản thu -> Đóng một phần / Đã đóng đủ.
// Mọi kỳ lưu fromDate (khóa của kỳ = ngày bắt đầu), bản chốt có thêm toDate; month = null. Kỳ đầu bắt đầu từ ngày vào lớp,
// kỳ sau bắt đầu NGAY SAU ngày cuối của kỳ trước (không sót, không trùng). Kỳ chưa chốt = Tạm tính.
// Khác nhau theo hình thức (classItem.feeType, feeAmount = MucPhi):
//   - THEO BUỔI ('per_session'): MucPhi = đơn giá 1 buổi; kỳ tự chọn, chốt tới ngày nào cũng được (<= hôm nay);
//     tiền gốc = số buổi tính tiền × đơn giá. Chỉ tính buổi đã điểm danh trong kỳ: có mặt luôn tính; vắng theo
//     feeRules.absent: 'none' | 'always' | 'over' (N buổi vắng đầu TRONG KỲ không tính) – 29/10/2026 chỉ còn 1 loại vắng. Buổi hủy không tính; buổi đã tới ngày chưa điểm danh -> cảnh báo.
//   - THEO THÁNG ('monthly'): MucPhi = phí 1 tháng; kỳ = trọn 1 tháng hoặc nhiều tháng liền (ngày 1 -> hết tháng);
//     tiền gốc = phí tháng × số tháng của kỳ (tháng còn trong lớp tính đủ cả tháng). Không phụ thuộc điểm danh –
//     vẫn hiện SỐ BUỔI ĐÃ HỌC để tham khảo (counts.present).
//   - THEO KHÓA ('course'): MucPhi = phí cả khóa; 1 kỳ duy nhất cho cả khóa (nhãn "Học phí cả khóa"); tiền gốc = phí khóa.
//     Không phụ thuộc điểm danh, không khóa điểm danh. Đóng nhiều lần được.
// - Mỗi kỳ có: key (= fromDate), label, month (tháng để xếp vào trang Học phí / báo cáo = tháng của ngày cuối kỳ).
// - Gỡ khỏi lớp / kết thúc lớp: không phát sinh sau thời điểm đó.
// - Mọi học sinh tính theo mức phí của lớp (22/10/2026: BỎ mức phí riêng – muốn tăng / giảm cho 1 em thì thêm điều chỉnh lúc chốt).
//   Điều chỉnh cộng / trừ: bảng feeAdjustments – 25/10/2026: MỖI KỲ CHỈ 1 ĐIỀU CHỈNH (gia sư nhập tổng số tiền + lý do, bấm "Lưu"; saveAdjustment).
// - Chốt (feeClosings): lưu cố định số tiền. Chưa chốt = Tạm tính (tính trực tiếp).
//   SỬA HỌC PHÍ (22/10/2026 – thay cho Mở chốt): kỳ đã chốt bấm "Sửa học phí" -> bản chốt ghi editingAt (đang sửa):
//   mở khóa điểm danh, thêm / xóa điều chỉnh, số tiền tính lại theo dữ liệu hiện tại; đợt CUỐI của lớp theo buổi đổi được ngày cuối đợt.
//   Bấm "Lưu học phí" -> ghi số mới vào chính bản chốt đó (giữ id, ngày chốt, khoản đã thu), hết đang sửa.
//   Kỳ đã có khoản thu vẫn sửa được, nhưng phải thu không được nhỏ hơn số đã đóng.
// - Thanh toán (payments): chỉ cho kỳ đã chốt, mỗi lần > 0 và không vượt số còn nợ.
// - 21/11/2026 – CHÍNH SÁCH HỌC PHÍ (utils/feePolicies.js): mức phí / quy tắc vắng lấy theo chính sách có hiệu lực:
//   theo buổi: ngày của từng buổi; theo tháng: ngày đầu mỗi tháng; theo khóa: ngày bắt đầu kỳ. Đổi giá giữa kỳ vẫn tính đúng.
// =====================================================================
import { todayISO, formatMoney, formatDate } from './format'
import { monthRange, addMonths, addDays, formatMonth, nowLocal } from './dates'
import { listClassSessions, getAttendanceMap } from './sessions'
import { policyAt, hasFeeAmount } from './feePolicies'

export const FEE_STATUS = {
  provisional: { label: 'Tạm tính', color: 'gray' },
  unpaid: { label: 'Chưa đóng', color: 'red' },
  partial: { label: 'Đóng một phần', color: 'yellow' },
  paid: { label: 'Đã đóng đủ', color: 'green' },
  editing: { label: 'Đang sửa', color: 'yellow' },
}

export const PAYMENT_METHODS = {
  cash: 'Tiền mặt',
  transfer: 'Chuyển khoản',
}

export const PAYMENT_NOTE_MAX = 200

let counter = 0
function newId(prefix) {
  counter += 1
  return `${prefix}${Date.now()}_${counter}`
}

// Lớp theo khóa -> 1 kỳ duy nhất cho cả khóa
export function isCourse(classItem) {
  return classItem.feeType === 'course'
}

// Lớp theo buổi -> tiền gốc theo số buổi tính tiền
export function isPerSession(classItem) {
  return classItem.feeType === 'per_session'
}

// Lớp theo tháng -> kỳ là trọn 1 hoặc nhiều tháng liền
export function isMonthly(classItem) {
  return classItem.feeType === 'monthly'
}

// Bản ghi (chốt / điều chỉnh / thanh toán) có thuộc học sinh này ở lớp này và đúng kỳ key (= ngày bắt đầu kỳ) không
function sameKey(classItem, member, key) {
  return (x) => x.classId === classItem.id && x.studentId === member.studentId && x.fromDate === key
}

// ---------------------------------------------------------------------
// 1. THÁNG, NGÀY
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

// Đợt của lớp theo buổi: '2026-09-15', '2026-11-10' -> 'Đợt 15/09/2026 – 10/11/2026'
export function periodLabel(fromDate, toDate) {
  return `Đợt ${formatDate(fromDate)} – ${formatDate(toDate)}`
}

// +50.000đ / -100.000đ
export function formatSignedMoney(amount) {
  return `${amount > 0 ? '+' : amount < 0 ? '-' : ''}${formatMoney(Math.abs(amount))}`
}

// Ngày đầu tiên học sinh phát sinh học phí ở lớp
function studentStartDate(classItem, member) {
  return member.joinedAt > classItem.startDate ? member.joinedAt : classItem.startDate
}

// Ngày cuối cùng học sinh phát sinh học phí ở lớp (không quá hôm nay; lớp kết thúc / học sinh bị gỡ thì dừng ở ngày đó)
export function studentEndDate(classItem, member) {
  let end = todayISO()
  if (classItem.status === 'ended' && classItem.endDate && classItem.endDate < end) end = classItem.endDate
  if (member.status === 'removed') {
    const removed = member.removedAt || todayISO()
    if (removed < end) end = removed
  }
  return end
}

// Tháng đầu và tháng cuối học sinh phát sinh học phí ở lớp (lớp theo tháng / khóa)
export function feeMonthRange(classItem, member) {
  return { start: studentStartDate(classItem, member).slice(0, 7), end: studentEndDate(classItem, member).slice(0, 7) }
}

// ---------------------------------------------------------------------
// 2. TÍNH HỌC PHÍ 1 KỲ
// ---------------------------------------------------------------------
// Buổi có tính tiền không theo quy tắc vắng: 'over' -> N buổi đầu không tính (count: thứ tự buổi vắng loại đó trong kỳ)
function chargeAbsence(rule, count) {
  if (!rule || rule.mode === 'none') return false
  if (rule.mode === 'always') return true
  return count > rule.limit
}

// Các buổi của học sinh từ ngày from đến ngày to, theo thứ tự thời gian:
// [{ session, status: 'present' | 'absent' | null (chưa điểm danh), charged }]
export function sessionRows(db, classItem, member, from, to) {
  const today = todayISO()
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
  let absent = 0
  return rows.map((row) => {
    let charged = false
    if (row.status === 'present') charged = true
    // Quy tắc vắng và đơn giá: theo chính sách học phí có hiệu lực vào ngày của buổi đó
    const policy = policyAt(db, classItem, row.session.date)
    if (row.status === 'absent') {
      absent += 1
      charged = chargeAbsence(policy.feeRules?.absent, absent)
    }
    return { ...row, charged, price: hasFeeAmount(policy) ? policy.feeAmount : null }
  })
}

// Phần dùng chung cho mọi hình thức: điều chỉnh, thanh toán, bản chốt, trạng thái.
// base: { rows, sessionCount, baseAmount, unitPrice, ... } đã tính sẵn theo dữ liệu hiện tại
function finishFee(db, classItem, member, key, base) {
  const match = sameKey(classItem, member, key)
  const adjustments = db.feeAdjustments.filter(match)
  const payments = db.payments.filter(match).sort((a, b) => a.paidAt.localeCompare(b.paidAt))
  // Bản chốt của kỳ (nếu có); editingAt = gia sư đang sửa học phí kỳ này (số tiền tính lại theo dữ liệu hiện tại)
  const closing = db.feeClosings.find(match) || null
  const editing = !!closing && !!closing.editingAt
  const paidAmount = payments.reduce((sum, p) => sum + p.amount, 0)

  const counts = { present: 0, absent: 0 }
  base.rows.forEach((r) => {
    if (r.status) counts[r.status] += 1
  })
  let { sessionCount, baseAmount, unitPrice } = base
  let adjustmentTotal = adjustments.reduce((sum, a) => sum + a.amount, 0)
  let totalAmount = baseAmount + adjustmentTotal

  // Kỳ đã chốt (không đang sửa): dùng số đã lưu
  if (closing && !editing) {
    sessionCount = closing.sessionCount
    baseAmount = closing.baseAmount
    adjustmentTotal = closing.adjustmentTotal
    totalAmount = closing.totalAmount
  }

  let status = 'provisional'
  if (editing) status = 'editing'
  else if (closing) status = paidAmount >= totalAmount ? 'paid' : paidAmount === 0 ? 'unpaid' : 'partial'

  return {
    ...base,
    key,
    applicable: !!closing || payments.length > 0 || adjustments.length > 0 || base.hasFee,
    closed: !!closing && !editing, // đã chốt (đang sửa thì chưa tính là chốt)
    editing,
    closing,
    counts,
    sessionCount,
    unmarkedCount: base.rows.filter((r) => !r.status).length,
    unitPrice,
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

// Các tháng 'YYYY-MM' từ ngày from tới ngày to (gồm cả 2 đầu)
function monthsBetween(from, to) {
  const months = []
  for (let m = from.slice(0, 7); m <= to.slice(0, 7); m = shiftMonth(m, 1)) months.push(m)
  return months
}

// Ngày cuối của tháng chứa ngày date
export function monthEnd(date) {
  return monthRange(`${date.slice(0, 7)}-01`).to
}

// Tên kỳ: theo buổi "Đợt dd/mm/yyyy – dd/mm/yyyy"; theo tháng "Tháng 09/2026" / "Tháng 09/2026 – 11/2026"; theo khóa "Học phí cả khóa"
function feeLabel(classItem, fromDate, toDate) {
  if (isCourse(classItem)) return 'Học phí cả khóa'
  if (isMonthly(classItem)) {
    const first = fromDate.slice(0, 7)
    const last = toDate.slice(0, 7)
    return first === last ? monthLabel(first) : `${monthLabel(first)} – ${last.slice(5, 7)}/${last.slice(0, 4)}`
  }
  return periodLabel(fromDate, toDate)
}

// Ngày cuối tối đa của 1 kỳ: theo buổi / khóa = hôm nay (hoặc ngày rời lớp / kết thúc lớp);
// theo tháng = hết tháng đó (tháng còn trong lớp tính đủ cả tháng)
function periodEndLimit(classItem, member) {
  const end = studentEndDate(classItem, member)
  return isMonthly(classItem) ? monthEnd(end) : end
}

// ----- TÍNH 1 KỲ (mọi hình thức – 29/10/2026) -----
// Kỳ bắt đầu từ fromDate; đến ngày: kỳ chưa chốt = toDate (nếu truyền) hoặc tới hôm nay / hết tháng này; kỳ đã chốt = theo bản chốt;
// kỳ CUỐI đang sửa = toDate (nếu truyền) hoặc theo bản chốt (kỳ giữa không đổi ngày được để các kỳ vẫn nối liền).
// Tiền gốc – chỉ bước này khác nhau theo hình thức:
//   theo buổi: số buổi tính tiền × đơn giá; theo tháng: số tháng của kỳ × phí tháng; theo khóa: phí cả khóa (chỉ kỳ đầu tiên).
// Kết quả: { key, label, month, fromDate, toDate, perSession, monthly, course, canEditToDate, applicable, closed, editing, closing,
//   leftInMonth, counts, sessionCount, monthCount, unmarkedCount, rows, unitPrice, baseAmount, adjustments, adjustmentTotal,
//   totalAmount, payments, paidAmount, remaining, status }
export function calcPeriodFee(db, classItem, member, fromDate, toDate) {
  const closing = db.feeClosings.find(sameKey(classItem, member, fromDate))
  const isLast = !!closing && periodClosings(db, classItem, member).slice(-1)[0].id === closing.id
  const canEditToDate = !closing || (!!closing.editingAt && isLast)
  const endLimit = periodEndLimit(classItem, member)
  let to
  if (!canEditToDate) to = closing.toDate
  else if (toDate) to = toDate < endLimit ? toDate : endLimit
  else to = closing ? closing.toDate : endLimit
  if (to < fromDate) to = fromDate
  if (isMonthly(classItem)) to = monthEnd(to) // theo tháng: kỳ luôn hết tháng

  // Các buổi trong kỳ (theo tháng / khóa: chỉ để xem số buổi đã học, không tính tiền)
  const today = todayISO()
  const rowsTo = to < today ? to : today
  let rows = fromDate <= endLimit || closing ? sessionRows(db, classItem, member, fromDate, rowsTo) : []
  if (!isPerSession(classItem)) rows = rows.map((r) => ({ ...r, charged: false }))

  let baseAmount = 0
  let sessionCount = null
  let monthCount = null
  let hasFee = false
  let prices = [] // các đơn giá đã dùng trong kỳ (đổi giá giữa kỳ thì có nhiều đơn giá)
  if (isPerSession(classItem)) {
    // Mỗi buổi tính theo đơn giá của chính sách ngày đó
    const charged = rows.filter((r) => r.charged && r.price !== null)
    sessionCount = rows.filter((r) => r.charged).length
    baseAmount = charged.reduce((sum, r) => sum + r.price, 0)
    prices = charged.map((r) => r.price)
    hasFee = rows.length > 0 && rows.some((r) => r.price !== null)
  } else if (isMonthly(classItem)) {
    // Mỗi tháng trong kỳ mà học sinh còn trong lớp tính đủ 1 tháng, theo phí tháng của chính sách ngày đầu tháng
    const range = feeMonthRange(classItem, member)
    const months = monthsBetween(fromDate, to).filter((m) => m >= range.start && m <= range.end)
    monthCount = months.length
    prices = months.map((m) => policyAt(db, classItem, `${m}-01`)).filter(hasFeeAmount).map((p) => p.feeAmount)
    baseAmount = prices.reduce((sum, p) => sum + p, 0)
    hasFee = prices.length > 0
  } else {
    // Theo khóa: chỉ kỳ đầu tiên tính phí cả khóa (kỳ bắt đầu từ ngày vào lớp, hoặc ngày lớp mới đổi sang theo khóa),
    // theo phí của chính sách ngày bắt đầu kỳ
    const policy = policyAt(db, classItem, fromDate)
    const first =
      fromDate === studentStartDate(classItem, member) || policyAt(db, classItem, addDays(fromDate, -1)).feeType !== 'course'
    if (first && hasFeeAmount(policy)) {
      baseAmount = policy.feeAmount
      prices = [policy.feeAmount]
      hasFee = true
    }
  }
  // Đơn giá để hiện: 1 mức -> mức đó; đổi giá giữa kỳ -> "150.000đ / 200.000đ"
  const distinct = [...new Set(prices)]
  const unitPrice = distinct.length > 0 ? distinct[distinct.length - 1] : policyAt(db, classItem, to).feeAmount ?? null
  const priceText = distinct.length > 1 ? distinct.map((p) => formatMoney(p)).join(' / ') : formatMoney(unitPrice ?? 0)

  // Theo tháng: học sinh rời lớp (bị gỡ) trong kỳ -> ngày rời lớp (để nhắc gia sư cân nhắc điều chỉnh)
  const leftInMonth =
    isMonthly(classItem) && member.status === 'removed' && member.removedAt && member.removedAt >= fromDate && member.removedAt <= to
      ? member.removedAt
      : null

  const fee = finishFee(db, classItem, member, fromDate, {
    label: feeLabel(classItem, fromDate, to),
    month: to.slice(0, 7), // tháng để xếp vào trang Học phí / báo cáo = tháng của ngày cuối kỳ
    fromDate,
    toDate: to,
    perSession: isPerSession(classItem),
    monthly: isMonthly(classItem),
    course: isCourse(classItem),
    leftInMonth,
    rows,
    sessionCount,
    monthCount,
    baseAmount,
    unitPrice,
    priceText,
    hasFee,
  })
  return { ...fee, canEditToDate }
}

// Các bản chốt (kể cả đang sửa) của 1 học sinh ở 1 lớp, kỳ cũ trước
function periodClosings(db, classItem, member) {
  return db.feeClosings
    .filter((c) => c.classId === classItem.id && c.studentId === member.studentId && c.fromDate)
    .sort((a, b) => a.fromDate.localeCompare(b.fromDate))
}

// Ngày bắt đầu của kỳ đang tạm tính = ngày sau kỳ đã chốt cuối cùng
// (chưa chốt kỳ nào: ngày vào lớp; theo tháng: ngày 1 của tháng vào lớp)
export function openPeriodStart(db, classItem, member) {
  const last = periodClosings(db, classItem, member).slice(-1)[0]
  if (last) return addDays(last.toDate, 1)
  const start = studentStartDate(classItem, member)
  return isMonthly(classItem) ? `${start.slice(0, 7)}-01` : start
}

// Kỳ đang tạm tính của 1 học sinh, tính tới ngày toDate (không truyền = tới hôm nay / hết tháng này). Không có -> null
export function calcOpenPeriod(db, classItem, member, toDate) {
  const fromDate = openPeriodStart(db, classItem, member)
  if (toDate && toDate < fromDate) return null
  if (fromDate > periodEndLimit(classItem, member)) return null // đã chốt hết
  const fee = calcPeriodFee(db, classItem, member, fromDate, toDate)
  return fee.applicable ? fee : null
}

// ----- NHẮC CHỐT HỌC PHÍ (24/11/2026) -----
// Xem kỳ đang tạm tính của 1 học sinh đã tới lúc chốt chưa. Trả về null (chưa cần) hoặc { level: 'due' | 'soon', text }
//   'due' = Cần chốt, 'soon' = Sắp đến lúc chốt.
// - Theo buổi: mốc = số buổi / tuần của lịch cố định × 4 tuần (vd 2 buổi / tuần -> 8 buổi).
//   Số buổi ĐÃ DIỄN RA của lớp trong kỳ (không tính buổi hủy; hôm nay chỉ tính buổi đã hết giờ) >= mốc -> Cần chốt; còn 1 buổi nữa tới mốc -> Sắp đến lúc chốt.
//   Lớp chưa có lịch cố định thì không nhắc.
// - Theo tháng: kỳ còn tháng trước chưa chốt -> Cần chốt; từ ngày 25 của tháng này -> Sắp đến lúc chốt.
// - Theo khóa: không nhắc.
// - Học sinh đã rời lớp / lớp đã kết thúc mà còn kỳ chưa chốt -> Cần chốt (chốt nốt phần cuối).
export const CLOSE_WEEKS = 4
export const CLOSE_SOON_DAY = 25

export function closingReminder(classItem, member, fee) {
  if (!fee || fee.closed || fee.editing || !fee.hasFee || isCourse(classItem)) return null
  const today = todayISO()
  const ended = classItem.status === 'ended' || member.status === 'removed'

  if (isPerSession(classItem)) {
    // Đếm buổi ĐÃ DIỄN RA của lớp trong kỳ (người dùng chốt 24/11/2026): không tính buổi hủy; có mặt hay vắng đều tính;
    // buổi hôm nay chỉ tính khi đã qua giờ kết thúc
    const now = nowLocal().slice(11, 16)
    const held = fee.rows.filter((r) => r.session.date < today || r.session.end <= now).length
    if (held === 0) return null
    if (ended) return { level: 'due', text: `Cần chốt · ${held} buổi đã diễn ra` }
    const target = (classItem.schedule || []).length * CLOSE_WEEKS
    if (target === 0) return null
    if (held >= target) return { level: 'due', text: `Cần chốt · ${held}/${target} buổi đã diễn ra` }
    if (held === target - 1) return { level: 'soon', text: `Sắp đến lúc chốt · ${held}/${target} buổi đã diễn ra` }
    return null
  }

  if (isMonthly(classItem)) {
    const thisMonth = today.slice(0, 7)
    if (fee.fromDate.slice(0, 7) < thisMonth || ended) return { level: 'due', text: 'Cần chốt' }
    if (Number(today.slice(8, 10)) >= CLOSE_SOON_DAY) return { level: 'soon', text: 'Sắp đến lúc chốt (cuối tháng)' }
  }
  return null
}

// Đổi HÌNH THỨC học phí của lớp áp dụng từ ngày date (21/11/2026): mọi học sinh của lớp phải đã chốt hết học phí
// tới trước ngày đó (để không kỳ nào trộn 2 hình thức). Trả về số học sinh còn kỳ chưa chốt trước ngày date.
export function countUnclosedBefore(db, classItem, date) {
  return db.classMembers
    .filter((m) => m.classId === classItem.id)
    .filter((member) => {
      const end = studentEndDate(classItem, member)
      const lastDay = end < date ? end : addDays(date, -1) // ngày cuối cần chốt
      const fee = calcOpenPeriod(db, classItem, member, lastDay)
      return !!fee && fee.fromDate <= lastDay && fee.hasFee
    }).length
}

// Tính 1 kỳ theo khóa key (= ngày bắt đầu kỳ)
export function calcFee(db, classItem, member, key, toDate) {
  return calcPeriodFee(db, classItem, member, key, toDate)
}

// ---------------------------------------------------------------------
// 3. DANH SÁCH
// ---------------------------------------------------------------------
// Mọi kỳ có học phí của 1 học sinh trong 1 lớp, kỳ mới nhất lên trước: [fee...]
export function listStudentFees(db, classItem, member) {
  const fees = periodClosings(db, classItem, member).map((c) => calcPeriodFee(db, classItem, member, c.fromDate))
  const open = calcOpenPeriod(db, classItem, member)
  if (open) fees.push(open)
  return fees.reverse()
}

// Học phí xếp vào 1 tháng của các học sinh trong 1 lớp: [{ classItem, member, profile, fee }]
// Mỗi kỳ nằm ở tháng của ngày cuối kỳ (kỳ đang tạm tính: tháng này).
export function listClassMonthFees(db, classItem, month) {
  const rows = []
  db.classMembers
    .filter((m) => m.classId === classItem.id)
    .forEach((member) => {
      const profile = db.studentProfiles.find((p) => p.id === member.studentId)
      if (!profile) return
      listStudentFees(db, classItem, member)
        .filter((f) => f.month === month)
        .forEach((fee) => rows.push({ classItem, member, profile, fee }))
    })
  return rows
}

// Kỳ đang tạm tính của các học sinh trong lớp, tính tới ngày toDate (dùng cho hộp "Chốt học phí" cả lớp)
export function listClassOpenPeriods(db, classItem, toDate) {
  const rows = []
  db.classMembers
    .filter((m) => m.classId === classItem.id)
    .forEach((member) => {
      const profile = db.studentProfiles.find((p) => p.id === member.studentId)
      const fee = profile && calcOpenPeriod(db, classItem, member, toDate)
      if (fee) rows.push({ classItem, member, profile, fee })
    })
  return rows
}

// Cộng dồn số liệu cho 4 thẻ tổng hợp
export function sumFees(rows) {
  const total = rows.reduce((sum, r) => sum + r.fee.totalAmount, 0)
  const paid = rows.reduce((sum, r) => sum + r.fee.paidAmount, 0)
  const debtors = new Set(rows.filter((r) => r.fee.remaining > 0).map((r) => r.profile.id))
  return { total, paid, remaining: total - paid, debtorCount: debtors.size }
}

// ---------------------------------------------------------------------
// 4. CHỐT / SỬA HỌC PHÍ
// ---------------------------------------------------------------------
// Lớp theo tháng: chỉ chốt tới tháng hiện tại
export function canCloseMonth(month) {
  return month <= currentMonth()
}

// Bản chốt của 1 kỳ (fee: kết quả calcFee): lưu fromDate, toDate (mọi hình thức – 29/10/2026)
export function makeClosing(classItem, member, fee) {
  return {
    id: newId('fc'),
    classId: classItem.id,
    studentId: member.studentId,
    month: null,
    fromDate: fee.fromDate,
    toDate: fee.toDate,
    sessionCount: isPerSession(classItem) ? fee.sessionCount : null,
    baseAmount: fee.baseAmount,
    adjustmentTotal: fee.adjustmentTotal,
    totalAmount: fee.totalAmount,
    closedAt: todayISO(),
  }
}

// Buổi học ngày date của học sinh đã chốt học phí chưa (15/10/2026: đã chốt thì KHÔNG sửa điểm danh được,
// muốn sửa phải bấm "Sửa học phí" trước – kỳ đang sửa thì mở khóa). Ngày nằm trong 1 kỳ đã chốt.
// Lớp theo khóa: học phí không phụ thuộc điểm danh -> không khóa.
export function isFeeClosed(db, classItem, studentId, date) {
  if (isCourse(classItem)) return false
  return db.feeClosings.some(
    (c) => c.classId === classItem.id && c.studentId === studentId && !c.editingAt && c.fromDate && c.fromDate <= date && date <= c.toDate
  )
}

// Thêm 1 bản chốt mới (bản chốt cũ của cùng học sinh / lớp / kỳ nếu có thì được thay). Trả về db mới.
export function addClosing(db, closing) {
  const same = (c) => c.classId === closing.classId && c.studentId === closing.studentId && c.fromDate === closing.fromDate
  return { ...db, feeClosings: [...db.feeClosings.filter((c) => !same(c)), closing] }
}

// Sửa học phí kỳ đã chốt: đánh dấu đang sửa (mở khóa điểm danh, cho thêm / xóa điều chỉnh). Trả về db mới.
export function startEditClosing(db, closingId) {
  return { ...db, feeClosings: db.feeClosings.map((c) => (c.id === closingId ? { ...c, editingAt: todayISO() } : c)) }
}

// Kiểm tra trước khi lưu học phí đã sửa: phải thu không được nhỏ hơn số đã đóng. Hợp lệ -> ''
export function validateEditedFee(fee) {
  return fee.totalAmount < fee.paidAmount ? `Phải thu không được nhỏ hơn số đã đóng (${formatMoney(fee.paidAmount)}).` : ''
}

// Lưu học phí đã sửa vào CHÍNH bản chốt đó (giữ id, ngày chốt; khoản đã thu vẫn gắn kỳ này), hết đang sửa. fee: calcFee lúc đang sửa
export function saveEditedClosing(db, classItem, fee) {
  return {
    ...db,
    feeClosings: db.feeClosings.map((c) =>
      c.id === fee.closing.id
        ? {
            ...c,
            toDate: fee.toDate,
            sessionCount: isPerSession(classItem) ? fee.sessionCount : null,
            baseAmount: fee.baseAmount,
            adjustmentTotal: fee.adjustmentTotal,
            totalAmount: fee.totalAmount,
            editingAt: null,
            updatedAt: todayISO(),
          }
        : c
    ),
  }
}

// Chốt kỳ đang tạm tính của mọi học sinh trong lớp, tới ngày toDate (theo tháng: hết tháng của toDate;
// theo khóa: không cần truyền – chốt cả khóa). Trả về db mới.
export function closeClassPeriods(db, classItem, toDate) {
  let next = db
  listClassOpenPeriods(db, classItem, toDate)
    .filter((row) => !row.fee.editing)
    .forEach((row) => {
      next = addClosing(next, makeClosing(classItem, row.member, row.fee))
    })
  return next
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

export const ADJUST_REASON_MAX = 200

// Điều chỉnh (1 khoản / kỳ): SỐ TIỀN + LÝ DO, kiểm tra khi bấm "Lưu" (29/10/2026 – bỏ tự lưu).
// Để trống hoặc 0 = bỏ điều chỉnh (không cần lý do); phải là số nguyên (được âm); phải thu sau điều chỉnh không được âm;
// có số tiền thì bắt buộc lý do (tối đa 200 ký tự).
// baseAmount: tiền gốc của kỳ (chưa tính điều chỉnh); paidAmount: số đã đóng. Trả về { amount, reason } (câu lỗi từng ô, rỗng = hợp lệ).
export function validateAdjustment(form, baseAmount, paidAmount = 0) {
  const errors = {}
  const text = String(form.amount).trim()
  const value = text ? parseMoney(text) : 0
  if (Number.isNaN(value)) errors.amount = 'Số tiền phải là số nguyên (số âm là khoản trừ).'
  else if (baseAmount + value < 0) errors.amount = 'Khoản trừ làm phải thu nhỏ hơn 0.'
  else if (baseAmount + value < paidAmount) errors.amount = `Phải thu không được nhỏ hơn số đã đóng (${formatMoney(paidAmount)}).`
  if (value && !Number.isNaN(value)) {
    if (!form.reason.trim()) errors.reason = 'Vui lòng nhập lý do điều chỉnh.'
    else if (form.reason.trim().length > ADJUST_REASON_MAX) errors.reason = `Lý do tối đa ${ADJUST_REASON_MAX} ký tự.`
  }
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

// Khóa kỳ trên bản ghi: { fromDate } (fee: kết quả calcFee) – mọi hình thức (29/10/2026)
function keyFields(classItem, fee) {
  return { month: null, fromDate: fee.key }
}

// Lưu điều chỉnh của 1 kỳ (form: { amount, reason }): có rồi thì sửa (giữ id), chưa có thì thêm; để trống / 0 thì bỏ. Trả về db mới.
export function saveAdjustment(db, classItem, member, fee, form) {
  const isThis = sameKey(classItem, member, fee.key)
  const value = parseMoney(String(form.amount).trim() || '0')
  const reason = form.reason.trim()
  const rest = db.feeAdjustments.filter((a) => !isThis(a))
  if (!value) return { ...db, feeAdjustments: rest }
  const old = db.feeAdjustments.find(isThis)
  const item = old ? { ...old, amount: value, reason } : makeAdjustment(classItem, member, fee, value, reason)
  return { ...db, feeAdjustments: [...rest, item] }
}

export function makeAdjustment(classItem, member, fee, amount, reason) {
  return {
    id: newId('fa'),
    classId: classItem.id,
    studentId: member.studentId,
    ...keyFields(classItem, fee),
    amount,
    reason,
    createdAt: todayISO(),
  }
}

export function makePayment(classItem, member, fee, form) {
  return {
    id: newId('pm'),
    classId: classItem.id,
    studentId: member.studentId,
    ...keyFields(classItem, fee),
    amount: parseMoney(form.amount),
    paidAt: form.paidAt,
    method: form.method || null,
    note: form.note.trim() || null,
    createdAt: todayISO(),
  }
}

// ---------------------------------------------------------------------
// 6. CÔNG NỢ DỒN NHIỀU KỲ (09/10/2026)
// Nợ = các kỳ (tháng / đợt) ĐÃ CHỐT còn nợ (tháng tạm tính chưa chốt chưa tính là nợ). Học sinh đã gỡ khỏi lớp, lớp đã kết thúc
// vẫn tính: gỡ / kết thúc chỉ dừng phát sinh học phí mới, nợ cũ vẫn phải thu.
// ---------------------------------------------------------------------
// Công nợ của 1 học sinh trong 1 lớp: { total, months: [fee của các kỳ còn nợ, cũ nhất trước] }
export function studentDebt(db, classItem, member) {
  const months = listStudentFees(db, classItem, member)
    .filter((f) => f.closed && f.remaining > 0)
    .reverse()
  return { total: months.reduce((sum, f) => sum + f.remaining, 0), months }
}

// Công nợ mọi học sinh của gia sư (mọi lớp, kể cả lớp đã kết thúc và học sinh đã gỡ), nợ nhiều nhất trước:
// [{ classItem, member, profile, total, months }]
export function tutorDebts(db, tutorId) {
  const rows = []
  db.classes
    .filter((c) => c.tutorId === tutorId)
    .forEach((classItem) => {
      db.classMembers
        .filter((m) => m.classId === classItem.id)
        .forEach((member) => {
          const profile = db.studentProfiles.find((p) => p.id === member.studentId)
          const debt = studentDebt(db, classItem, member)
          if (profile && debt.total > 0) rows.push({ classItem, member, profile, ...debt })
        })
    })
  return rows.sort((a, b) => b.total - a.total)
}

// Công nợ GỘP THEO HỌC SINH (1 dòng / học sinh, cộng mọi lớp), nợ nhiều nhất trước:
// [{ profile, total, items: [{ classItem, member, total, months }] }]
export function tutorDebtsByStudent(db, tutorId) {
  const groups = []
  tutorDebts(db, tutorId).forEach((row) => {
    let group = groups.find((g) => g.profile.id === row.profile.id)
    if (!group) {
      group = { profile: row.profile, total: 0, items: [] }
      groups.push(group)
    }
    group.total += row.total
    group.items.push(row)
  })
  return groups.sort((a, b) => b.total - a.total)
}

// ---------------------------------------------------------------------
// 7. TỔNG QUAN HỌC PHÍ CỦA GIA SƯ (31/10/2026 – khung đầu trang Học phí)
// - total: tổng học phí phải thu của các kỳ ĐÃ CHỐT (kỳ tạm tính chưa tính)
// - paid: tổng đã nhận của các kỳ đó; remaining: còn nợ = total - paid
// - month: tháng đang xem ('YYYY-MM'); monthPayments: các khoản thu có NGÀY THU trong tháng đó (mới nhất trước); monthPaid: tổng
// ---------------------------------------------------------------------
export function tutorFeeOverview(db, tutorId, month) {
  const classes = db.classes.filter((c) => c.tutorId === tutorId)
  let total = 0
  let paid = 0
  classes.forEach((classItem) => {
    db.classMembers
      .filter((m) => m.classId === classItem.id)
      .forEach((member) => {
        listStudentFees(db, classItem, member)
          .filter((fee) => fee.closed)
          .forEach((fee) => {
            total += fee.totalAmount
            paid += fee.paidAmount
          })
      })
  })

  const monthPayments = db.payments
    .filter((p) => classes.some((c) => c.id === p.classId) && p.paidAt && p.paidAt.startsWith(month))
    .map((p) => ({
      payment: p,
      classItem: classes.find((c) => c.id === p.classId),
      profile: db.studentProfiles.find((s) => s.id === p.studentId),
    }))
    .sort((a, b) => b.payment.paidAt.localeCompare(a.payment.paidAt))
  const monthPaid = monthPayments.reduce((sum, x) => sum + x.payment.amount, 0)

  return { total, paid, remaining: total - paid, month, monthPayments, monthPaid }
}
