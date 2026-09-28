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

// Phần trăm: 85.7% (null -> '—')
export function formatRate(value) {
  return value === null || value === undefined ? '—' : `${value}%`
}
