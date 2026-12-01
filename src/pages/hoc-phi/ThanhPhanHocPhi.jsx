// Các phần dùng chung của màn hình Học phí (GĐ5f)
import { formatMoney } from '../../utils/format'
import { FEE_STATUS } from '../../utils/fee'
import Badge from '../../components/common/Badge'

// Nhãn trạng thái học phí: Tạm tính / Chưa đóng / Đóng một phần / Đã đóng đủ
export function FeeStatusBadge({ status }) {
  return <Badge color={FEE_STATUS[status].color}>{FEE_STATUS[status].label}</Badge>
}

// 4 thẻ số: Phải thu, Đã thu, Còn nợ, Số học sinh còn nợ
export function FeeStatCards({ summary }) {
  const items = [
    { label: 'Phải thu', value: formatMoney(summary.total) },
    { label: 'Đã thu', value: formatMoney(summary.paid), color: 'text-brand-700' },
    { label: 'Còn nợ', value: formatMoney(summary.remaining), color: summary.remaining > 0 ? 'text-red-600' : '' },
    { label: 'Số học sinh còn nợ', value: summary.debtorCount },
  ]
  return (
    <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-xs text-slate-500">{item.label}</p>
          <p className={`mt-1 text-lg font-semibold break-words ${item.color || ''}`}>{item.value}</p>
        </div>
      ))}
    </div>
  )
}
