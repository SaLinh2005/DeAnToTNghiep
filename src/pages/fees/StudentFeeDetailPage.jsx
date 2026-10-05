// Chi tiết học phí 1 học sinh trong 1 lớp – phía gia sư (/day-hoc/hoc-phi/:classId/:studentId?thang=YYYY-MM)
// UC11 Quản lý học phí: mức phí riêng, chi tiết từng tháng, điều chỉnh, chốt / mở chốt,
// ghi nhận / xóa thanh toán, nút "Gửi qua Zalo" (gửi ngay thông báo học phí, không mở hộp thoại). Lớp không phải của mình -> "không tìm thấy".
import { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, SearchX, Plus, Lock, Unlock, Wallet, Send, Pencil, AlertTriangle } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { wait } from '../../utils/auth'
import { formatMoney, formatDate, formatFee, FEE_TYPES } from '../../utils/format'
import { formatDayDate } from '../../utils/dates'
import { attendanceOption } from '../../utils/sessions'
import {
  monthLabel, listStudentFeeMonths, canCloseMonth, makeClosing, calcMonthFee, formatSignedMoney,
} from '../../utils/fee'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import Button, { LinkButton } from '../../components/common/Button'
import Badge from '../../components/common/Badge'
import Alert from '../../components/common/Alert'
import EmptyState from '../../components/common/EmptyState'
import InfoRow from '../../components/common/InfoRow'
import Select from '../../components/common/Select'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import { FeeStatusBadge } from './FeeParts'
import { sendFeeNotice, feeNoticeToast } from '../../utils/zalo'
import FeeMonthBreakdown from './FeeMonthBreakdown'
import { CustomFeeModal, AdjustmentModal, PaymentModal } from './FeeModals'

export default function StudentFeeDetailPage() {
  const { classId, studentId } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const { db, setDb } = useData()
  const { currentUser } = useAuth()
  const { showToast } = useToast()

  const [modal, setModal] = useState(null) // 'customFee' | 'adjust' | 'payment' | null
  const [confirm, setConfirm] = useState(null) // { type: 'close' | 'reopen' | 'deletePayment' | 'deleteAdjustment', item }
  const [busy, setBusy] = useState(false)
  const [sending, setSending] = useState(false) // đang gửi Zalo

  const classItem = db.classes.find((c) => c.id === classId && c.tutorId === currentUser.id)
  const member = classItem && db.classMembers.find((m) => m.classId === classId && m.studentId === studentId)
  const profile = member && db.studentProfiles.find((p) => p.id === studentId)

  if (!classItem || !member || !profile) {
    return (
      <EmptyState
        icon={SearchX}
        title="Không tìm thấy học phí"
        description="Học sinh hoặc lớp không tồn tại, hoặc lớp không thuộc về bạn."
        action={<LinkButton to="/day-hoc/hoc-phi" variant="secondary">Về trang Học phí</LinkButton>}
      />
    )
  }

  const months = listStudentFeeMonths(db, classItem, member)
  const fee = months.find((f) => f.month === searchParams.get('thang')) || months[0] || null
  const month = fee?.month

  function selectMonth(value) {
    setSearchParams({ thang: value }, { replace: true })
  }

  // ----- Các thao tác cần xác nhận -----
  async function handleConfirm() {
    setBusy(true)
    await wait(400)
    const { type, item } = confirm
    if (type === 'close') {
      // Tính lại ngay lúc chốt để lấy số mới nhất
      const latest = calcMonthFee(db, classItem, member, month)
      setDb((old) => ({ ...old, feeClosings: [...old.feeClosings, makeClosing(classItem, member, month, latest)] }))
      showToast(`Đã chốt học phí ${monthLabel(month).toLowerCase()}`)
    }
    if (type === 'reopen') {
      setDb((old) => ({ ...old, feeClosings: old.feeClosings.filter((c) => c.id !== fee.closing.id) }))
      showToast(`Đã mở chốt học phí ${monthLabel(month).toLowerCase()}`)
    }
    if (type === 'deletePayment') {
      setDb((old) => ({ ...old, payments: old.payments.filter((p) => p.id !== item.id) }))
      showToast('Đã xóa khoản thu')
    }
    if (type === 'deleteAdjustment') {
      setDb((old) => ({ ...old, feeAdjustments: old.feeAdjustments.filter((a) => a.id !== item.id) }))
      showToast('Đã xóa điều chỉnh')
    }
    setBusy(false)
    setConfirm(null)
  }

  // Bấm "Gửi qua Zalo": gửi ngay thông báo học phí tháng đang xem (UC16 extend 11.1, 11.3)
  async function handleSend() {
    setSending(true)
    await wait(400)
    const result = sendFeeNotice(db, { classItem, month, profiles: [profile] })
    setDb(result.db)
    setSending(false)
    showToast(feeNoticeToast(result))
  }

  // Câu hỏi trong hộp xác nhận
  let confirmMessage = ''
  if (confirm?.type === 'close') {
    confirmMessage = `Chốt học phí ${monthLabel(month).toLowerCase()} của ${profile.fullName}: phải thu ${formatMoney(fee.totalAmount)}? Sau khi chốt, sửa điểm danh hoặc mức phí không làm đổi số tiền tháng này.${
      fee.unmarkedCount > 0 ? ` Lưu ý: còn ${fee.unmarkedCount} buổi chưa điểm danh, chưa được tính tiền.` : ''
    }`
  }
  if (confirm?.type === 'reopen') {
    confirmMessage = `Mở chốt học phí ${monthLabel(month).toLowerCase()}? Số tiền sẽ quay về tạm tính theo điểm danh, mức phí và điều chỉnh hiện tại.`
  }
  if (confirm?.type === 'deletePayment') {
    confirmMessage = `Xóa khoản thu ${formatMoney(confirm.item.amount)} ngày ${formatDate(confirm.item.paidAt)}? Thao tác này không hoàn tác được.`
  }
  if (confirm?.type === 'deleteAdjustment') {
    confirmMessage = `Xóa điều chỉnh ${formatSignedMoney(confirm.item.amount)} (${confirm.item.reason})?`
  }

  const currentFee = member.customFee ?? classItem.feeAmount

  return (
    <>
      <button onClick={() => navigate(-1)} className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-ink">
        <ArrowLeft size={16} /> Quay lại
      </button>
      <PageHeader title={`Học phí – ${profile.fullName}`} description={`${classItem.name} · ${FEE_TYPES[classItem.feeType].label}`} />

      {member.status === 'removed' && (
        <Alert type="info" className="mb-4">
          Học sinh đã bị gỡ khỏi lớp{member.removedAt ? ` ngày ${formatDate(member.removedAt)}` : ''}; học phí không phát sinh từ tháng sau thời điểm đó.
        </Alert>
      )}

      {/* ----- Mức phí đang áp dụng ----- */}
      <Card
        title="Mức phí"
        actions={
          <Button variant="secondary" className="px-3 py-1.5" onClick={() => setModal('customFee')}>
            <Pencil size={16} /> Đặt mức phí riêng
          </Button>
        }
      >
        <dl className="-my-3 divide-y divide-slate-100">
          <InfoRow label="Mức phí của lớp" value={formatFee(classItem.feeType, classItem.feeAmount)} />
          <InfoRow label="Mức phí riêng">
            {member.customFee === null ? <span className="font-normal text-slate-400">Không có – dùng mức phí của lớp</span> : formatFee(classItem.feeType, member.customFee)}
          </InfoRow>
          <InfoRow label="Đang áp dụng" value={formatFee(classItem.feeType, currentFee)} />
        </dl>
        <p className="mt-3 text-xs text-slate-500">Mức phí riêng chỉ ảnh hưởng các tháng chưa chốt.</p>
      </Card>

      {/* ----- Học phí theo tháng ----- */}
      {!fee ? (
        <div className="mt-4">
          <EmptyState icon={Wallet} title="Chưa phát sinh học phí" />
        </div>
      ) : (
        <Card
          className="mt-4"
          title={
            <span className="flex flex-wrap items-center gap-2">
              {monthLabel(month)} <FeeStatusBadge status={fee.status} />
            </span>
          }
          actions={
            months.length > 1 && (
              <div className="w-40">
                <Select value={month} onChange={(e) => selectMonth(e.target.value)} aria-label="Chọn tháng" className="py-1.5">
                  {months.map((f) => (
                    <option key={f.month} value={f.month}>{monthLabel(f.month)}</option>
                  ))}
                </Select>
              </div>
            )
          }
        >
          {fee.closed ? (
            <p className="mb-4 text-sm text-slate-500">
              Đã chốt ngày {formatDate(fee.closing.closedAt)}. Sửa điểm danh hoặc mức phí sau khi chốt không làm đổi số tiền tháng này.
            </p>
          ) : (
            <Alert type="info" className="mb-4">Tạm tính – chưa chốt. Chỉ ghi nhận thanh toán được sau khi chốt học phí tháng.</Alert>
          )}
          {!fee.closed && fee.unmarkedCount > 0 && (
            <Alert type="warning" className="mb-4">Còn {fee.unmarkedCount} buổi đã tới ngày nhưng chưa điểm danh, chưa được tính tiền.</Alert>
          )}

          {/* Bảng điểm danh (lớp theo buổi) */}
          {classItem.feeType === 'per_session' && (
            <div className="mb-4">
              <p className="mb-1.5 text-sm font-medium">Điểm danh trong tháng</p>
              <p className="mb-2 text-xs text-slate-500">
                Có mặt {fee.counts.present} · Vắng có phép {fee.counts.excused} · Vắng không phép {fee.counts.unexcused}
                {fee.unmarkedCount > 0 && ` · Chưa điểm danh ${fee.unmarkedCount}`}
              </p>
              {fee.rows.length === 0 ? (
                <p className="text-sm text-slate-500">Không có buổi học nào trong tháng.</p>
              ) : (
                <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                  {fee.rows.map((r) => (
                    <li key={r.session.id} className="flex items-center justify-between gap-2 px-3 py-2 text-sm">
                      <span>
                        {formatDayDate(r.session.date)}
                        {r.session.type === 'makeup' && <span className="text-xs text-slate-500"> (học bù)</span>}
                      </span>
                      <span className="flex items-center gap-2">
                        {r.status ? (
                          <Badge color={attendanceOption(r.status).color}>{attendanceOption(r.status).label}</Badge>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-amber-700">
                            <AlertTriangle size={14} /> Chưa điểm danh
                          </span>
                        )}
                        <span className={`w-20 text-right text-xs ${r.charged ? 'font-medium text-ink' : 'text-slate-400'}`}>
                          {r.charged ? 'Tính tiền' : 'Không tính'}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              {fee.closed && <p className="mt-1 text-xs text-slate-500">Điểm danh hiện tại; số buổi tính tiền lấy theo số đã chốt.</p>}
            </div>
          )}

          <FeeMonthBreakdown
            classItem={classItem}
            fee={fee}
            onDeleteAdjustment={(item) => setConfirm({ type: 'deleteAdjustment', item })}
            onDeletePayment={(item) => setConfirm({ type: 'deletePayment', item })}
          />

          {/* ----- Thao tác ----- */}
          <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
            {!fee.closed && (
              <>
                <Button variant="secondary" onClick={() => setModal('adjust')}>
                  <Plus size={16} /> Thêm điều chỉnh
                </Button>
                {canCloseMonth(month) && (
                  <Button onClick={() => setConfirm({ type: 'close' })}>
                    <Lock size={16} /> Chốt học phí tháng này
                  </Button>
                )}
              </>
            )}
            {fee.closed && fee.remaining > 0 && (
              <>
                <Button onClick={() => setModal('payment')}>
                  <Wallet size={16} /> Ghi nhận thanh toán
                </Button>
                <Button variant="secondary" loading={sending} onClick={handleSend}>
                  <Send size={16} /> Gửi qua Zalo
                </Button>
              </>
            )}
            {fee.closed && fee.payments.length === 0 && (
              <Button variant="secondary" onClick={() => setConfirm({ type: 'reopen' })}>
                <Unlock size={16} /> Mở chốt
              </Button>
            )}
          </div>
          {fee.closed && fee.payments.length > 0 && (
            <p className="mt-2 text-xs text-slate-500">Tháng đã có khoản thu nên không mở chốt được.</p>
          )}
        </Card>
      )}

      {modal === 'customFee' && <CustomFeeModal classItem={classItem} member={member} profile={profile} onClose={() => setModal(null)} />}
      {modal === 'adjust' && <AdjustmentModal classItem={classItem} member={member} month={month} fee={fee} onClose={() => setModal(null)} />}
      {modal === 'payment' && <PaymentModal classItem={classItem} member={member} month={month} fee={fee} onClose={() => setModal(null)} />}

      <ConfirmDialog
        open={!!confirm}
        title={
          { close: 'Chốt học phí tháng', reopen: 'Mở chốt học phí', deletePayment: 'Xóa khoản thu', deleteAdjustment: 'Xóa điều chỉnh' }[
            confirm?.type
          ] || ''
        }
        message={confirmMessage}
        confirmText={{ close: 'Chốt học phí', reopen: 'Mở chốt', deletePayment: 'Xóa', deleteAdjustment: 'Xóa' }[confirm?.type] || 'Xác nhận'}
        danger={confirm?.type === 'deletePayment' || confirm?.type === 'deleteAdjustment'}
        loading={busy}
        onConfirm={handleConfirm}
        onCancel={() => setConfirm(null)}
      />
    </>
  )
}
