// Các hàm định dạng / xử lý chữ dùng chung

// Đổi ngày '2026-05-10' -> '10/05/2026'
export function formatDate(isoDate) {
  if (!isoDate) return '—'
  const [year, month, day] = isoDate.split('-')
  return `${day}/${month}/${year}`
}

// Ngày hôm nay dạng 'YYYY-MM-DD' (theo giờ máy người dùng)
export function todayISO() {
  const d = new Date()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${month}-${day}`
}

// Chuẩn hóa chữ để tìm kiếm: bỏ dấu tiếng Việt, chữ thường, bỏ khoảng trắng 2 đầu
// vd: 'Nguyễn Thị Lan' -> 'nguyen thi lan', 'Đỗ' -> 'do'
export function normalizeText(text) {
  if (!text) return ''
  return String(text)
    .normalize('NFD') // tách chữ và dấu: 'ễ' -> 'e' + dấu
    .replace(/[̀-ͯ]/g, '') // xóa các dấu
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim()
}

// ----- Tiền -----

// Thêm dấu chấm ngăn cách hàng nghìn: 150000 -> '150.000'
export function formatNumber(value) {
  if (value === '' || value === null || value === undefined) return ''
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

// 150000 -> '150.000đ'
export function formatMoney(value) {
  return `${formatNumber(value || 0)}đ`
}

// Tên hình thức học phí
export const FEE_TYPES = {
  per_session: { label: 'Theo buổi', unit: 'buổi' },
  monthly: { label: 'Theo tháng', unit: 'tháng' },
  course: { label: 'Theo khóa', unit: 'khóa' },
}

// Hình thức + mức học phí: ('per_session', 150000) -> '150.000đ/buổi'
// Mức phí trống (null) -> 'Chưa thiết lập học phí'
export function formatFee(feeType, amount) {
  if (amount === null || amount === undefined) return 'Chưa thiết lập học phí'
  const type = FEE_TYPES[feeType]
  return type ? `${formatMoney(amount)}/${type.unit}` : formatMoney(amount)
}

// ----- Thứ trong tuần và lịch -----
// day theo JavaScript: 0 = Chủ nhật, 1 = Thứ 2, ..., 6 = Thứ 7

// Thứ tự hiển thị: Thứ 2 -> Chủ nhật
export const WEEK_DAYS = [1, 2, 3, 4, 5, 6, 0]

export function dayLabel(day) {
  return Number(day) === 0 ? 'Chủ nhật' : `Thứ ${Number(day) + 1}`
}

// Vị trí của 1 thứ trong tuần (Thứ 2 = 0 ... Chủ nhật = 6) để sắp xếp
function dayOrder(day) {
  return WEEK_DAYS.indexOf(Number(day))
}

// Sắp xếp các dòng lịch theo thứ rồi theo giờ bắt đầu
export function sortSchedule(schedule) {
  return [...schedule].sort((a, b) => dayOrder(a.day) - dayOrder(b.day) || a.start.localeCompare(b.start))
}

// Lịch cố định -> chữ, gộp các thứ cùng giờ:
//   [{day:2,18:00-19:30},{day:4,18:00-19:30}] -> 'Thứ 3, Thứ 5 | 18:00-19:30'
//   Khác giờ thì nối bằng dấu ';' -> 'Thứ 2 | 18:00-19:30; Thứ 7 | 09:00-10:30'
export function formatSchedule(schedule) {
  if (!schedule || schedule.length === 0) return 'Chưa có lịch cố định'
  const groups = [] // mỗi nhóm: { time: '18:00-19:30', days: [2, 4] }
  sortSchedule(schedule).forEach((slot) => {
    const time = `${slot.start}-${slot.end}`
    const group = groups.find((g) => g.time === time)
    if (group) group.days.push(slot.day)
    else groups.push({ time, days: [slot.day] })
  })
  return groups.map((g) => `${g.days.map(dayLabel).join(', ')} | ${g.time}`).join('; ')
}
