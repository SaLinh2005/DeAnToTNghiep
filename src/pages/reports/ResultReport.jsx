// Tab "Kết quả học tập" của Báo cáo thống kê (UC12) – bài ĐÃ GIAO có hạn nộp trong khoảng thời gian.
// Điểm trung bình chỉ tính bài đã chấm có điểm (flashcard không có điểm nên không tính).
// Props: report (kết quả resultReport), studentMode (đang xem 1 học sinh -> bảng theo tháng)
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { ClipboardList } from 'lucide-react'
import { monthLabel } from '../../utils/fee'
import EmptyState from '../../components/common/EmptyState'
import { StatCards, ReportTable, ChartCard, formatPercent } from './ReportParts'

function scoreText(value) {
  return value === null ? '—' : `${value}/10`
}

export default function ResultReport({ report, studentMode }) {
  if (report.pairCount === 0) return <EmptyState icon={ClipboardList} title="Không có dữ liệu trong khoảng thời gian này" />

  const cols = [
    { key: 'assigned', label: 'Số bài được giao', align: 'right', render: (r) => r.assigned },
    { key: 'submitted', label: 'Đã nộp', align: 'right', render: (r) => r.submitted },
    { key: 'overdue', label: 'Quá hạn', align: 'right', render: (r) => <span className={r.overdue > 0 ? 'font-semibold text-red-600' : ''}>{r.overdue}</span> },
    { key: 'average', label: 'Điểm TB', align: 'right', render: (r) => scoreText(r.average) },
    { key: 'flashcard', label: 'Hoàn thành flashcard', align: 'right', render: (r) => formatPercent(r.flashcardRate) },
  ]

  return (
    <>
      <StatCards
        items={[
          { label: 'Số bài đã giao', value: report.assignmentCount },
          { label: 'Tỷ lệ nộp bài', value: formatPercent(report.submitRate) },
          { label: 'Điểm trung bình', value: scoreText(report.average), color: 'text-brand-700' },
          { label: 'Số bài quá hạn chưa nộp', value: report.overdue, color: report.overdue > 0 ? 'text-red-600' : '' },
        ]}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Điểm trung bình theo tháng">
          <LineChart data={report.scoreChart} margin={{ top: 10, right: 16, left: -24, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
            <YAxis domain={[0, 10]} tick={{ fontSize: 12 }} />
            <Tooltip formatter={(value) => [scoreText(value), 'Điểm trung bình']} />
            <Line type="monotone" dataKey="average" stroke="#1f6f58" strokeWidth={2} dot={{ r: 4 }} connectNulls />
          </LineChart>
        </ChartCard>
        <ChartCard title="Phân bố điểm (số bài đã chấm)">
          <BarChart data={report.distribution} margin={{ top: 10, right: 16, left: -24, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="label" tick={{ fontSize: 12 }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
            <Tooltip formatter={(value) => [value, 'Số bài']} />
            <Bar dataKey="count" name="Số bài" fill="#d99a1e" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ChartCard>
      </div>

      <h3 className="mt-6 mb-2 font-semibold">{studentMode ? 'Chi tiết từng tháng (theo hạn nộp)' : 'Theo học sinh'}</h3>
      {studentMode ? (
        <ReportTable
          rowKey={(r) => r.month}
          rows={report.monthsRows}
          columns={[{ key: 'month', label: 'Tháng', render: (r) => monthLabel(r.month) }, ...cols]}
        />
      ) : (
        <ReportTable
          rowKey={(r) => `${r.classItem.id}-${r.profile.id}`}
          rows={report.students}
          columns={[
            { key: 'name', label: 'Học sinh', render: (r) => r.profile.fullName },
            { key: 'class', label: 'Lớp', render: (r) => r.classItem.name },
            ...cols,
          ]}
        />
      )}
      <p className="mt-2 text-xs text-slate-500">
        Điểm trung bình chỉ tính bài đã chấm có điểm; flashcard không tính điểm, "Hoàn thành flashcard" là tỷ lệ thẻ đã thuộc trung bình của các bài flashcard đã nộp.
      </p>
    </>
  )
}
