// Học phí phía học sinh / phụ huynh (UC17 Theo dõi học phí) – CHỈ XEM, không có nút thanh toán.
// Theo từng lớp, từng tháng: số buổi tính tiền (lớp theo buổi), phải thu, điều chỉnh (kèm lý do),
// đã đóng, còn nợ, trạng thái, lịch sử thanh toán. Tháng chưa chốt có nhãn "Tạm tính - có thể thay đổi".
// Props: memberships: [{ classItem, profile }] (lớp đang học của học sinh / của con)
import { Wallet } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { formatMoney, FEE_TYPES } from '../../utils/format'
import { monthLabel, listStudentFeeMonths } from '../../utils/fee'
import Card from '../../components/common/Card'
import EmptyState from '../../components/common/EmptyState'
import { FeeStatusBadge } from './FeeParts'
import FeeMonthBreakdown from './FeeMonthBreakdown'
import { PaymentQrView } from './PaymentQr'

export default function FeeViewList({ memberships }) {
  const { db } = useData()

  // Các lớp + các tháng có học phí
  const groups = memberships
    .map(({ classItem, profile }) => {
      const member = db.classMembers.find((m) => m.classId === classItem.id && m.studentId === profile.id)
      return { classItem, fees: member ? listStudentFeeMonths(db, classItem, member) : [] }
    })
    .filter((g) => g.fees.length > 0)

  if (groups.length === 0) return <EmptyState icon={Wallet} title="Chưa có học phí nào." />

  const allFees = groups.flatMap((g) => g.fees)
  const closedDebt = allFees.filter((f) => f.closed).reduce((sum, f) => sum + f.remaining, 0)
  const provisional = allFees.filter((f) => !f.closed).reduce((sum, f) => sum + f.remaining, 0)

  return (
    <div className="space-y-4">
      {/* Tổng còn nợ */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-xs text-slate-500">Tổng còn nợ (các tháng đã chốt)</p>
          <p className={`mt-1 text-xl font-semibold ${closedDebt > 0 ? 'text-red-600' : 'text-brand-700'}`}>{formatMoney(closedDebt)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-xs text-slate-500">Tạm tính các tháng chưa chốt</p>
          <p className="mt-1 text-xl font-semibold">{formatMoney(provisional)}</p>
        </div>
      </div>

      {groups.map(({ classItem, fees }) => (
        <Card key={classItem.id} title={`${classItem.name} · ${FEE_TYPES[classItem.feeType].label}`}>
          <div className="space-y-5">
            {fees.map((fee) => (
              <section key={fee.month} className="rounded-lg border border-slate-200 p-4">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold">{monthLabel(fee.month)}</h3>
                  <FeeStatusBadge status={fee.status} />
                  {!fee.closed && <span className="text-xs text-slate-500">Tạm tính - có thể thay đổi</span>}
                </div>
                <FeeMonthBreakdown classItem={classItem} fee={fee} paidLabel="Đã đóng" />
              </section>
            ))}
          </div>
        </Card>
      ))}
      {/* Mã QR chuyển khoản của gia sư (nếu gia sư đã tải lên) */}
      <PaymentQrView memberships={memberships} />
      <p className="text-xs text-slate-500">Học phí đóng trực tiếp cho gia sư, hệ thống không có thanh toán online.</p>
    </div>
  )
}
