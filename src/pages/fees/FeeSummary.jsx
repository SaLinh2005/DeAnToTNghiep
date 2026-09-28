// Bảng tổng hợp học phí theo tháng (UC11 Quản lý học phí) – dùng chung cho:
// - Trang Học phí (/day-hoc/hoc-phi): mọi lớp của gia sư, có lọc theo lớp
// - Tab Học phí trong Chi tiết lớp: chỉ 1 lớp
// Props: classes (các lớp được xem), showClassFilter, initialMonth (mặc định tháng hiện tại)
// Gồm: chọn tháng (mặc định tháng hiện tại), lọc lớp, lọc trạng thái, 4 thẻ số, bảng học sinh,
//      nút "Chốt học phí tháng" theo lớp, nút "Nhắc tất cả học sinh còn nợ" (chỉ tháng đã chốt).
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Wallet, Lock, BellRing, AlertTriangle } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { wait } from '../../utils/auth'
import { formatMoney } from '../../utils/format'
import {
  FEE_STATUS, currentMonth, shiftMonth, monthLabel, listClassMonthFees, sumFees, canCloseMonth, closeClassMonth,
} from '../../utils/fee'
import Select from '../../components/common/Select'
import Button from '../../components/common/Button'
import EmptyState from '../../components/common/EmptyState'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import Modal from '../../components/common/Modal'
import Alert from '../../components/common/Alert'
import PeriodNav from '../sessions/PeriodNav'
import { FeeStatusBadge, FeeStatCards, useFeeReminder } from './FeeParts'

export default function FeeSummary({ classes, showClassFilter = false, initialMonth = currentMonth() }) {
  const { db, setDb } = useData()
  const { showToast } = useToast()
  const sendReminders = useFeeReminder()

  const [month, setMonth] = useState(initialMonth)
  const [classId, setClassId] = useState('')
  const [status, setStatus] = useState('')
  const [closingClass, setClosingClass] = useState(null) // lớp đang mở hộp xác nhận chốt
  const [remindOpen, setRemindOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  const shownClasses = classes.filter((c) => !classId || c.id === classId)
  const allRows = shownClasses.flatMap((c) => listClassMonthFees(db, c, month))
  const rows = allRows.filter((r) => !status || r.fee.status === status)
  const summary = sumFees(rows)

  // Lớp còn học sinh chưa chốt trong tháng
  const classesToClose = shownClasses
    .map((c) => ({ classItem: c, rows: allRows.filter((r) => r.classItem.id === c.id && !r.fee.closed) }))
    .filter((x) => x.rows.length > 0)
  // Học sinh còn nợ ở tháng đã chốt (để nhắc)
  const debtRows = rows.filter((r) => r.fee.closed && r.fee.remaining > 0)

  async function handleClose() {
    setBusy(true)
    await wait(400)
    setDb((old) => closeClassMonth(old, closingClass.classItem, month))
    setBusy(false)
    showToast(`Đã chốt học phí ${monthLabel(month).toLowerCase()} lớp ${closingClass.classItem.name}`)
    setClosingClass(null)
  }

  async function handleRemindAll() {
    setBusy(true)
    await sendReminders(debtRows)
    setBusy(false)
    setRemindOpen(false)
  }

  const closingUnmarked = closingClass ? closingClass.rows.reduce((sum, r) => sum + r.fee.unmarkedCount, 0) : 0

  return (
    <div>
      {/* ----- Bộ lọc ----- */}
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <PeriodNav
          label={monthLabel(month)}
          onPrev={() => setMonth(shiftMonth(month, -1))}
          onNext={() => setMonth(shiftMonth(month, 1))}
          onToday={() => setMonth(currentMonth())}
          todayLabel="Tháng này"
        />
        <div className="grid gap-2 sm:grid-cols-2 lg:w-[28rem]">
          {showClassFilter && (
            <Select value={classId} onChange={(e) => setClassId(e.target.value)} aria-label="Lọc theo lớp">
              <option value="">Tất cả lớp</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
          )}
          <Select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Lọc theo trạng thái">
            <option value="">Tất cả trạng thái</option>
            {Object.entries(FEE_STATUS).map(([value, s]) => (
              <option key={value} value={value}>{s.label}</option>
            ))}
          </Select>
        </div>
      </div>

      <FeeStatCards summary={summary} />

      {/* ----- Nút chốt theo lớp, nhắc tất cả ----- */}
      {(classesToClose.length > 0 || debtRows.length > 0) && (
        <div className="mb-4 flex flex-wrap gap-2">
          {canCloseMonth(month) &&
            classesToClose.map((x) => (
              <Button key={x.classItem.id} variant="secondary" onClick={() => setClosingClass(x)}>
                <Lock size={16} /> Chốt học phí tháng{shownClasses.length > 1 ? ` – ${x.classItem.name}` : ''}
              </Button>
            ))}
          {debtRows.length > 0 && (
            <Button variant="secondary" onClick={() => setRemindOpen(true)}>
              <BellRing size={16} /> Nhắc tất cả học sinh còn nợ
            </Button>
          )}
        </div>
      )}
      {!canCloseMonth(month) && <p className="mb-4 text-xs text-slate-500">Chưa chốt được học phí của tháng sau tháng hiện tại.</p>}

      {/* ----- Bảng học sinh ----- */}
      {rows.length === 0 ? (
        <EmptyState icon={Wallet} title={`Không có học phí nào trong ${monthLabel(month).toLowerCase()}.`} />
      ) : (
        <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
          {/* Dòng tiêu đề (chỉ máy tính) */}
          <div className="hidden grid-cols-12 gap-3 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-500 md:grid">
            <span className="col-span-3">Học sinh</span>
            <span className="col-span-2">Lớp</span>
            <span className="col-span-1 text-right">Số buổi</span>
            <span className="col-span-2 text-right">Phải thu</span>
            <span className="col-span-1 text-right">Đã thu</span>
            <span className="col-span-1 text-right">Còn nợ</span>
            <span className="col-span-2 text-right">Trạng thái</span>
          </div>
          {rows.map(({ classItem, profile, fee }) => (
            <Link
              key={`${classItem.id}-${profile.id}`}
              to={`/day-hoc/hoc-phi/${classItem.id}/${profile.id}?thang=${month}`}
              className="grid gap-1 px-4 py-3 text-sm hover:bg-slate-50 md:grid-cols-12 md:items-center md:gap-3"
            >
              {/* Điện thoại: dạng thẻ; máy tính: dạng bảng */}
              <div className="flex items-start justify-between gap-2 md:col-span-3 md:block">
                <p className="font-medium">{profile.fullName}</p>
                <span className="md:hidden"><FeeStatusBadge status={fee.status} /></span>
              </div>
              <p className="text-slate-600 md:col-span-2">{classItem.name}</p>
              <p className="text-slate-600 md:col-span-1 md:text-right">
                <span className="md:hidden">Số buổi tính tiền: </span>
                {classItem.feeType === 'per_session' ? fee.sessionCount : '—'}
                {fee.unmarkedCount > 0 && !fee.closed && (
                  <AlertTriangle size={14} className="ml-1 inline text-amber-600" aria-label="Còn buổi chưa điểm danh" />
                )}
              </p>
              <p className="md:col-span-2 md:text-right"><span className="text-slate-500 md:hidden">Phải thu: </span>{formatMoney(fee.totalAmount)}</p>
              <p className="text-brand-700 md:col-span-1 md:text-right"><span className="text-slate-500 md:hidden">Đã thu: </span>{formatMoney(fee.paidAmount)}</p>
              <p className={`md:col-span-1 md:text-right ${fee.remaining > 0 ? 'font-medium text-red-600' : ''}`}>
                <span className="font-normal text-slate-500 md:hidden">Còn nợ: </span>{formatMoney(fee.remaining)}
              </p>
              <div className="hidden md:col-span-2 md:block md:text-right"><FeeStatusBadge status={fee.status} /></div>
            </Link>
          ))}
        </div>
      )}
      {rows.some((r) => r.fee.unmarkedCount > 0 && !r.fee.closed) && (
        <p className="mt-2 flex items-center gap-1 text-xs text-amber-700">
          <AlertTriangle size={14} /> Có buổi đã tới ngày nhưng chưa điểm danh, chưa được tính tiền.
        </p>
      )}

      {/* ----- Xác nhận chốt tháng: hiện danh sách số tiền sẽ chốt ----- */}
      <Modal
        open={!!closingClass}
        title="Chốt học phí tháng"
        onClose={() => !busy && setClosingClass(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setClosingClass(null)} disabled={busy}>Hủy</Button>
            <Button onClick={handleClose} loading={busy}>Chốt học phí</Button>
          </>
        }
      >
        {closingClass && (
          <div className="space-y-3 text-sm">
            <p>
              Chốt học phí {monthLabel(month).toLowerCase()} lớp <strong>{closingClass.classItem.name}</strong>? Sau khi chốt, sửa điểm danh hoặc mức phí
              không làm đổi số tiền của tháng này.
            </p>
            {closingUnmarked > 0 && (
              <Alert type="warning">Còn {closingUnmarked} buổi chưa điểm danh, chưa được tính tiền. Bạn vẫn có thể chốt.</Alert>
            )}
            <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
              {closingClass.rows.map((r) => (
                <li key={r.profile.id} className="flex justify-between gap-2 px-3 py-2">
                  <span>{r.profile.fullName}</span>
                  <strong>{formatMoney(r.fee.totalAmount)}</strong>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={remindOpen}
        title="Nhắc học phí"
        message={`Gửi nhắc học phí qua Zalo tới ${debtRows.length} học sinh còn nợ ${monthLabel(month).toLowerCase()}?`}
        confirmText="Gửi nhắc"
        loading={busy}
        onConfirm={handleRemindAll}
        onCancel={() => setRemindOpen(false)}
      />
    </div>
  )
}
