// UC4 – Tạo lớp (/tao-lop) và Sửa lớp (/day-hoc/lop/:id/sua), dùng chung 1 form.
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Plus, Trash2, SearchX } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { wait } from '../../utils/auth'
import { hasErrors, validateOnlineLink, SUBJECT_MAX, LINK_MAX, NOTE_MAX } from '../../utils/validation'
import { formatNumber, formatMoney, FEE_TYPES, WEEK_DAYS, dayLabel, sortSchedule, todayISO } from '../../utils/format'
import {
  CLASS_NAME_MAX, ABSENCE_MODES, DEFAULT_FEE_RULES, validateScheduleRows, findScheduleConflict,
} from '../../utils/classes'
import { createLink } from '../../utils/inviteLinks'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import Button, { LinkButton } from '../../components/common/Button'
import EmptyState from '../../components/common/EmptyState'
import FormField from '../../components/common/FormField'
import TextInput from '../../components/common/TextInput'
import TextArea from '../../components/common/TextArea'
import Select from '../../components/common/Select'
import Alert from '../../components/common/Alert'

// Gợi ý môn học (vẫn gõ môn khác được)
const SUBJECT_SUGGESTIONS = ['Toán', 'Ngữ văn', 'Tiếng Anh', 'Vật lý', 'Hóa học', 'Sinh học', 'Lịch sử', 'Địa lý', 'Tin học']

const emptyRow = { day: '1', start: '', end: '' }

// Giá trị form ban đầu (tạo mới hoặc từ lớp có sẵn)
function formFromClass(classItem) {
  if (!classItem) {
    return {
      name: '',
      subject: '',
      feeType: 'per_session',
      feeAmount: '',
      startDate: todayISO(),
      expectedEndDate: '',
      onlineLink: '',
      note: '',
      schedule: [{ ...emptyRow }],
      excusedMode: DEFAULT_FEE_RULES.excused.mode,
      excusedLimit: '',
      unexcusedMode: DEFAULT_FEE_RULES.unexcused.mode,
      unexcusedLimit: '',
    }
  }
  const rules = classItem.feeRules || DEFAULT_FEE_RULES
  return {
    name: classItem.name,
    subject: classItem.subject,
    feeType: classItem.feeType,
    feeAmount: String(classItem.feeAmount),
    startDate: classItem.startDate,
    expectedEndDate: classItem.expectedEndDate || '',
    onlineLink: classItem.onlineLink || '',
    note: classItem.note || '',
    schedule: sortSchedule(classItem.schedule).map((s) => ({ day: String(s.day), start: s.start, end: s.end })),
    excusedMode: rules.excused.mode,
    excusedLimit: rules.excused.mode === 'over' ? String(rules.excused.limit) : '',
    unexcusedMode: rules.unexcused.mode,
    unexcusedLimit: rules.unexcused.mode === 'over' ? String(rules.unexcused.limit) : '',
  }
}

// Kiểm tra số buổi N (1-31) khi chọn "Chỉ tính khi vượt N buổi"
function validateLimit(mode, limit) {
  if (mode !== 'over') return ''
  const n = Number(limit)
  if (!/^\d+$/.test(limit) || n < 1 || n > 31) return 'Số buổi N phải là số nguyên từ 1 đến 31.'
  return ''
}

// 1 khối chọn quy tắc tính phí cho 1 loại vắng
function AbsenceRuleField({ label, name, mode, limit, error, onChange }) {
  return (
    <div className="grid gap-3 sm:grid-cols-[1fr_9rem]">
      <FormField label={label} htmlFor={`${name}Mode`}>
        <Select id={`${name}Mode`} name={`${name}Mode`} value={mode} onChange={onChange}>
          {ABSENCE_MODES.map((m) => (
            <option key={m.value} value={m.value}>{m.label}</option>
          ))}
        </Select>
      </FormField>
      {mode === 'over' && (
        <FormField label="N (buổi/tháng)" htmlFor={`${name}Limit`} required error={error}>
          <TextInput
            id={`${name}Limit`}
            name={`${name}Limit`}
            inputMode="numeric"
            maxLength={2}
            value={limit}
            onChange={onChange}
            error={error}
            placeholder="vd: 2"
          />
        </FormField>
      )}
    </div>
  )
}

export default function ClassFormPage() {
  const { id } = useParams() // có id = đang sửa
  const { db, setDb } = useData()
  const { currentUser } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  // Chỉ sửa được lớp của mình
  const classItem = id ? db.classes.find((c) => c.id === id && c.tutorId === currentUser.id) : null

  const [form, setForm] = useState(() => formFromClass(classItem))
  const [errors, setErrors] = useState({})
  const [rowErrors, setRowErrors] = useState([])
  const [conflictError, setConflictError] = useState('')
  const [saving, setSaving] = useState(false)

  if (id && !classItem) {
    return (
      <EmptyState
        icon={SearchX}
        title="Không tìm thấy lớp học"
        description="Lớp không tồn tại hoặc không thuộc về bạn."
        action={<LinkButton to="/day-hoc/lop" variant="secondary">Về danh sách lớp</LinkButton>}
      />
    )
  }
  if (classItem && classItem.status === 'ended') {
    return (
      <EmptyState
        icon={SearchX}
        title="Lớp đã kết thúc"
        description="Lớp đã kết thúc chỉ xem được. Mở lại lớp nếu muốn sửa."
        action={<LinkButton to={`/day-hoc/lop/${classItem.id}`} variant="secondary">Về trang lớp</LinkButton>}
      />
    )
  }

  const backTo = classItem ? `/day-hoc/lop/${classItem.id}` : '/day-hoc/lop'
  const feeUnit = FEE_TYPES[form.feeType].unit

  function handleChange(e) {
    const { name, value } = e.target
    setForm({ ...form, [name]: value })
    setErrors({ ...errors, [name]: '' })
  }

  // Mức phí: chỉ giữ chữ số, hiển thị có dấu chấm (150.000)
  function handleFeeChange(e) {
    const digits = e.target.value.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 12)
    setForm({ ...form, feeAmount: digits })
    setErrors({ ...errors, feeAmount: '' })
  }

  // ----- Lịch cố định: sửa / thêm / xóa dòng -----
  function changeRow(index, field, value) {
    const schedule = form.schedule.map((row, i) => (i === index ? { ...row, [field]: value } : row))
    setForm({ ...form, schedule })
    setRowErrors([])
    setConflictError('')
  }
  function addRow() {
    setForm({ ...form, schedule: [...form.schedule, { ...emptyRow }] })
  }
  function removeRow(index) {
    setForm({ ...form, schedule: form.schedule.filter((_, i) => i !== index) })
    setRowErrors([])
    setConflictError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()

    // 1. Kiểm tra các ô
    const newErrors = {
      name: !form.name.trim()
        ? 'Vui lòng nhập tên lớp.'
        : form.name.trim().length > CLASS_NAME_MAX ? `Tên lớp tối đa ${CLASS_NAME_MAX} ký tự.` : '',
      subject: form.subject.trim() ? '' : 'Vui lòng nhập môn học.',
      feeAmount: form.feeAmount === '' ? 'Vui lòng nhập mức phí.' : '',
      startDate: form.startDate ? '' : 'Vui lòng chọn ngày bắt đầu.',
      expectedEndDate:
        form.expectedEndDate && form.startDate && form.expectedEndDate < form.startDate
          ? 'Ngày kết thúc dự kiến phải từ ngày bắt đầu trở đi.'
          : '',
      onlineLink: validateOnlineLink(form.onlineLink),
      schedule: form.schedule.length === 0 ? 'Vui lòng thêm ít nhất 1 buổi trong lịch cố định.' : '',
      excusedLimit: form.feeType === 'per_session' ? validateLimit(form.excusedMode, form.excusedLimit) : '',
      unexcusedLimit: form.feeType === 'per_session' ? validateLimit(form.unexcusedMode, form.unexcusedLimit) : '',
    }
    const newRowErrors = validateScheduleRows(form.schedule)
    setErrors(newErrors)
    setRowErrors(newRowErrors)
    setConflictError('')
    if (hasErrors(newErrors) || newRowErrors.some((r) => r)) return

    // 2. Kiểm tra trùng lịch với các lớp đang hoạt động khác của mình
    const schedule = sortSchedule(
      form.schedule.map((row) => ({ day: Number(row.day), start: row.start, end: row.end }))
    )
    const conflict = findScheduleConflict(db, currentUser.id, schedule, classItem?.id)
    if (conflict) {
      setConflictError(conflict)
      return
    }

    // 3. Lưu
    setSaving(true)
    await wait()
    const data = {
      name: form.name.trim(),
      subject: form.subject.trim(),
      feeType: form.feeType,
      feeAmount: Number(form.feeAmount),
      // Quy tắc tính phí khi vắng: chỉ dùng cho hình thức "Theo buổi"
      feeRules:
        form.feeType === 'per_session'
          ? {
              excused: { mode: form.excusedMode, limit: form.excusedMode === 'over' ? Number(form.excusedLimit) : 0 },
              unexcused: { mode: form.unexcusedMode, limit: form.unexcusedMode === 'over' ? Number(form.unexcusedLimit) : 0 },
            }
          : null,
      schedule,
      startDate: form.startDate,
      expectedEndDate: form.expectedEndDate || null,
      onlineLink: form.onlineLink.trim() || null,
      note: form.note.trim() || null,
    }

    if (classItem) {
      setDb({ ...db, classes: db.classes.map((c) => (c.id === classItem.id ? { ...c, ...data } : c)) })
      showToast(`Đã lưu thay đổi lớp ${data.name}`)
      navigate(`/day-hoc/lop/${classItem.id}`)
    } else {
      const newClass = { id: `c${Date.now()}`, tutorId: currentUser.id, ...data, endDate: null, status: 'active' }
      // Lưu lớp + tự tạo link tham gia lớp
      const withClass = { ...db, classes: [...db.classes, newClass] }
      setDb(createLink(withClass, { type: 'class', tutorId: currentUser.id, classId: newClass.id }))
      showToast(`Đã tạo lớp ${data.name}`)
      navigate(`/day-hoc/lop/${newClass.id}`)
    }
  }

  return (
    <>
      <Link to={backTo} className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-ink">
        <ArrowLeft size={16} /> Quay lại
      </Link>
      <PageHeader title={classItem ? 'Sửa lớp học' : 'Tạo lớp học'} />

      <form onSubmit={handleSubmit} noValidate className="max-w-3xl space-y-4">
        {/* ----- Thông tin chung ----- */}
        <Card title="Thông tin lớp">
          <div className="space-y-4">
            <FormField label="Tên lớp" htmlFor="name" required error={errors.name}>
              <TextInput
                id="name"
                name="name"
                value={form.name}
                onChange={handleChange}
                error={errors.name}
                maxLength={CLASS_NAME_MAX}
                placeholder="vd: Toán 9 - Ôn thi vào 10"
                autoFocus
              />
            </FormField>
            <FormField label="Môn học" htmlFor="subject" required error={errors.subject}>
              <TextInput
                id="subject"
                name="subject"
                maxLength={SUBJECT_MAX}
                list="subject-suggestions"
                value={form.subject}
                onChange={handleChange}
                error={errors.subject}
                placeholder="vd: Toán"
              />
              <datalist id="subject-suggestions">
                {SUBJECT_SUGGESTIONS.map((s) => <option key={s} value={s} />)}
              </datalist>
            </FormField>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Ngày bắt đầu" htmlFor="startDate" required error={errors.startDate}>
                <TextInput id="startDate" name="startDate" type="date" value={form.startDate} onChange={handleChange} error={errors.startDate} />
              </FormField>
              <FormField label="Ngày kết thúc dự kiến" htmlFor="expectedEndDate" error={errors.expectedEndDate}>
                <TextInput
                  id="expectedEndDate"
                  name="expectedEndDate"
                  type="date"
                  min={form.startDate}
                  value={form.expectedEndDate}
                  onChange={handleChange}
                  error={errors.expectedEndDate}
                />
              </FormField>
            </div>
            <FormField
              label="Link học online"
              htmlFor="onlineLink"
              error={errors.onlineLink}
              hint="Dành cho học sinh học online (Google Meet, Zoom...). Bỏ trống nếu chỉ học trực tiếp."
            >
              <TextInput
                id="onlineLink"
                name="onlineLink"
                maxLength={LINK_MAX}
                type="url"
                value={form.onlineLink}
                onChange={handleChange}
                error={errors.onlineLink}
                placeholder="vd: https://meet.google.com/abc-defg-hij"
              />
            </FormField>
            <FormField label="Ghi chú" htmlFor="note">
              <TextArea id="note" name="note" maxLength={NOTE_MAX} value={form.note} onChange={handleChange} placeholder="vd: Học tại nhà cô Lan" />
            </FormField>
          </div>
        </Card>

        {/* ----- Lịch cố định ----- */}
        <Card title="Lịch cố định">
          <p className="mb-3 text-sm text-slate-500">
            Chọn thứ và giờ học hằng tuần. Không được trùng giờ với các lớp đang dạy khác của bạn.
          </p>
          <div className="space-y-3">
            {form.schedule.map((row, index) => (
              <div key={index}>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-center">
                  <Select
                    value={row.day}
                    onChange={(e) => changeRow(index, 'day', e.target.value)}
                    className="col-span-2 sm:col-span-1"
                    aria-label={`Thứ – dòng ${index + 1}`}
                  >
                    {WEEK_DAYS.map((d) => <option key={d} value={d}>{dayLabel(d)}</option>)}
                  </Select>
                  <TextInput
                    type="time"
                    value={row.start}
                    onChange={(e) => changeRow(index, 'start', e.target.value)}
                    error={rowErrors[index]}
                    aria-label={`Giờ bắt đầu – dòng ${index + 1}`}
                  />
                  <TextInput
                    type="time"
                    value={row.end}
                    onChange={(e) => changeRow(index, 'end', e.target.value)}
                    error={rowErrors[index]}
                    aria-label={`Giờ kết thúc – dòng ${index + 1}`}
                  />
                  <Button
                    variant="ghost"
                    onClick={() => removeRow(index)}
                    disabled={form.schedule.length === 1}
                    className="col-span-2 text-red-600 hover:bg-red-50 sm:col-span-1"
                    aria-label={`Xóa dòng ${index + 1}`}
                  >
                    <Trash2 size={16} /> <span className="sm:hidden">Xóa dòng</span>
                  </Button>
                </div>
                {rowErrors[index] && <p className="mt-1 text-sm text-red-600">Dòng {index + 1}: {rowErrors[index]}</p>}
              </div>
            ))}
          </div>
          {errors.schedule && <p className="mt-2 text-sm text-red-600">{errors.schedule}</p>}
          {conflictError && <Alert type="error" className="mt-3">{conflictError}</Alert>}
          <Button variant="secondary" onClick={addRow} className="mt-3">
            <Plus size={16} /> Thêm buổi
          </Button>
        </Card>

        {/* ----- Học phí ----- */}
        <Card title="Học phí">
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Hình thức học phí" htmlFor="feeType" required>
                <Select id="feeType" name="feeType" value={form.feeType} onChange={handleChange}>
                  {Object.entries(FEE_TYPES).map(([value, type]) => (
                    <option key={value} value={value}>{type.label}</option>
                  ))}
                </Select>
              </FormField>
              <FormField
                label={`Mức phí (đồng/${feeUnit})`}
                htmlFor="feeAmount"
                required
                error={errors.feeAmount}
                hint={form.feeAmount !== '' ? `= ${formatMoney(form.feeAmount)}/${feeUnit}` : undefined}
              >
                <div className="relative">
                  <TextInput
                    id="feeAmount"
                    inputMode="numeric"
                    value={formatNumber(form.feeAmount)}
                    onChange={handleFeeChange}
                    error={errors.feeAmount}
                    placeholder="vd: 150.000"
                    className="pr-8"
                  />
                  <span className="pointer-events-none absolute inset-y-0 right-3 grid place-items-center text-sm text-slate-400">đ</span>
                </div>
              </FormField>
            </div>

            {form.feeType === 'per_session' ? (
              <div className="space-y-4 rounded-lg bg-slate-50 p-4">
                <p className="text-sm font-medium">Quy tắc tính phí khi vắng</p>
                <p className="text-xs text-slate-500">Có mặt: luôn tính. Buổi bị hủy: không tính. Buổi học bù: tính theo điểm danh như buổi thường.</p>
                <AbsenceRuleField
                  label="Vắng có phép"
                  name="excused"
                  mode={form.excusedMode}
                  limit={form.excusedLimit}
                  error={errors.excusedLimit}
                  onChange={handleChange}
                />
                <AbsenceRuleField
                  label="Vắng không phép"
                  name="unexcused"
                  mode={form.unexcusedMode}
                  limit={form.unexcusedLimit}
                  error={errors.unexcusedLimit}
                  onChange={handleChange}
                />
              </div>
            ) : (
              <p className="text-sm text-slate-500">Học phí cố định theo {feeUnit}, buổi vắng không tự trừ.</p>
            )}
          </div>
        </Card>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <LinkButton to={backTo} variant="secondary">Hủy</LinkButton>
          <Button type="submit" loading={saving}>{classItem ? 'Lưu thay đổi' : 'Tạo lớp'}</Button>
        </div>
      </form>
    </>
  )
}
