// Tab "Học phí" của Báo cáo thống kê (UC12) – số liệu tính bằng utils/fee.js (GĐ5f):
// tháng đã chốt lấy số đã chốt, tháng chưa chốt là tạm tính (gắn nhãn "Tạm tính").
// Props: report (kết quả feeReport), studentMode (đang xem 1 học sinh -> bảng theo tháng)
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts'
import { Wallet } from 'lucide-react'
import { formatMoney } from '../../utils/format'
import { monthLabel } from '../../utils/fee'
import Badge from '../../components/common/Badge'
import EmptyState from '../../components/common/EmptyState'
import { FeeStatusBadge } from '../fees/FeeParts'
import { StatCards, ReportTable, ChartCard, formatPercent } from './ReportParts'

// Trạng thái + nhãn "Tạm tính" nếu có tháng chưa chốt
function StatusCell({ row }) {
  return (
    <span className="inline-flex flex-wrap justify-end gap-1">
      <FeeStatusBadge status={row.status} />
      {row.status !== 'provisional' && row.hasProvisional && <Badge color="gray">Tạm tính</Badge>}
    </span>
  )
}

// Trục số tiền gọn: 1.200.000 -> 1,2tr
function shortMoney(value) {
  if (value >= 1000000) return `${Math.round(value / 100000) / 10}tr`
  if (value >= 1000) return `${Math.round(value / 1000)}k`
  return value
}

export default function FeeReport({ report, studentMode }) {
  if (report.count === 0) return <EmptyState icon={Wallet} title="Không có dữ liệu trong khoảng thời gian này" />

  const money = [
    { key: 'total', label: 'Phải thu', align: 'right', render: (r) => formatMoney(r.total) },
    { key: 'paid', label: 'Đã thu', align: 'right', render: (r) => <span className="text-brand-700">{formatMoney(r.paid)}</span> },
    {
      key: 'remaining',
      label: 'Còn nợ',
      align: 'right',
      render: (r) => <span className={r.remaining > 0 ? 'font-semibold text-red-600' : ''}>{formatMoney(r.remaining)}</span>,
    },
    { key: 'status', label: 'Trạng thái', align: 'right', render: (r) => <StatusCell row={r} /> },
  ]

  return (
    <>
      <StatCards
        items={[
          { label: 'Phải thu', value: formatMoney(report.total) },
          { label: 'Đã thu', value: formatMoney(report.paid), color: 'text-brand-700' },
          { label: 'Còn nợ', value: formatMoney(report.remaining), color: report.remaining > 0 ? 'text-red-600' : '' },
          { label: 'Tỷ lệ đã thu', value: formatPercent(report.rate) },
        ]}
      />

      <ChartCard title="Phải thu và Đã thu theo tháng">
        <BarChart data={report.chart} margin={{ top: 10, right: 16, left: -8, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="month" tick={{ fontSize: 12 }} />
          <YAxis tickFormatter={shortMoney} tick={{ fontSize: 12 }} />
          <Tooltip formatter={(value, name) => [formatMoney(value), name]} />
          <Legend />
          <Bar dataKey="total" name="Phải thu" fill="#aed6c8" radius={[4, 4, 0, 0]} />
          <Bar dataKey="paid" name="Đã thu" fill="#1f6f58" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ChartCard>

      <h3 className="mt-6 mb-2 font-semibold">{studentMode ? 'Chi tiết từng tháng' : 'Theo học sinh (còn nợ nhiều nhất lên đầu)'}</h3>
      {studentMode ? (
        <ReportTable
          rowKey={(r) => r.month}
          rows={report.monthsRows}
          columns={[{ key: 'month', label: 'Tháng', render: (r) => monthLabel(r.month) }, ...money]}
        />
      ) : (
        <ReportTable
          rowKey={(r) => `${r.classItem.id}-${r.profile.id}`}
          rows={report.students}
          columns={[
            { key: 'name', label: 'Học sinh', render: (r) => r.profile.fullName },
            { key: 'class', label: 'Lớp', render: (r) => r.classItem.name },
            ...money,
          ]}
        />
      )}
      <p className="mt-2 text-xs text-slate-500">Tháng chưa chốt là số tạm tính, có thể thay đổi. Tháng đã chốt lấy số tiền đã chốt.</p>
    </>
  )
}
