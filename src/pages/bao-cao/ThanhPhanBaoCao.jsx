// Các phần dùng chung của trang Báo cáo thống kê (GĐ5h):
// - StatCards: 4 thẻ số (điện thoại 2 cột, máy tính 4 cột)
// - ReportTable: bảng trên máy tính, dạng thẻ trên điện thoại
// - ChartCard: khung biểu đồ tự co giãn theo bề rộng (recharts ResponsiveContainer)
// - formatPercent: '85.7%' (null -> '—')
import { ResponsiveContainer } from 'recharts'
import Card from '../../components/common/Card'

export function formatPercent(value) {
  return value === null || value === undefined ? '—' : `${value}%`
}

// items: [{ label, value, color? }]
export function StatCards({ items }) {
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

// columns: [{ key, label, render(row), align: 'right' }]; rows: mảng dữ liệu; rowKey(row); rowClass(row) (tô màu cảnh báo)
export function ReportTable({ columns, rows, rowKey, rowClass = () => '' }) {
  return (
    <>
      {/* Máy tính: bảng */}
      <div className="hidden overflow-x-auto rounded-xl border border-slate-200 bg-white md:block">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500">
            <tr>
              {columns.map((c) => (
                <th key={c.key} className={`px-4 py-2 font-medium ${c.align === 'right' ? 'text-right' : 'text-left'}`}>{c.label}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row) => (
              <tr key={rowKey(row)} className={rowClass(row)}>
                {columns.map((c) => (
                  <td key={c.key} className={`px-4 py-2.5 ${c.align === 'right' ? 'text-right' : ''}`}>{c.render(row)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Điện thoại: mỗi dòng là 1 thẻ "nhãn: giá trị" */}
      <ul className="space-y-2 md:hidden">
        {rows.map((row) => (
          <li key={rowKey(row)} className={`rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm ${rowClass(row)}`}>
            <p className="mb-1 font-medium">{columns[0].render(row)}</p>
            <dl className="grid grid-cols-2 gap-x-3 gap-y-1">
              {columns.slice(1).map((c) => (
                <div key={c.key} className="contents">
                  <dt className="text-slate-500">{c.label}</dt>
                  <dd className="text-right">{c.render(row)}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </>
  )
}

// Khung biểu đồ: children là 1 biểu đồ recharts (LineChart, BarChart...)
export function ChartCard({ title, children, height = 260 }) {
  return (
    <Card title={title}>
      <div style={{ height }} className="w-full">
        <ResponsiveContainer width="100%" height="100%">
          {children}
        </ResponsiveContainer>
      </div>
    </Card>
  )
}
