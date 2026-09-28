// Tab "Chuyên cần" của Báo cáo thống kê (UC12)
// Props: report (kết quả attendanceReport trong utils/report.js), studentMode (đang xem 1 học sinh -> bảng theo tháng)
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { CalendarX2, AlertTriangle } from 'lucide-react'
import { monthLabel } from '../../utils/fee'
import { LOW_ATTENDANCE_RATE } from '../../utils/report'
import EmptyState from '../../components/common/EmptyState'
import { StatCards, ReportTable, ChartCard, formatPercent } from './ReportParts'

// Tỷ lệ có mặt dưới 80% -> chữ đỏ
function RateText({ rate }) {
  const low = rate !== null && rate < LOW_ATTENDANCE_RATE
  return <span className={low ? 'font-semibold text-red-600' : ''}>{formatPercent(rate)}</span>
}

export default function AttendanceReport({ report, studentMode }) {
  const unmarkedNote = report.unmarked > 0 && (
    <p className="mb-4 flex items-center gap-1 text-xs text-amber-700">
      <AlertTriangle size={14} /> Có {report.unmarked} buổi đã tới ngày nhưng chưa điểm danh, không tính vào báo cáo.
    </p>
  )

  if (report.total === 0) {
    return (
      <>
        {unmarkedNote}
        <EmptyState icon={CalendarX2} title="Không có dữ liệu trong khoảng thời gian này" />
      </>
    )
  }

  const counts = [
    { key: 'total', label: 'Số buổi', align: 'right', render: (r) => r.total },
    { key: 'present', label: 'Có mặt', align: 'right', render: (r) => r.present },
    { key: 'excused', label: 'Vắng có phép', align: 'right', render: (r) => r.excused },
    { key: 'unexcused', label: 'Vắng không phép', align: 'right', render: (r) => r.unexcused },
    { key: 'rate', label: 'Tỷ lệ có mặt', align: 'right', render: (r) => <RateText rate={r.rate} /> },
  ]
  const lowRow = (r) => (r.rate !== null && r.rate < LOW_ATTENDANCE_RATE ? 'bg-red-50' : '')

  return (
    <>
      <StatCards
        items={[
          { label: 'Số buổi đã điểm danh', value: report.sessionCount },
          { label: 'Tỷ lệ có mặt', value: formatPercent(report.rate), color: report.rate < LOW_ATTENDANCE_RATE ? 'text-red-600' : 'text-brand-700' },
          { label: 'Vắng có phép', value: report.excused },
          { label: 'Vắng không phép', value: report.unexcused, color: report.unexcused > 0 ? 'text-red-600' : '' },
        ]}
      />
      {unmarkedNote}

      <ChartCard title="Tỷ lệ có mặt theo tháng (%)">
        <LineChart data={report.chart} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="month" tick={{ fontSize: 12 }} />
          <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
          <Tooltip formatter={(value) => [formatPercent(value), 'Tỷ lệ có mặt']} />
          <Line type="monotone" dataKey="rate" stroke="#1f6f58" strokeWidth={2} dot={{ r: 4 }} connectNulls />
        </LineChart>
      </ChartCard>

      <h3 className="mt-6 mb-2 font-semibold">{studentMode ? 'Chi tiết từng tháng' : 'Theo học sinh'}</h3>
      {studentMode ? (
        <ReportTable
          rowKey={(r) => r.month}
          rowClass={lowRow}
          rows={report.monthsRows}
          columns={[{ key: 'month', label: 'Tháng', render: (r) => monthLabel(r.month) }, ...counts]}
        />
      ) : (
        <ReportTable
          rowKey={(r) => `${r.classItem.id}-${r.profile.id}`}
          rowClass={lowRow}
          rows={report.students}
          columns={[
            { key: 'name', label: 'Học sinh', render: (r) => r.profile.fullName },
            { key: 'class', label: 'Lớp', render: (r) => r.classItem.name },
            ...counts,
          ]}
        />
      )}
      <p className="mt-2 text-xs text-slate-500">Tỷ lệ có mặt dưới {LOW_ATTENDANCE_RATE}% được tô màu cảnh báo. Buổi bị hủy không tính.</p>
    </>
  )
}
