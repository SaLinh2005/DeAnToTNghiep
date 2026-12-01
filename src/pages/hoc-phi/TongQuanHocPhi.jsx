// Khung TỔNG QUAN đầu trang Học phí của gia sư (31/10/2026 – theo ảnh mẫu):
// tiêu đề "Học phí" + 4 số: Tổng học phí phải thu · Đã nhận · Còn nợ (tính trên các kỳ ĐÃ CHỐT) · Thu trong tháng <m>.
// "Thu trong tháng" có nút ◀ ▶ để xem các tháng trước; nút "Xem các khoản thu" mở danh sách từng khoản thu của tháng đó
// (ngày thu, học sinh, lớp, cách đóng, số tiền). Tính toán ở fee.js tutorFeeOverview.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { formatDate, formatMoney } from '../../utils/format'
import { currentMonth, shiftMonth, tutorFeeOverview, PAYMENT_METHODS } from '../../utils/fee'

// 1 ô số: nhãn nhỏ + số to
function Stat({ label, value, color = '', children }) {
  return (
    <div>
      <div className="flex items-center gap-1 text-xs text-slate-500">{children || label}</div>
      <p className={`mt-1 text-2xl font-bold ${color}`}>{value}</p>
    </div>
  )
}

export default function FeeOverview() {
  const { db } = useData()
  const { currentUser } = useAuth()
  const thisMonth = currentMonth()
  const [month, setMonth] = useState(thisMonth) // tháng đang xem ở ô "Thu trong tháng"
  const [showList, setShowList] = useState(false) // mở danh sách các khoản thu của tháng
  const o = tutorFeeOverview(db, currentUser.id, month)
  const [year, mm] = month.split('-')

  return (
    <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h1 className="text-2xl font-semibold tracking-tight">Học phí</h1>
      <p className="mt-0.5 text-sm text-slate-500">Theo dõi thu nhập từ việc dạy học</p>

      {/* ----- 4 số: máy tính 4 cột, điện thoại 2 cột ----- */}
      <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-5 lg:grid-cols-4">
        <Stat label="Tổng học phí phải thu" value={formatMoney(o.total)} />
        <Stat label="Đã nhận" value={formatMoney(o.paid)} color="text-brand-700" />
        <Stat label="Còn nợ" value={formatMoney(o.remaining)} color={o.remaining > 0 ? 'text-red-600' : ''} />
        <Stat value={formatMoney(o.monthPaid)}>
          {/* Nút chuyển tháng ngay cạnh nhãn – không cho đi quá tháng này */}
          <button type="button" onClick={() => setMonth(shiftMonth(month, -1))} className="rounded p-0.5 hover:bg-slate-100" aria-label="Tháng trước">
            <ChevronLeft size={14} />
          </button>
          <span>Thu trong tháng {Number(mm)}/{year}</span>
          <button
            type="button"
            onClick={() => setMonth(shiftMonth(month, 1))}
            disabled={month >= thisMonth}
            className="rounded p-0.5 hover:bg-slate-100 disabled:opacity-30"
            aria-label="Tháng sau"
          >
            <ChevronRight size={14} />
          </button>
        </Stat>
      </div>

      {/* ----- Các khoản đã thu trong tháng đang xem ----- */}
      <div className="mt-4 border-t border-slate-100 pt-3">
        <button
          type="button"
          onClick={() => setShowList(!showList)}
          className="flex items-center gap-1 text-sm font-medium text-brand-700 hover:underline"
          aria-expanded={showList}
        >
          <ChevronDown size={16} className={`transition-transform ${showList ? 'rotate-180' : ''}`} />
          Xem các khoản thu tháng {Number(mm)}/{year} ({o.monthPayments.length})
        </button>
        {showList &&
          (o.monthPayments.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">Tháng này chưa thu khoản nào.</p>
          ) : (
            <ul className="mt-2 divide-y divide-slate-100 text-sm">
              {o.monthPayments.map(({ payment, classItem, profile }) => (
                <li key={payment.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                  <div className="min-w-0">
                    <Link to={`/day-hoc/hoc-phi/${classItem.id}/${payment.studentId}`} className="font-medium text-brand-700 hover:underline">
                      {profile?.fullName || 'Học sinh'}
                    </Link>
                    <span className="text-slate-500"> · {classItem.name}</span>
                    <p className="text-xs text-slate-500">
                      {formatDate(payment.paidAt)}
                      {payment.method && ` · ${PAYMENT_METHODS[payment.method]}`}
                      {payment.note && ` · ${payment.note}`}
                    </p>
                  </div>
                  <span className="font-semibold">{formatMoney(payment.amount)}</span>
                </li>
              ))}
            </ul>
          ))}
      </div>
    </section>
  )
}
