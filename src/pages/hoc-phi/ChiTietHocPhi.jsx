// Chi tiết học phí 1 học sinh trong 1 lớp – phía gia sư (/day-hoc/hoc-phi/:classId/:studentId?thang=<khóa kỳ>)
// ?thang = khóa kỳ: lớp theo tháng / khóa 'YYYY-MM'; lớp theo buổi = ngày bắt đầu đợt 'YYYY-MM-DD' (truyền 'YYYY-MM' thì mở đợt nằm trong tháng đó)
// UC11 Quản lý học phí: chi tiết từng kỳ, điều chỉnh, chốt / sửa học phí,
// ghi nhận / xóa thanh toán. Lớp không phải của mình -> "không tìm thấy".
// 15/10/2026: lớp theo tháng / khóa cũng hiện điểm danh trong tháng
// (vd học sinh rời lớp giữa tháng: xem đã học bao nhiêu buổi để tự quyết định điều chỉnh – hệ thống không tự trừ).
// 22/10/2026: lớp theo buổi chốt theo ĐỢT – đợt tạm tính có ô "Chốt tới ngày" (số buổi, số tiền tính lại ngay);
// Bấm "Chốt học phí" -> hiện khung chốt (ngày / tháng cuối kỳ + điều chỉnh) -> "Lưu" là chốt (29/10/2026), không hỏi xác nhận. Kỳ đã chốt có "Sửa học phí" (thay Mở chốt): sửa điểm danh, điều chỉnh,
// (đợt cuối lớp theo buổi) ngày cuối đợt, rồi "Lưu học phí" – ghi lại vào chính bản chốt đó, khoản đã thu giữ nguyên.
// Nút "Tải phiếu học phí" tải ngay ảnh PNG phiếu học phí (PhieuHocPhi.jsx).
// 29/10/2026: CẢ 3 HÌNH THỨC CÙNG 1 LUỒNG (chọn kỳ -> tiền gốc -> điều chỉnh -> chốt -> thu tiền):
//   theo buổi: ô "Chốt tới ngày"; theo tháng: ô "Chốt tới tháng" (1 hoặc nhiều tháng liền, hiện số buổi đã học để tham khảo);
//   theo khóa: 1 kỳ "Học phí cả khóa" (không chọn kỳ, không có bảng điểm danh), vẫn chốt rồi mới ghi nhận thanh toán.
import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, SearchX, Wallet, AlertTriangle, Pencil, Save, Lock } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { wait } from '../../utils/auth'
import { formatMoney, formatDate, formatFee, todayISO, FEE_TYPES } from '../../utils/format'
import { formatDayDate } from '../../utils/dates'
import { attendanceOption } from '../../utils/sessions'
import {
  listStudentFees, makeClosing, calcFee, monthEnd, currentMonth, formatSignedMoney, studentDebt, addClosing, startEditClosing, saveEditedClosing,
  validateEditedFee, validateAdjustment, saveAdjustment,
} from '../../utils/fee'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import Button, { LinkButton } from '../../components/common/Button'
import Badge from '../../components/common/Badge'
import Alert from '../../components/common/Alert'
import EmptyState from '../../components/common/EmptyState'
import Select from '../../components/common/Select'
import TextInput from '../../components/common/TextInput'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import { FeeStatusBadge } from './ThanhPhanHocPhi'
import FeeMonthBreakdown from './ChiTietTienThang'
import { AdjustmentForm, PaymentModal, savedAdjustmentForm } from './HopHocPhi'
import FeeReceiptButton from './PhieuHocPhi'

export default function StudentFeeDetailPage() {
  const { classId, studentId } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const { db, setDb } = useData()
  const { currentUser } = useAuth()
  const { showToast } = useToast()

  const [modal, setModal] = useState(null) // 'payment' | null
  const [closeTo, setCloseTo] = useState('') // kỳ tạm tính: chốt tới ngày này ('' = mặc định; lớp theo tháng: ngày cuối tháng chọn)
  const [confirm, setConfirm] = useState(null) // { type: 'deletePayment' | 'deleteAdjustment', item }
  const [saveError, setSaveError] = useState('') // lỗi khi Lưu học phí đã sửa
  const [closing, setClosing] = useState(false) // đang chốt (nút Chốt hiện vòng xoay)
  const [showClosing, setShowClosing] = useState(false) // đã bấm "Chốt học phí" -> hiện khung chốt (ngày cuối kỳ + điều chỉnh)
  const [adjDraft, setAdjDraft] = useState(null) // điều chỉnh đang nhập { amount, reason } (null = chưa sửa, lấy số đã lưu)
  const [adjErrors, setAdjErrors] = useState({})
  const [busy, setBusy] = useState(false)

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

  const months = listStudentFees(db, classItem, member)
  const param = searchParams.get('thang')
  const found = months.find((f) => f.key === param) || months.find((f) => f.month === param) || months[0] || null
  // Đợt tạm tính / đợt cuối đang sửa của lớp theo buổi: tính lại tới ngày "Chốt tới ngày" đang chọn
  const editableTo = found && !found.course && found.canEditToDate // theo buổi / theo tháng: đổi được ngày cuối kỳ
  const baseFee = editableTo && closeTo ? calcFee(db, classItem, member, found.key, closeTo) : found
  // Khung chốt / đang sửa: điều chỉnh đang nhập (hợp lệ) được tính thử ngay vào số tiền, bấm "Lưu" mới lưu thật
  const adjActive = !!baseFee && (baseFee.editing || (showClosing && !baseFee.closed))
  const adjForm = adjDraft || (baseFee ? savedAdjustmentForm(baseFee) : null)
  const adjValid = adjActive && Object.keys(validateAdjustment(adjForm, baseFee.baseAmount, baseFee.paidAmount)).length === 0
  // db có điều chỉnh đang nhập (dùng để xem trước và để lưu)
  function dbWithDraft(source) {
    return saveAdjustment(source, classItem, member, baseFee, adjForm)
  }
  const fee = adjValid
    ? calcFee(dbWithDraft(db), classItem, member, baseFee.key, editableTo ? baseFee.toDate : undefined)
    : baseFee
  const month = fee?.key // khóa kỳ đang xem

  function selectMonth(value) {
    setSearchParams({ thang: value }, { replace: true })
    setCloseTo('')
    setSaveError('')
    setShowClosing(false)
    resetAdjustment()
  }

  function resetAdjustment() {
    setAdjDraft(null)
    setAdjErrors({})
  }

  // Kiểm tra điều chỉnh đang nhập (lúc bấm "Lưu"). Trả về true nếu hợp lệ
  function checkAdjustment() {
    const errors = validateAdjustment(adjForm, baseFee.baseAmount, baseFee.paidAmount)
    setAdjErrors(errors)
    return Object.keys(errors).length === 0
  }

  // ----- Sửa học phí kỳ đã chốt: bấm là vào chế độ sửa (không hỏi xác nhận) -----
  function handleStartEdit() {
    setDb((old) => startEditClosing(old, fee.closing.id))
    setSaveError('')
  }

  // ----- Lưu học phí đã sửa -----
  async function handleSaveEdit() {
    if (!checkAdjustment()) return
    const message = validateEditedFee(fee)
    setSaveError(message)
    if (message) return
    setClosing(true)
    await wait(400)
    // Lưu điều chỉnh rồi ghi số mới vào bản chốt
    setDb((old) => saveEditedClosing(dbWithDraft(old), classItem, fee))
    setCloseTo('')
    resetAdjustment()
    setClosing(false)
  }

  // ----- Chốt học phí: chốt ngay, không hỏi xác nhận -----
  async function handleClose() {
    if (!checkAdjustment()) return
    setClosing(true)
    await wait(400)
    // Lưu điều chỉnh đang nhập, rồi tính lại ngay lúc chốt để lấy số mới nhất
    const next = dbWithDraft(db)
    const latest = calcFee(next, classItem, member, month, fee.toDate)
    // chốt lại thì thay bản chốt cũ
    setDb(addClosing(next, makeClosing(classItem, member, latest)))
    showToast(`Đã chốt học phí ${latest.label.toLowerCase()}`)
    setCloseTo('')
    setShowClosing(false)
    resetAdjustment()
    setClosing(false)
  }

  // ----- Các thao tác cần xác nhận -----
  async function handleConfirm() {
    setBusy(true)
    await wait(400)
    const { type, item } = confirm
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

  // Tổng còn nợ dồn mọi tháng đã chốt (vẫn tính khi học sinh đã gỡ khỏi lớp / lớp đã kết thúc)
  const debt = studentDebt(db, classItem, member)
  const course = classItem.feeType === 'course' // lớp theo khóa: 1 kỳ cả khóa, không chọn kỳ

  return (
    <>
      <button onClick={() => navigate(-1)} className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-ink">
        <ArrowLeft size={16} /> Quay lại
      </button>
      <PageHeader title={`Học phí – ${profile.fullName}`} description={`${classItem.name} · ${formatFee(classItem.feeType, classItem.feeAmount)}`} />

      {member.status === 'removed' && (
        <Alert type="info" className="mb-4">
          Học sinh đã bị xóa khỏi lớp{member.removedAt ? ` ngày ${formatDate(member.removedAt)}` : ''}; học phí không phát sinh từ tháng sau thời điểm đó.
        </Alert>
      )}

      {/* ----- Tổng còn nợ (mọi tháng đã chốt) – lớp theo khóa chỉ có 1 khoản nên không cần ----- */}
      {!course && (
      <Card title="Tổng còn nợ">
        {debt.total === 0 ? (
          <p className="text-sm text-slate-500">Không còn nợ kỳ nào đã chốt.</p>
        ) : (
          <div className="space-y-2 text-sm">
            <p>
              Còn nợ <strong className="text-lg text-red-600">{formatMoney(debt.total)}</strong> ({debt.months.length} kỳ)
            </p>
            <div className="flex flex-wrap gap-2">
              {debt.months.map((f) => (
                <button
                  key={f.key}
                  onClick={() => selectMonth(f.key)}
                  className={`rounded-lg border px-2.5 py-1 text-xs ${f.key === month ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-slate-200 hover:bg-slate-50'}`}
                >
                  {f.label}: {formatMoney(f.remaining)}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-500">Bấm vào kỳ để xem chi tiết và ghi nhận thanh toán.</p>
          </div>
        )}
      </Card>
      )}

      {/* ----- Học phí theo kỳ (tháng / đợt) ----- */}
      {!fee ? (
        <div className={course ? '' : 'mt-4'}>
          <EmptyState icon={Wallet} title="Chưa phát sinh học phí" />
        </div>
      ) : (
        <Card
          className={course ? '' : 'mt-4'}
          title={
            <span className="flex flex-wrap items-center gap-2">
              {fee.label} <FeeStatusBadge status={fee.status} />
            </span>
          }
          actions={
            !course && months.length > 1 && (
              <div className="w-64">
                <Select value={month} onChange={(e) => selectMonth(e.target.value)} aria-label="Chọn kỳ" className="py-1.5">
                  {months.map((f) => (
                    <option key={f.key} value={f.key}>{f.closed || !f.perSession ? f.label : `Đợt từ ${formatDate(f.fromDate)} (tạm tính)`}</option>
                  ))}
                </Select>
              </div>
            )
          }
        >
          {fee.closed ? (
            <p className="mb-4 text-sm text-slate-500">
              Đã chốt ngày {formatDate(fee.closing.closedAt)}
              {fee.closing.updatedAt ? `, sửa lần cuối ngày ${formatDate(fee.closing.updatedAt)}` : ''}. Muốn sửa điểm danh hoặc số tiền, bấm “Sửa học phí”.
            </p>
          ) : fee.editing ? (
            <Alert type="warning" className="mb-4">
              Đang sửa học phí: sửa được điểm danh, điều chỉnh{fee.canEditToDate ? ', ngày cuối kỳ' : ''}. Số tiền bên dưới tính theo dữ liệu hiện tại – bấm “Lưu” để lưu.
            </Alert>
          ) : (
            <Alert type="info" className="mb-4">Tạm tính – chưa chốt. Chỉ ghi nhận thanh toán được sau khi chốt học phí.</Alert>
          )}
          {/* Đang sửa: số đã lưu trước để đối chiếu */}
          {fee.editing && (
            <div className="mb-4 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
              <p className="font-medium">Số đã lưu trước (chốt ngày {formatDate(fee.closing.closedAt)})</p>
              <p className="mt-0.5 text-slate-600">
                {fee.closing.sessionCount !== null && `${fee.closing.sessionCount} buổi tính tiền · `}
                Tiền gốc {formatMoney(fee.closing.baseAmount)} · Điều chỉnh {formatSignedMoney(fee.closing.adjustmentTotal)} · Phải thu{' '}
                <strong>{formatMoney(fee.closing.totalAmount)}</strong>
              </p>
            </div>
          )}
          {!fee.closed && fee.unmarkedCount > 0 && classItem.feeType === 'per_session' && (
            <Alert type="warning" className="mb-4">Còn {fee.unmarkedCount} buổi đã tới ngày nhưng chưa điểm danh, chưa được tính tiền.</Alert>
          )}

          {/* Bảng điểm danh trong tháng (lớp theo buổi: có cột Tính tiền; lớp theo tháng / khóa: chỉ để xem số buổi đã học) */}
          {!course && (
            <div className="mb-4">
              <p className="mb-1.5 text-sm font-medium">
                {`Các buổi từ ${formatDate(fee.fromDate)} đến ${formatDate(fee.toDate)}`}
              </p>
              {classItem.feeType !== 'per_session' && (
                <p className="mb-1 text-xs text-slate-500">
                  Lớp {FEE_TYPES[classItem.feeType].label.toLowerCase()}: học phí không phụ thuộc số buổi – đã học <strong>{fee.counts.present} buổi</strong>. Xem để quyết định điều chỉnh nếu cần.
                </p>
              )}
              <p className="mb-2 text-xs text-slate-500">
                Có mặt {fee.counts.present} · Vắng {fee.counts.absent}
                {fee.unmarkedCount > 0 && ` · Chưa điểm danh ${fee.unmarkedCount}`}
              </p>
              {fee.rows.length === 0 ? (
                <p className="text-sm text-slate-500">Không có buổi học nào trong kỳ.</p>
              ) : (
                <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                  {fee.rows.map((r) => (
                    <li key={r.session.id}>
                      {/* Bấm vào dòng -> mở Chi tiết buổi học */}
                      <Link to={`/day-hoc/buoi/${r.session.id}`} className="flex items-center justify-between gap-2 px-3 py-2 text-sm hover:bg-slate-50">
                      <span className="text-brand-700 hover:underline">
                        {formatDayDate(r.session.date)}
                        {r.session.type === 'makeup' && <span className="text-xs text-slate-500"> (buổi thêm)</span>}
                      </span>
                      <span className="flex items-center gap-2">
                        {r.status ? (
                          <Badge color={attendanceOption(r.status).color}>{attendanceOption(r.status).label}</Badge>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-amber-700">
                            <AlertTriangle size={14} /> Chưa điểm danh
                          </span>
                        )}
                        {classItem.feeType === 'per_session' && (
                          <span className={`w-20 text-right text-xs ${r.charged ? 'font-medium text-ink' : 'text-slate-400'}`}>
                            {r.charged ? 'Tính tiền' : 'Không tính'}
                          </span>
                        )}
                      </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              {fee.closed && classItem.feeType === 'per_session' && (
                <p className="mt-1 text-xs text-slate-500">Điểm danh hiện tại; số buổi tính tiền lấy theo số đã chốt.</p>
              )}
            </div>
          )}

          <FeeMonthBreakdown
            classItem={classItem}
            fee={fee}
            // Đang mở khung điều chỉnh thì bỏ điều chỉnh bằng cách xóa trắng ô Số tiền
            onDeleteAdjustment={adjActive ? undefined : (item) => setConfirm({ type: 'deleteAdjustment', item })}
            onDeletePayment={(item) => setConfirm({ type: 'deletePayment', item })}
          />

          {/* Khung chốt (bấm "Chốt học phí" mới hiện – 29/10/2026) hoặc đang sửa học phí:
              chọn ngày / tháng cuối kỳ + điều chỉnh, số tiền bên trên tính lại ngay */}
          {(fee.editing || (showClosing && !fee.closed)) && (
            <div className="mt-4 space-y-3 rounded-lg border border-brand-200 bg-brand-50/40 p-3">
              {!fee.editing && <p className="text-sm font-semibold text-ink">Chốt học phí {fee.label.toLowerCase()}</p>}
              <div className="flex flex-wrap gap-2">
                {/* Lớp theo buổi: chọn ngày cuối của kỳ, số buổi và số tiền bên trên tính lại ngay */}
                {fee.perSession && fee.canEditToDate && (
                  <label className="flex items-center gap-2 text-sm">
                    <span className="whitespace-nowrap text-slate-600">Chốt tới ngày</span>
                    <TextInput
                      type="date"
                      className="w-40 py-1.5"
                      min={fee.fromDate}
                      max={todayISO()}
                      value={closeTo || fee.toDate}
                      onChange={(e) => setCloseTo(e.target.value)}
                    />
                  </label>
                )}
                {/* Lớp theo tháng: chọn tháng cuối của kỳ (1 hoặc nhiều tháng liền), số tháng và số tiền tính lại ngay */}
                {fee.monthly && fee.canEditToDate && (
                  <label className="flex items-center gap-2 text-sm">
                    <span className="whitespace-nowrap text-slate-600">Chốt tới tháng</span>
                    <TextInput
                      type="month"
                      className="w-44 py-1.5"
                      min={fee.fromDate.slice(0, 7)}
                      max={currentMonth()}
                      value={(closeTo || fee.toDate).slice(0, 7)}
                      onChange={(e) => e.target.value && setCloseTo(monthEnd(`${e.target.value}-01`))}
                    />
                  </label>
                )}
              </div>
              <AdjustmentForm
                fee={fee}
                value={adjForm}
                errors={adjErrors}
                onChange={(form) => {
                  setAdjDraft(form)
                  setAdjErrors({})
                }}
              />
              {!fee.editing && (
                <div className="flex justify-end gap-2">
                  <Button variant="secondary" onClick={() => { setShowClosing(false); setCloseTo(''); resetAdjustment() }} disabled={closing}>
                    Hủy
                  </Button>
                  <Button onClick={handleClose} loading={closing}>
                    <Save size={16} /> Lưu
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* ----- Thao tác ----- */}
          <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
            {!fee.closed && !fee.editing && !showClosing && (!fee.monthly || fee.toDate.slice(0, 7) <= currentMonth()) && (
              <Button onClick={() => setShowClosing(true)}>
                <Lock size={16} /> Chốt học phí
              </Button>
            )}
            {fee.closed && fee.remaining > 0 && (
              <Button onClick={() => setModal('payment')}>
                <Wallet size={16} /> Ghi nhận thanh toán
              </Button>
            )}
            {fee.editing && (
              <Button onClick={handleSaveEdit} loading={closing}>
                <Save size={16} /> Lưu
              </Button>
            )}
            {fee.closed && (
              <Button variant="secondary" onClick={handleStartEdit}>
                <Pencil size={16} /> Sửa học phí
              </Button>
            )}
            <FeeReceiptButton classItem={classItem} profile={profile} fee={fee} />
          </div>
          {saveError && <p className="mt-2 text-sm text-red-600">{saveError}</p>}
        </Card>
      )}

      {modal === 'payment' && <PaymentModal classItem={classItem} member={member} fee={fee} onClose={() => setModal(null)} />}

      <ConfirmDialog
        open={!!confirm}
        title={
          confirm?.type === 'deletePayment'
            ? `Xóa khoản thu ${formatMoney(confirm.item.amount)} ngày ${formatDate(confirm.item.paidAt)}?`
            : confirm?.type === 'deleteAdjustment'
              ? `Xóa điều chỉnh ${formatSignedMoney(confirm.item.amount)}${confirm.item.reason ? ` (${confirm.item.reason})` : ''}?`
              : ''
        }
        hideCancel
        confirmText="Xóa"
        danger={confirm?.type === 'deletePayment' || confirm?.type === 'deleteAdjustment'}
        loading={busy}
        onConfirm={handleConfirm}
        onCancel={() => setConfirm(null)}
      />
    </>
  )
}
