// Các hàm xử lý ngày dạng chuỗi 'YYYY-MM-DD' (theo giờ máy người dùng)
import { dayLabel } from './format'

// 'YYYY-MM-DD' -> đối tượng Date (0 giờ, giờ máy)
export function parseISO(iso) {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, month - 1, day)
}

// Date -> 'YYYY-MM-DD'
export function toISO(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

// Cộng / trừ số ngày: addDays('2026-09-30', 1) -> '2026-10-01'
export function addDays(iso, days) {
  const date = parseISO(iso)
  date.setDate(date.getDate() + days)
  return toISO(date)
}

// Thứ trong tuần theo JavaScript: 0 = Chủ nhật, 1 = Thứ 2 ... 6 = Thứ 7
export function weekDayOf(iso) {
  return parseISO(iso).getDay()
}

// Ngày Thứ 2 của tuần chứa ngày iso
export function startOfWeek(iso) {
  const day = weekDayOf(iso)
  const diff = day === 0 ? -6 : 1 - day // Chủ nhật lùi 6 ngày, các ngày khác lùi về Thứ 2
  return addDays(iso, diff)
}

// Ngày đầu và ngày cuối của tháng chứa ngày iso
export function monthRange(iso) {
  const date = parseISO(iso)
  const first = new Date(date.getFullYear(), date.getMonth(), 1)
  const last = new Date(date.getFullYear(), date.getMonth() + 1, 0)
  return { from: toISO(first), to: toISO(last) }
}

// Cộng / trừ số tháng, trả về ngày 1 của tháng mới
export function addMonths(iso, months) {
  const date = parseISO(iso)
  return toISO(new Date(date.getFullYear(), date.getMonth() + months, 1))
}

// '2026-09-29' -> '29/09'
export function formatShortDate(iso) {
  const [, month, day] = iso.split('-')
  return `${day}/${month}`
}

// '2026-09-29' -> 'Thứ 3, 29/09/2026'
export function formatDayDate(iso) {
  const [year, month, day] = iso.split('-')
  return `${dayLabel(weekDayOf(iso))}, ${day}/${month}/${year}`
}

// '2026-09' -> 'Tháng 09/2026'
export function formatMonth(iso) {
  const [year, month] = iso.split('-')
  return `Tháng ${month}/${year}`
}

// ----- Ngày giờ dạng 'YYYY-MM-DDTHH:mm' (giờ máy) – dùng cho hạn nộp, thời gian nộp bài (GĐ5d) -----

// Thời điểm hiện tại: '2026-09-28T20:15' (so sánh 2 chuỗi cùng dạng này là so sánh thời gian)
export function nowLocal() {
  const d = new Date()
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')
  return `${toISO(d)}T${hours}:${minutes}`
}

// '2026-09-29T21:00' -> '29/09/2026 21:00'
export function formatDateTime(value) {
  if (!value) return '—'
  const [date, time] = value.split('T')
  const [year, month, day] = date.split('-')
  return `${day}/${month}/${year} ${time.slice(0, 5)}`
}
