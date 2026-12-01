// Các phần dùng chung của Trang chủ (GĐ4)
// (không dùng StatCards của trang Báo cáo để Trang chủ không phải tải thư viện biểu đồ)

// Tiêu đề 1 nhóm khối: Dạy học / Học tập / Con của tôi
export function SectionTitle({ children }) {
  return <h2 className="mb-3 text-lg font-semibold">{children}</h2>
}

// Lưới ô số liệu: điện thoại 2 cột, máy tính 4 cột. items: [{ label, value, color? }]
export function MiniStats({ items }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-xs text-slate-500">{item.label}</p>
          <p className={`mt-1 text-lg font-semibold break-words ${item.color || ''}`}>{item.value}</p>
        </div>
      ))}
    </div>
  )
}

// Dòng chữ nhỏ khi khối không có dữ liệu
export function EmptyLine({ children }) {
  return <p className="text-sm text-slate-500">{children}</p>
}

// Tên thứ đầy đủ: 'Thứ Hai, 28/09/2026'
const WEEKDAY_NAMES = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy']
export function formatLongDate(iso) {
  const [year, month, day] = iso.split('-')
  const weekday = new Date(Number(year), Number(month) - 1, Number(day)).getDay()
  return `${WEEKDAY_NAMES[weekday]}, ${day}/${month}/${year}`
}

// Tiền rút gọn cho thẻ số Trang chủ: 8.600.000 -> '8,6tr'; 450.000 -> '450k' (31/10/2026)
export function formatShortMoney(amount) {
  const value = amount || 0
  if (value >= 1000000) return `${String(Math.round(value / 100000) / 10).replace('.', ',')}tr`
  if (value >= 1000) return `${Math.round(value / 1000)}k`
  return `${value}đ`
}

// Lời chào theo giờ: trước 12h buổi sáng, trước 18h buổi chiều, còn lại buổi tối
export function greetingByHour(hour = new Date().getHours()) {
  if (hour < 12) return 'Chào buổi sáng'
  if (hour < 18) return 'Chào buổi chiều'
  return 'Chào buổi tối'
}

// Phần trăm: 85.7% (null -> '—')
export function formatRate(value) {
  return value === null || value === undefined ? '—' : `${value}%`
}
