// Học phí phía học sinh / phụ huynh (UC17 Theo dõi học phí) – CHỈ XEM, không có nút thanh toán.
// 25/10/2026: hiện dạng DANH SÁCH GỌN – mỗi kỳ (tháng; lớp theo buổi: đợt) 1 dòng: Lớp · Kỳ · Phải thu · Đã đóng · Còn nợ · Trạng thái;
// bấm vào dòng để mở / thu chi tiết (buổi học, điều chỉnh, lịch sử thanh toán). Có lọc theo lớp khi học nhiều lớp.
// Trên cùng: Tổng còn nợ, Tạm tính, mã QR + tài khoản chuyển khoản của gia sư.
// Props: memberships: [{ classItem, profile }] (lớp đang học của học sinh / của con)
import { useState } from 'react'
import { Wallet, ChevronDown } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { formatMoney, formatDate } from '../../utils/format'
import { listStudentFees } from '../../utils/fee'
import EmptyState from '../../components/common/EmptyState'
import Select from '../../components/common/Select'
import { FeeStatusBadge } from './ThanhPhanHocPhi'
import FeeMonthBreakdown from './ChiTietTienThang'
import { PaymentQrView } from './MaQrNhanHocPhi'

// Tên kỳ: tháng / đợt đã chốt; đợt đang tạm tính -> "Đợt từ dd/mm/yyyy đến nay"
function feeName(fee) {
  return fee.closed || !fee.perSession ? fee.label : `Đợt từ ${formatDate(fee.fromDate)} đến nay`
}

export default function FeeViewList({ memberships }) {
  const { db } = useData()
  const [classId, setClassId] = useState('') // lọc lớp ('' = tất cả)
  const [openKey, setOpenKey] = useState(null) // dòng đang mở chi tiết

  // Mọi kỳ có học phí của các lớp: [{ classItem, fee }], kỳ mới nhất trước trong từng lớp
  const rows = memberships.flatMap(({ classItem, profile }) => {
    const member = db.classMembers.find((m) => m.classId === classItem.id && m.studentId === profile.id)
    return member ? listStudentFees(db, classItem, member).map((fee) => ({ classItem, fee })) : []
  })

  if (rows.length === 0) return <EmptyState icon={Wallet} title="Chưa có học phí nào." />

  const closedDebt = rows.filter((r) => r.fee.closed).reduce((sum, r) => sum + r.fee.remaining, 0)
  const provisional = rows.filter((r) => !r.fee.closed).reduce((sum, r) => sum + r.fee.remaining, 0)
  const classes = memberships.map((m) => m.classItem).filter((c) => rows.some((r) => r.classItem.id === c.id))
  const shown = rows.filter((r) => !classId || r.classItem.id === classId)

  return (
    <div className="space-y-4">
      {/* Tổng còn nợ */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-xs text-slate-500">Tổng còn nợ (các kỳ đã chốt)</p>
          <p className={`mt-1 text-xl font-semibold ${closedDebt > 0 ? 'text-red-600' : 'text-brand-700'}`}>{formatMoney(closedDebt)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-xs text-slate-500">Tạm tính các kỳ chưa chốt</p>
          <p className="mt-1 text-xl font-semibold">{formatMoney(provisional)}</p>
        </div>
      </div>

      {/* Mã QR + tài khoản chuyển khoản của gia sư */}
      <PaymentQrView memberships={memberships} />

      {/* ----- Danh sách các kỳ học phí ----- */}
      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3">
          <h2 className="font-semibold">Học phí theo kỳ</h2>
          {classes.length > 1 && (
            <Select value={classId} onChange={(e) => setClassId(e.target.value)} aria-label="Lọc theo lớp" className="w-auto py-1.5">
              <option value="">Tất cả lớp</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
          )}
        </div>

        {/* Dòng tiêu đề cột (máy tính) */}
        <div className="hidden grid-cols-[1.4fr_1.4fr_1fr_1fr_1fr_8rem_1.5rem] gap-3 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-500 md:grid">
          <span>Lớp</span>
          <span>Kỳ</span>
          <span className="text-right">Phải thu</span>
          <span className="text-right">Đã đóng</span>
          <span className="text-right">Còn nợ</span>
          <span>Trạng thái</span>
          <span />
        </div>

        <ul className="divide-y divide-slate-100">
          {shown.map(({ classItem, fee }) => {
            const key = `${classItem.id}-${fee.key}`
            const open = openKey === key
            return (
              <li key={key}>
                <button
                  type="button"
                  onClick={() => setOpenKey(open ? null : key)}
                  aria-expanded={open}
                  className="grid w-full grid-cols-[1fr_auto] gap-x-3 gap-y-1 px-4 py-3 text-left text-sm hover:bg-slate-50 md:grid-cols-[1.4fr_1.4fr_1fr_1fr_1fr_8rem_1.5rem] md:items-center"
                >
                  {/* Điện thoại: 2 dòng gọn; máy tính: đủ cột */}
                  <span className="min-w-0 truncate font-medium md:font-normal">{classItem.name}</span>
                  <span className="md:hidden"><FeeStatusBadge status={fee.status} /></span>
                  <span className="text-slate-600">
                    {feeName(fee)}
                    {!fee.closed && <span className="block text-xs text-slate-400">Tạm tính</span>}
                  </span>
                  <span className="text-right md:text-right">{formatMoney(fee.totalAmount)}</span>
                  <span className="hidden text-right text-brand-700 md:block">{formatMoney(fee.paidAmount)}</span>
                  <span className={`col-span-2 text-xs md:col-span-1 md:text-right md:text-sm ${fee.remaining > 0 ? 'font-semibold text-red-600' : ''}`}>
                    <span className="md:hidden">Đã đóng {formatMoney(fee.paidAmount)} · Còn nợ </span>
                    {formatMoney(fee.remaining)}
                  </span>
                  <span className="hidden md:block"><FeeStatusBadge status={fee.status} /></span>
                  <ChevronDown size={16} className={`hidden text-slate-400 transition-transform md:block ${open ? 'rotate-180' : ''}`} />
                </button>
                {open && (
                  <div className="border-t border-slate-100 bg-slate-50 px-4 py-3">
                    <FeeMonthBreakdown classItem={classItem} fee={fee} paidLabel="Đã đóng" />
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </div>

      <p className="text-xs text-slate-500">Bấm vào 1 kỳ để xem chi tiết. Học phí đóng trực tiếp cho gia sư, hệ thống không có thanh toán online.</p>
    </div>
  )
}
