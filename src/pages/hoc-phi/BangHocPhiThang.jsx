// Bảng học phí (UC11 Quản lý học phí) – MỖI HỌC SINH 1 DÒNG (29/10/2026), dùng chung cho:
// - Trang Học phí (/day-hoc/hoc-phi): mọi lớp của gia sư, có lọc theo lớp
// - Tab Học phí trong Chi tiết lớp: chỉ 1 lớp
// Props: classes (các lớp được xem), showClassFilter, initialClassId (lớp lọc sẵn), showStats (hiện 3 thẻ số – mặc định có)
// Mỗi dòng = 1 học sinh trong 1 lớp, như sổ ghi học phí ngoài đời:
//   Học sinh · Lớp · Chưa chốt (từ ngày nào, tạm tính bao nhiêu) · Trạng thái (30/10/2026: bỏ cột Còn nợ – xem ở tab Công nợ).
//   Bấm vào dòng -> Chi tiết học phí (từng kỳ, điều chỉnh, các lần đóng tiền).
// Kỳ: NGÀY BẮT ĐẦU tự lấy ngay sau lần chốt trước (lần đầu: ngày vào lớp); NGÀY KẾT THÚC gia sư chọn lúc chốt.
// Nút "Chốt học phí" theo lớp mở hộp chốt: theo buổi / khóa "Chốt tới ngày", theo tháng "Chốt tới tháng";
//   trong hộp mỗi học sinh có nút "Điều chỉnh". Ghi nhận thanh toán ở Chi tiết học phí (bấm vào dòng).
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Wallet, Lock, AlertTriangle, Plus } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { wait } from '../../utils/auth'
import { formatMoney, formatDate, todayISO } from '../../utils/format'
import {
  currentMonth, monthLabel, formatSignedMoney,
  isPerSession, isCourse, listClassOpenPeriods, listStudentFees, closeClassPeriods, monthEnd, validateAdjustment, saveAdjustment,
  closingReminder,
} from '../../utils/fee'
import Select from '../../components/common/Select'
import Button from '../../components/common/Button'
import EmptyState from '../../components/common/EmptyState'
import Modal from '../../components/common/Modal'
import Alert from '../../components/common/Alert'
import FormField from '../../components/common/FormField'
import TextInput from '../../components/common/TextInput'
import Badge from '../../components/common/Badge'
import { AdjustmentForm, savedAdjustmentForm } from './HopHocPhi'

// Trạng thái của 1 dòng học sinh
const ROW_STATUS = {
  debt: { label: 'Còn nợ', color: 'red' },
  open: { label: 'Chưa chốt', color: 'gray' },
  done: { label: 'Đã đóng đủ', color: 'green' },
}

// 1 dòng / học sinh trong 1 lớp: kỳ đang tạm tính (chưa chốt) + các kỳ đã chốt còn nợ
function studentRows(db, classItem) {
  const rows = []
  db.classMembers
    .filter((m) => m.classId === classItem.id)
    .forEach((member) => {
      const profile = db.studentProfiles.find((p) => p.id === member.studentId)
      if (!profile) return
      const fees = listStudentFees(db, classItem, member) // kỳ mới nhất trước
      if (fees.length === 0) return
      const open = fees.find((f) => !f.closed) || null // kỳ chưa chốt (tạm tính / đang sửa)
      const debtFees = fees.filter((f) => f.closed && f.remaining > 0).reverse() // kỳ nợ, cũ nhất trước
      const debt = debtFees.reduce((sum, f) => sum + f.remaining, 0)
      const status = debt > 0 ? 'debt' : open ? 'open' : 'done'
      const reminder = closingReminder(classItem, member, open) // nhắc chốt: Cần chốt / Sắp đến lúc chốt (24/11/2026)
      rows.push({ classItem, member, profile, open, debtFees, debt, status, reminder })
    })
  return rows
}

export default function FeeSummary({ classes, showClassFilter = false, initialClassId = '', showStats = true }) {
  const { db, setDb } = useData()
  const { showToast } = useToast()

  const [classId, setClassId] = useState(initialClassId)
  const [status, setStatus] = useState('') // '' = tất cả, 'debt' = còn nợ, 'open' = chưa chốt, 'done' = đã đóng đủ
  const [closingClass, setClosingClass] = useState(null) // lớp đang mở hộp xác nhận chốt
  const [closeTo, setCloseTo] = useState('') // chốt kỳ tới ngày này (lớp theo tháng: ngày cuối của tháng chọn)
  const [adjustingId, setAdjustingId] = useState(null) // học sinh đang mở khung điều chỉnh trong hộp chốt
  const [adjDrafts, setAdjDrafts] = useState({}) // điều chỉnh đang nhập trong hộp chốt: { [mã học sinh]: { amount, reason } }
  const [adjErrors, setAdjErrors] = useState({}) // lỗi điều chỉnh: { [mã học sinh]: { amount, reason } }
  const [busy, setBusy] = useState(false)

  const shownClasses = classes.filter((c) => !classId || c.id === classId)
  // Mỗi học sinh 1 dòng; còn nợ nhiều lên trước, rồi tới tên
  const allRows = shownClasses
    .flatMap((c) => studentRows(db, c))
    .sort((x, y) => y.debt - x.debt || x.profile.fullName.localeCompare(y.profile.fullName))
  // 'remind' = cần chốt hoặc sắp đến lúc chốt (24/11/2026)
  const rows = allRows.filter((r) => (!status || (status === 'remind' ? !!r.reminder : r.status === status)))
  const provisionalTotal = rows.reduce((sum, r) => sum + (r.open ? r.open.totalAmount : 0), 0)
  const debtTotal = rows.reduce((sum, r) => sum + r.debt, 0)
  const debtorCount = rows.filter((r) => r.debt > 0).length

  // Lớp còn học sinh có kỳ chưa chốt (không tính kỳ đang sửa)
  const classesToClose = shownClasses
    .map((c) => {
      const classRows = allRows.filter((r) => r.classItem.id === c.id && r.open && !r.open.editing)
      // Nhắc chốt của lớp: có em "Cần chốt" -> due; không thì có em "Sắp đến lúc chốt" -> soon
      const remind = classRows.some((r) => r.reminder?.level === 'due') ? 'due' : classRows.some((r) => r.reminder) ? 'soon' : null
      return { classItem: c, rows: classRows, remind }
    })
    .filter((x) => x.rows.length > 0)

  // Mở hộp chốt: theo buổi / khóa "Chốt tới ngày" mặc định hôm nay; theo tháng "Chốt tới tháng" mặc định tháng này
  function openClosing(x) {
    setCloseTo(x.classItem.feeType === 'monthly' ? monthEnd(todayISO()) : todayISO())
    setClosingClass(x)
  }

  async function handleClose() {
    // Bấm "Lưu" mới kiểm tra điều chỉnh đã nhập của từng học sinh
    const errors = {}
    baseClosingRows.forEach((r) => {
      const draft = adjDrafts[r.profile.id]
      if (!draft) return
      const e = validateAdjustment(draft, r.fee.baseAmount, r.fee.paidAmount)
      if (Object.keys(e).length > 0) errors[r.profile.id] = e
    })
    setAdjErrors(errors)
    const firstError = Object.keys(errors)[0]
    if (firstError) {
      setAdjustingId(firstError) // mở khung của học sinh đang lỗi
      return
    }
    setBusy(true)
    await wait(400)
    const { classItem } = closingClass
    // closingDb đã có các điều chỉnh vừa nhập
    const closed = closeClassPeriods(closingDb, classItem, closeTo)
    setDb(closed)
    showToast(
      isCourse(classItem)
        ? `Đã chốt học phí cả khóa lớp ${classItem.name}`
        : isPerSession(classItem)
        ? `Đã chốt học phí lớp ${classItem.name} tới ngày ${formatDate(closeTo)}`
        : `Đã chốt học phí lớp ${classItem.name} tới ${monthLabel(closeTo.slice(0, 7)).toLowerCase()}`
    )
    setBusy(false)
    closeClosingModal()
  }


  // Danh sách trong hộp chốt tính lại theo dữ liệu mới nhất (thêm điều chỉnh xong thấy số tiền mới ngay)
  // Kỳ tạm tính của từng học sinh tính tới ngày "Chốt tới ngày" / hết tháng "Chốt tới tháng"
  const closingPerSession = !!closingClass && isPerSession(closingClass.classItem)
  const closingCourse = !!closingClass && isCourse(closingClass.classItem)
  const baseClosingRows = closingClass && closeTo ? listClassOpenPeriods(db, closingClass.classItem, closeTo).filter((r) => !r.fee.editing) : []
  // Áp các điều chỉnh đang nhập (hợp lệ) để xem trước số tiền; bấm "Lưu" mới lưu thật
  const closingDb = baseClosingRows.reduce((d, r) => {
    const draft = adjDrafts[r.profile.id]
    if (!draft || Object.keys(validateAdjustment(draft, r.fee.baseAmount, r.fee.paidAmount)).length > 0) return d
    return saveAdjustment(d, closingClass.classItem, r.member, r.fee, draft)
  }, db)
  const closingRows = closingClass && closeTo ? listClassOpenPeriods(closingDb, closingClass.classItem, closeTo).filter((r) => !r.fee.editing) : []
  // Ngày bắt đầu sớm nhất (để giới hạn ô chọn ngày / tháng)
  const closingMinDate = closingClass
    ? listClassOpenPeriods(db, closingClass.classItem).reduce((min, r) => (!min || r.fee.fromDate < min ? r.fee.fromDate : min), '')
    : ''
  const closingUnmarked = closingRows.reduce((sum, r) => sum + r.fee.unmarkedCount, 0)

  function closeClosingModal() {
    setClosingClass(null)
    setAdjustingId(null)
    setAdjDrafts({})
    setAdjErrors({})
  }

  return (
    <div>
      {/* ----- Bộ lọc ----- */}
      <div className="mb-4 grid gap-2 sm:grid-cols-2 lg:w-[28rem]">
        {showClassFilter && (
          <Select value={classId} onChange={(e) => setClassId(e.target.value)} aria-label="Lọc theo lớp">
            <option value="">Tất cả lớp</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </Select>
        )}
        <Select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Lọc theo trạng thái">
          <option value="">Tất cả</option>
          <option value="debt">Còn nợ</option>
          <option value="open">Chưa chốt</option>
          <option value="remind">Cần chốt / sắp đến lúc chốt</option>
          <option value="done">Đã đóng đủ</option>
        </Select>
      </div>

      {/* ----- 3 thẻ số (trang Học phí ẩn đi vì đã có khung Tổng quan ở đầu trang – 31/10/2026) ----- */}
      {showStats && (
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-xs text-slate-500">Tạm tính (chưa chốt)</p>
          <p className="mt-1 text-lg font-semibold">{formatMoney(provisionalTotal)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-xs text-slate-500">Còn nợ (đã chốt)</p>
          <p className={`mt-1 text-lg font-semibold ${debtTotal > 0 ? 'text-red-600' : ''}`}>{formatMoney(debtTotal)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-xs text-slate-500">Số học sinh còn nợ</p>
          <p className="mt-1 text-lg font-semibold">{debtorCount}</p>
        </div>
      </div>
      )}

      {/* ----- Nút chốt theo lớp ----- */}
      {classesToClose.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {classesToClose.map((x) => (
            <Button key={x.classItem.id} variant="secondary" onClick={() => openClosing(x)}>
              <Lock size={16} /> Chốt học phí
              {shownClasses.length > 1 ? ` – ${x.classItem.name}` : ''}
              {x.remind && <Badge color={x.remind === 'due' ? 'red' : 'yellow'}>{x.remind === 'due' ? 'Cần chốt' : 'Sắp đến lúc chốt'}</Badge>}
            </Button>
          ))}
        </div>
      )}

      {/* ----- Bảng: mỗi học sinh 1 dòng ----- */}
      {rows.length === 0 ? (
        <EmptyState icon={Wallet} title="Không có học sinh nào." />
      ) : (
        <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
          {/* Dòng tiêu đề (chỉ máy tính) */}
          <div className="hidden grid-cols-12 gap-3 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-500 md:grid">
            <span className="col-span-3">Học sinh</span>
            <span className="col-span-3">Lớp</span>
            <span className="col-span-4">Chưa chốt (tạm tính)</span>
            <span className="col-span-2 text-right">Trạng thái</span>
          </div>
          {rows.map((row) => {
            const { classItem, member, profile, open } = row
            const st = ROW_STATUS[row.status]
            return (
              <Link
                key={`${classItem.id}-${profile.id}`}
                to={`/day-hoc/hoc-phi/${classItem.id}/${profile.id}`}
                className="grid gap-1 px-4 py-3 text-sm hover:bg-slate-50 md:grid-cols-12 md:items-center md:gap-3"
              >
                {/* Điện thoại: dạng thẻ; máy tính: dạng bảng */}
                <div className="flex items-start justify-between gap-2 md:col-span-3 md:block">
                  <p className="font-medium">
                    {profile.fullName}
                    {member.status === 'removed' && <span className="block text-xs font-normal text-slate-500">Đã xóa khỏi lớp</span>}
                  </p>
                  <span className="md:hidden"><Badge color={st.color}>{st.label}</Badge></span>
                </div>
                <p className="text-slate-600 md:col-span-3">{classItem.name}</p>
                {/* Kỳ chưa chốt: từ ngày (sau lần chốt trước) tới nay, số buổi / số tháng, tiền tạm tính */}
                <div className="md:col-span-4">
                  {open ? (
                    <>
                      <p>
                        <span className="text-slate-500 md:hidden">Chưa chốt: </span>
                        {open.course ? 'Học phí cả khóa' : `Từ ${formatDate(open.fromDate)}`} ·{' '}
                        <strong>{formatMoney(open.totalAmount)}</strong>
                        {open.editing && <span className="text-xs text-amber-700"> (đang sửa)</span>}
                      </p>
                      <p className="text-xs text-slate-500">
                        {open.perSession && `${open.sessionCount} buổi tính tiền`}
                        {open.monthly && `${open.monthCount} tháng · đã học ${open.counts.present} buổi`}
                        {open.unmarkedCount > 0 && (
                          <span className="ml-1 inline-flex items-center gap-0.5 text-amber-700">
                            <AlertTriangle size={12} /> {open.unmarkedCount} buổi chưa điểm danh
                          </span>
                        )}
                      </p>
                      {row.reminder && (
                        <p className="mt-1">
                          <Badge color={row.reminder.level === 'due' ? 'red' : 'yellow'}>{row.reminder.text}</Badge>
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="text-xs text-slate-400">Đã chốt hết</p>
                  )}
                </div>
                <div className="hidden md:col-span-2 md:block md:text-right"><Badge color={st.color}>{st.label}</Badge></div>
              </Link>
            )
          })}
        </div>
      )}

      {/* ----- Xác nhận chốt tháng: hiện danh sách số tiền sẽ chốt ----- */}
      <Modal
        open={!!closingClass}
        title="Chốt học phí"
        onClose={() => !busy && closeClosingModal()}
        footer={
          <>
            <Button variant="secondary" onClick={closeClosingModal} disabled={busy}>Hủy</Button>
            <Button onClick={handleClose} loading={busy} disabled={closingRows.length === 0}>Lưu</Button>
          </>
        }
      >
        {closingClass && (
          <div className="space-y-3 text-sm">
            {closingPerSession ? (
              <>
                <p>
                  Lớp <strong>{closingClass.classItem.name}</strong> tính theo buổi: mỗi học sinh tính các buổi đã điểm danh từ ngày sau đợt đã chốt
                  trước tới ngày bạn chọn. Sau khi chốt, sửa điểm danh hoặc mức phí không làm đổi số tiền của đợt.
                </p>
                <div className="max-w-[12rem]">
                  <FormField label="Chốt tới ngày" htmlFor="close-to" required>
                    <TextInput
                      id="close-to"
                      type="date"
                      min={closingMinDate || undefined}
                      max={todayISO()}
                      value={closeTo}
                      onChange={(e) => {
                        setCloseTo(e.target.value)
                        setAdjustingId(null)
                      }}
                    />
                  </FormField>
                </div>
                {closeTo && closingRows.length === 0 && <Alert type="warning">Không có học sinh nào có buổi học cần chốt tới ngày này.</Alert>}
              </>
            ) : closingCourse ? (
              <p>
                Lớp <strong>{closingClass.classItem.name}</strong> tính theo khóa: mỗi học sinh 1 kỳ "Học phí cả khóa", tiền gốc = phí khóa.
                Sau khi chốt mới ghi nhận được các khoản thu.
              </p>
            ) : (
              <>
                <p>
                  Lớp <strong>{closingClass.classItem.name}</strong> tính theo tháng: mỗi học sinh tính các tháng từ sau kỳ đã chốt trước tới hết tháng
                  bạn chọn (phí tháng × số tháng, không phụ thuộc điểm danh). Sau khi chốt, đổi mức phí không làm đổi số tiền của kỳ.
                </p>
                <div className="max-w-[12rem]">
                  <FormField label="Chốt tới tháng" htmlFor="close-to-month" required>
                    <TextInput
                      id="close-to-month"
                      type="month"
                      min={closingMinDate ? closingMinDate.slice(0, 7) : undefined}
                      max={currentMonth()}
                      value={closeTo.slice(0, 7)}
                      onChange={(e) => {
                        if (e.target.value) setCloseTo(monthEnd(`${e.target.value}-01`))
                        setAdjustingId(null)
                      }}
                    />
                  </FormField>
                </div>
                {closeTo && closingRows.length === 0 && <Alert type="warning">Không có học sinh nào cần chốt tới tháng này.</Alert>}
              </>
            )}
            {closingUnmarked > 0 && (
              <Alert type="warning">Còn {closingUnmarked} buổi chưa điểm danh, chưa được tính tiền. Bạn vẫn có thể chốt.</Alert>
            )}
            <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
              {closingRows.map((r) => (
                <li key={r.profile.id} className="px-3 py-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p>{r.profile.fullName}</p>
                      {/* Kỳ: theo buổi = từ ngày – đến ngày, số buổi tính tiền; theo tháng = các tháng, số tháng */}
                      {r.fee.perSession && (
                        <p className="text-xs text-slate-500">
                          {formatDate(r.fee.fromDate)} – {formatDate(r.fee.toDate)} · {r.fee.sessionCount} buổi × {r.fee.priceText}
                        </p>
                      )}
                      {r.fee.monthly && (
                        <p className="text-xs text-slate-500">
                          {r.fee.label} · {r.fee.monthCount} tháng × {r.fee.priceText} · đã học {r.fee.counts.present} buổi
                        </p>
                      )}
                      {/* Điều chỉnh của kỳ (1 khoản / kỳ – sửa bằng nút Điều chỉnh) */}
                      {r.fee.adjustments.map((a) => (
                        <p key={a.id} className="text-xs text-slate-500">
                          <span className={a.amount < 0 ? 'text-red-600' : 'text-brand-700'}>{formatSignedMoney(a.amount)}</span> điều chỉnh{a.reason ? ` (${a.reason})` : ''}
                        </p>
                      ))}
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <strong>{formatMoney(r.fee.totalAmount)}</strong>
                      <button
                        type="button"
                        onClick={() => setAdjustingId(adjustingId === r.profile.id ? null : r.profile.id)}
                        className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-brand-700 hover:bg-brand-50"
                      >
                        <Plus size={14} /> Điều chỉnh
                      </button>
                    </div>
                  </div>
                  {adjustingId === r.profile.id && (
                    <div className="mt-2">
                      <AdjustmentForm
                        fee={r.fee}
                        value={adjDrafts[r.profile.id] || savedAdjustmentForm(r.fee)}
                        errors={adjErrors[r.profile.id]}
                        onChange={(form) => {
                          setAdjDrafts({ ...adjDrafts, [r.profile.id]: form })
                          setAdjErrors({ ...adjErrors, [r.profile.id]: {} })
                        }}
                      />
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </Modal>

    </div>
  )
}
