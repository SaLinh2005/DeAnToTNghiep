// UC4 – Tạo lớp (/tao-lop) và Sửa lớp (/day-hoc/lop/:id/sua), dùng chung 1 form.
// - Chỉ "Tên lớp" bắt buộc. Ô khác dùng mặc định: ngày bắt đầu = hôm nay, hình thức = Theo buổi,
//   mức phí trống = "Chưa thiết lập học phí", lịch cố định được để trống (chưa sinh buổi học).
// - Quy tắc tính phí khi vắng chỉ có khi hình thức "Theo buổi"; mỗi loại vắng có N riêng.
// - Tạo lớp có thêm phần "Học sinh" (không bắt buộc): chọn hồ sơ có sẵn / tạo hồ sơ mới (extend UC5 – 5.1).
//   Chỉ lưu khi bấm "Tạo lớp" và dữ liệu lớp hợp lệ.
// - Sửa lớp: đổi lịch cố định của lớp đang dạy + ô "Tự động gửi thông báo qua Zalo" đang tick (mặc định)
//   -> tự gửi lịch mới và ngày áp dụng (hôm nay) cho học sinh đang trong lớp + phụ huynh (UC16). Form Sửa lớp không có phần này (thêm / gỡ ở Chi tiết lớp).
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Plus, Trash2, SearchX, X, UserPlus } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { wait } from '../../utils/auth'
import { hasErrors, validateOnlineLink, SUBJECT_MAX, LINK_MAX, NOTE_MAX, PHONE_REGEX } from '../../utils/validation'
import { formatNumber, formatMoney, FEE_TYPES, WEEK_DAYS, dayLabel, sortSchedule, todayISO, normalizeText } from '../../utils/format'
import {
  CLASS_NAME_MAX, ABSENCE_MODES, DEFAULT_FEE_RULES, validateScheduleRows, findScheduleConflict, isBlankScheduleRow,
  addMembersToClass,
} from '../../utils/classes'
import { addProfileWithLinks } from '../../utils/inviteLinks'
import { autoSendZalo, activeProfiles, withZaloSummary } from '../../utils/zalo'
import AutoZaloCheckbox from '../../components/common/AutoZaloCheckbox'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import Button, { LinkButton } from '../../components/common/Button'
import EmptyState from '../../components/common/EmptyState'
import FormField from '../../components/common/FormField'
import TextInput from '../../components/common/TextInput'
import TextArea from '../../components/common/TextArea'
import Select from '../../components/common/Select'
import Alert from '../../components/common/Alert'
import Tabs from '../../components/common/Tabs'

// Gợi ý môn học (vẫn gõ môn khác được)
const SUBJECT_SUGGESTIONS = ['Toán', 'Ngữ văn', 'Tiếng Anh', 'Vật lý', 'Hóa học', 'Sinh học', 'Lịch sử', 'Địa lý', 'Tin học']
const NAME_MAX = 50 // họ tên học sinh, tên phụ huynh

const emptyRow = { day: '1', start: '', end: '' }
const emptyNewStudent = { fullName: '', phone: '', parentName: '', parentPhone: '' }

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
      schedule: [], // lịch cố định không bắt buộc
      excusedMode: DEFAULT_FEE_RULES.excused.mode,
      excusedLimit: '',
      unexcusedMode: DEFAULT_FEE_RULES.unexcused.mode,
      unexcusedLimit: '',
    }
  }
  const rules = classItem.feeRules || DEFAULT_FEE_RULES
  return {
    name: classItem.name,
    subject: classItem.subject || '',
    feeType: classItem.feeType,
    feeAmount: classItem.feeAmount === null || classItem.feeAmount === undefined ? '' : String(classItem.feeAmount),
    startDate: classItem.startDate,
    expectedEndDate: classItem.expectedEndDate || '',
    onlineLink: classItem.onlineLink || '',
    note: classItem.note || '',
    schedule: sortSchedule(classItem.schedule || []).map((s) => ({ day: String(s.day), start: s.start, end: s.end })),
    excusedMode: rules.excused.mode,
    excusedLimit: rules.excused.mode === 'over' ? String(rules.excused.limit) : '',
    unexcusedMode: rules.unexcused.mode,
    unexcusedLimit: rules.unexcused.mode === 'over' ? String(rules.unexcused.limit) : '',
  }
}

// Kiểm tra số buổi N (1-31) khi chọn "Chỉ tính khi vượt N buổi trong tháng"
function validateLimit(mode, limit) {
  if (mode !== 'over') return ''
  const n = Number(limit)
  if (!/^\d+$/.test(limit) || n < 1 || n > 31) return 'Số buổi N phải là số nguyên từ 1 đến 31.'
  return ''
}

// Kiểm tra hồ sơ mới (form rút gọn trong phần Học sinh)
function validateNewStudent(data) {
  const phoneError = (value) => (value.trim() && !PHONE_REGEX.test(value.trim()) ? 'Số điện thoại gồm 10 chữ số và bắt đầu bằng 0.' : '')
  return {
    fullName: data.fullName.trim() ? '' : 'Vui lòng nhập họ tên học sinh.',
    phone: phoneError(data.phone),
    parentPhone: phoneError(data.parentPhone),
  }
}

// 1 dòng quy tắc tính phí cho 1 loại vắng; chọn "vượt N buổi" thì ô N hiện ngay bên cạnh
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
  const [overlapError, setOverlapError] = useState('')
  const [conflictError, setConflictError] = useState('')
  const [saving, setSaving] = useState(false)
  const [autoZalo, setAutoZalo] = useState(true) // Sửa lớp: tự động gửi Zalo khi đổi lịch cố định

  // ----- Phần Học sinh (chỉ khi tạo lớp) -----
  // students: [{ key, profileId, name, note }] (hồ sơ có sẵn) hoặc [{ key, data, name, note }] (hồ sơ mới, chưa lưu)
  const [students, setStudents] = useState([])
  const [studentTab, setStudentTab] = useState('existing')
  const [keyword, setKeyword] = useState('')
  const [newStudent, setNewStudent] = useState(emptyNewStudent)
  const [newStudentErrors, setNewStudentErrors] = useState({})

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

  // Hồ sơ có sẵn của gia sư, tìm theo họ tên / SĐT (học sinh hoặc phụ huynh)
  const myProfiles = db.studentProfiles.filter((p) => p.tutorId === currentUser.id)
  const search = normalizeText(keyword.trim())
  const shownProfiles = myProfiles.filter(
    (p) =>
      !search ||
      normalizeText(p.fullName).includes(search) ||
      (p.phone || '').includes(search) ||
      (p.parentPhone || '').includes(search)
  )
  const chosenIds = students.filter((s) => s.profileId).map((s) => s.profileId)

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
  function clearScheduleErrors() {
    setRowErrors([])
    setOverlapError('')
    setConflictError('')
  }
  function changeRow(index, field, value) {
    const schedule = form.schedule.map((row, i) => (i === index ? { ...row, [field]: value } : row))
    setForm({ ...form, schedule })
    clearScheduleErrors()
  }
  function addRow() {
    setForm({ ...form, schedule: [...form.schedule, { ...emptyRow }] })
  }
  function removeRow(index) {
    setForm({ ...form, schedule: form.schedule.filter((_, i) => i !== index) })
    clearScheduleErrors()
  }

  // ----- Học sinh: chọn hồ sơ có sẵn / thêm hồ sơ mới vào danh sách (chưa lưu) -----
  function toggleProfile(profile) {
    if (chosenIds.includes(profile.id)) {
      setStudents(students.filter((s) => s.profileId !== profile.id))
    } else {
      const note = profile.userId ? 'Đã liên kết tài khoản' : 'Hồ sơ có sẵn'
      setStudents([...students, { key: profile.id, profileId: profile.id, name: profile.fullName, note }])
    }
  }
  function changeNewStudent(e) {
    const { name, value } = e.target
    setNewStudent({ ...newStudent, [name]: value })
    setNewStudentErrors({ ...newStudentErrors, [name]: '' })
  }
  function addNewStudent() {
    const newErrors = validateNewStudent(newStudent)
    setNewStudentErrors(newErrors)
    if (hasErrors(newErrors)) return
    const data = {
      fullName: newStudent.fullName.trim(),
      phone: newStudent.phone.trim() || null,
      parentName: newStudent.parentName.trim() || null,
      parentPhone: newStudent.parentPhone.trim() || null,
    }
    setStudents([...students, { key: `new${Date.now()}`, data, name: data.fullName, note: 'Hồ sơ mới' }])
    setNewStudent(emptyNewStudent)
  }
  function removeStudent(key) {
    setStudents(students.filter((s) => s.key !== key))
  }

  async function handleSubmit(e) {
    e.preventDefault()

    // 1. Kiểm tra các ô (chỉ Tên lớp bắt buộc)
    const startDate = form.startDate || todayISO() // để trống -> hôm nay
    const newErrors = {
      name: !form.name.trim()
        ? 'Vui lòng nhập tên lớp.'
        : form.name.trim().length > CLASS_NAME_MAX ? `Tên lớp tối đa ${CLASS_NAME_MAX} ký tự.` : '',
      feeAmount: form.feeAmount !== '' && !/^\d+$/.test(form.feeAmount) ? 'Mức phí phải là số nguyên từ 0 trở lên.' : '',
      expectedEndDate:
        form.expectedEndDate && form.expectedEndDate < startDate ? 'Ngày kết thúc phải từ ngày bắt đầu trở đi.' : '',
      onlineLink: validateOnlineLink(form.onlineLink),
      excusedLimit: form.feeType === 'per_session' ? validateLimit(form.excusedMode, form.excusedLimit) : '',
      unexcusedLimit: form.feeType === 'per_session' ? validateLimit(form.unexcusedMode, form.unexcusedLimit) : '',
    }
    const scheduleCheck = validateScheduleRows(form.schedule)
    setErrors(newErrors)
    setRowErrors(scheduleCheck.rowErrors)
    setOverlapError(scheduleCheck.overlapError)
    setConflictError('')
    if (hasErrors(newErrors) || scheduleCheck.rowErrors.some((r) => r) || scheduleCheck.overlapError) return

    // 2. Kiểm tra trùng lịch với các lớp đang hoạt động khác của mình (dòng trống bỏ qua)
    const schedule = sortSchedule(
      form.schedule
        .filter((row) => !isBlankScheduleRow(row))
        .map((row) => ({ day: Number(row.day), start: row.start, end: row.end }))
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
      subject: form.subject.trim() || null,
      feeType: form.feeType,
      feeAmount: form.feeAmount === '' ? null : Number(form.feeAmount), // trống = chưa thiết lập học phí
      // Quy tắc tính phí khi vắng: chỉ dùng cho hình thức "Theo buổi"
      feeRules:
        form.feeType === 'per_session'
          ? {
              excused: { mode: form.excusedMode, limit: form.excusedMode === 'over' ? Number(form.excusedLimit) : 0 },
              unexcused: { mode: form.unexcusedMode, limit: form.unexcusedMode === 'over' ? Number(form.unexcusedLimit) : 0 },
            }
          : null,
      schedule,
      startDate,
      expectedEndDate: form.expectedEndDate || null,
      onlineLink: form.onlineLink.trim() || null,
      note: form.note.trim() || null,
    }

    if (classItem) {
      const updated = { ...classItem, ...data }
      let nextDb = { ...db, classes: db.classes.map((c) => (c.id === classItem.id ? updated : c)) }
      // Đổi lịch cố định của lớp đang dạy -> tự động gửi Zalo lịch mới (áp dụng từ hôm nay)
      const scheduleKey = (list) => sortSchedule(list).map((s) => `${Number(s.day)}-${s.start}-${s.end}`).join(',')
      const scheduleChanged = scheduleKey(classItem.schedule) !== scheduleKey(schedule)
      let sendResult = null
      if (autoZalo && scheduleChanged && classItem.status === 'active') {
        sendResult = autoSendZalo(nextDb, {
          classItem: updated,
          template: 'schedule',
          target: { fixedSchedule: { schedule, from: todayISO() } },
          profiles: activeProfiles(nextDb, classItem.id),
        })
        nextDb = sendResult.db
      }
      setDb(nextDb)
      showToast(withZaloSummary(`Đã lưu thay đổi lớp ${data.name}`, sendResult))
      navigate(`/day-hoc/lop/${classItem.id}`)
      return
    }

    // Tạo lớp: lưu lớp -> lưu hồ sơ mới (+ link hồ sơ, link phụ huynh) -> thêm học sinh vào lớp
    const newClass = { id: `c${Date.now()}`, tutorId: currentUser.id, ...data, endDate: null, status: 'active' }
    let next = { ...db, classes: [...db.classes, newClass] }
    const profileIds = []
    students.forEach((s, index) => {
      if (s.profileId) {
        profileIds.push(s.profileId)
        return
      }
      const profile = {
        id: `p${Date.now()}_${index}`,
        tutorId: currentUser.id,
        userId: null,
        birthYear: null,
        school: null,
        grade: null,
        note: null,
        ...s.data,
      }
      next = addProfileWithLinks(next, profile).db
      profileIds.push(profile.id)
    })
    if (profileIds.length > 0) next = addMembersToClass(next, newClass.id, profileIds)
    setDb(next)
    showToast(profileIds.length > 0 ? `Đã tạo lớp và thêm ${profileIds.length} học sinh` : 'Đã tạo lớp')
    navigate(`/day-hoc/lop/${newClass.id}`)
  }

  return (
    <>
      <Link to={backTo} className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-ink">
        <ArrowLeft size={16} /> Quay lại
      </Link>
      <PageHeader title={classItem ? 'Sửa lớp học' : 'Tạo lớp học'} description="Chỉ Tên lớp là bắt buộc, các ô khác bổ sung sau cũng được." />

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
            <FormField label="Môn học" htmlFor="subject">
              <TextInput
                id="subject"
                name="subject"
                maxLength={SUBJECT_MAX}
                list="subject-suggestions"
                value={form.subject}
                onChange={handleChange}
                placeholder="vd: Toán"
              />
              <datalist id="subject-suggestions">
                {SUBJECT_SUGGESTIONS.map((s) => <option key={s} value={s} />)}
              </datalist>
            </FormField>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Ngày bắt đầu" htmlFor="startDate" hint="Mặc định hôm nay.">
                <TextInput id="startDate" name="startDate" type="date" value={form.startDate} onChange={handleChange} />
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

        {/* ----- Lịch cố định (không bắt buộc) ----- */}
        <Card title="Lịch cố định">
          <p className="mb-3 text-sm text-slate-500">
            Chọn thứ và giờ học hằng tuần (không bắt buộc). Không được trùng giờ với các lớp đang dạy khác của bạn.
          </p>
          {form.schedule.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-300 px-4 py-3 text-sm text-slate-500">
              Chưa có lịch cố định. Lớp chưa có buổi học nào cho tới khi thêm lịch.
            </p>
          ) : (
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
                      className="col-span-2 text-red-600 hover:bg-red-50 sm:col-span-1"
                      aria-label={`Xóa dòng ${index + 1}`}
                    >
                      <Trash2 size={16} /> <span className="sm:hidden">Xóa dòng</span>
                    </Button>
                  </div>
                  {rowErrors[index] && <p className="mt-1 text-sm text-red-600">{rowErrors[index]}</p>}
                </div>
              ))}
            </div>
          )}
          {overlapError && <p className="mt-2 text-sm text-red-600">{overlapError}</p>}
          {conflictError && <Alert type="error" className="mt-3">{conflictError}</Alert>}
          <Button variant="secondary" onClick={addRow} className="mt-3">
            <Plus size={16} /> Thêm buổi
          </Button>
          {/* Sửa lớp đang dạy: đổi lịch cố định thì tự gửi Zalo */}
          {classItem && classItem.status === 'active' && (
            <AutoZaloCheckbox
              className="mt-4 border-t border-slate-100 pt-3"
              checked={autoZalo}
              onChange={setAutoZalo}
              hint="Khi lịch cố định thay đổi: gửi lịch mới và ngày áp dụng cho học sinh đang trong lớp và phụ huynh."
            />
          )}
        </Card>

        {/* ----- Học phí ----- */}
        <Card title="Học phí">
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                label="Hình thức học phí"
                htmlFor="feeType"
                hint={form.feeType !== 'per_session' ? 'Khi học sinh nghỉ, bạn có thể điều chỉnh học phí ở trang Học phí.' : undefined}
              >
                <Select id="feeType" name="feeType" value={form.feeType} onChange={handleChange}>
                  {Object.entries(FEE_TYPES).map(([value, type]) => (
                    <option key={value} value={value}>{type.label}</option>
                  ))}
                </Select>
              </FormField>
              <FormField
                label={`Mức phí (đồng/${feeUnit})`}
                htmlFor="feeAmount"
                error={errors.feeAmount}
                hint={form.feeAmount !== '' ? `= ${formatMoney(form.feeAmount)}/${feeUnit}` : 'Để trống nếu chưa thiết lập học phí.'}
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

            {/* Quy tắc tính phí khi vắng: chỉ với hình thức "Theo buổi" */}
            {form.feeType === 'per_session' && (
              <div className="space-y-4 rounded-lg bg-slate-50 p-4">
                <p className="text-sm font-medium">Quy tắc tính phí khi vắng</p>
                <p className="text-xs text-slate-500">
                  Có mặt: luôn tính. Buổi bị hủy: không tính. Mỗi loại vắng đếm riêng số buổi trong tháng; "vượt N buổi" nghĩa là N buổi
                  đầu không tính, từ buổi thứ N+1 mới tính.
                </p>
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
            )}
          </div>
        </Card>

        {/* ----- Học sinh (chỉ khi tạo lớp, không bắt buộc) ----- */}
        {!classItem && (
          <Card title="Học sinh">
            <p className="mb-3 text-sm text-slate-500">
              Không bắt buộc. Học sinh chỉ được thêm vào lớp khi bấm "Tạo lớp". Học sinh có tài khoản: gửi link liên kết
              tài khoản của hồ sơ (ở tab Học sinh hoặc Chi tiết hồ sơ) để các em xem được lớp.
            </p>

            {/* Học sinh đã chọn / đã tạo */}
            {students.length > 0 && (
              <div className="mb-4 flex flex-wrap gap-2">
                {students.map((s) => (
                  <span key={s.key} className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 py-1 pr-1 pl-3 text-sm">
                    <span className="font-medium">{s.name}</span>
                    <span className="text-xs text-slate-500">· {s.note}</span>
                    <button
                      type="button"
                      onClick={() => removeStudent(s.key)}
                      className="rounded-full p-1 text-slate-500 hover:bg-white hover:text-red-600"
                      aria-label={`Bỏ ${s.name}`}
                    >
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <Tabs
              className="mb-4"
              value={studentTab}
              onChange={setStudentTab}
              tabs={[
                { value: 'existing', label: 'Chọn từ hồ sơ có sẵn', count: myProfiles.length },
                { value: 'new', label: 'Tạo hồ sơ mới' },
              ]}
            />

            {studentTab === 'existing' &&
              (myProfiles.length === 0 ? (
                <p className="py-4 text-center text-sm text-slate-500">Bạn chưa có hồ sơ học sinh nào. Hãy chuyển sang "Tạo hồ sơ mới".</p>
              ) : (
                <div className="space-y-3">
                  <TextInput
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    placeholder="Tìm theo họ tên, số điện thoại"
                    aria-label="Tìm hồ sơ học sinh"
                  />
                  {shownProfiles.length === 0 ? (
                    <p className="py-3 text-center text-sm text-slate-500">Không tìm thấy hồ sơ phù hợp.</p>
                  ) : (
                    <ul className="max-h-72 divide-y divide-slate-100 overflow-y-auto rounded-lg border border-slate-200">
                      {shownProfiles.map((p) => (
                        <li key={p.id}>
                          <label className="flex cursor-pointer items-center gap-3 px-4 py-2.5 hover:bg-slate-50">
                            <input
                              type="checkbox"
                              checked={chosenIds.includes(p.id)}
                              onChange={() => toggleProfile(p)}
                              className="h-4 w-4 accent-brand-600"
                            />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-medium">{p.fullName}</span>
                              <span className="block text-xs text-slate-500">
                                {p.grade || 'Chưa cập nhật lớp/khối'}
                                {p.userId ? ' · Đã liên kết tài khoản' : ''}
                              </span>
                            </span>
                          </label>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}

            {studentTab === 'new' && (
              // Nhấn Enter trong các ô này = bấm "Thêm" (không gửi cả form tạo lớp)
              <div
                className="space-y-4"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addNewStudent()
                  }
                }}
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField label="Họ tên học sinh" htmlFor="newFullName" required error={newStudentErrors.fullName}>
                    <TextInput id="newFullName" name="fullName" maxLength={NAME_MAX} value={newStudent.fullName} onChange={changeNewStudent} error={newStudentErrors.fullName} />
                  </FormField>
                  <FormField label="SĐT học sinh" htmlFor="newPhone" error={newStudentErrors.phone}>
                    <TextInput id="newPhone" name="phone" inputMode="numeric" maxLength={10} value={newStudent.phone} onChange={changeNewStudent} error={newStudentErrors.phone} />
                  </FormField>
                  <FormField label="Tên phụ huynh" htmlFor="newParentName">
                    <TextInput id="newParentName" name="parentName" maxLength={NAME_MAX} value={newStudent.parentName} onChange={changeNewStudent} />
                  </FormField>
                  <FormField label="SĐT phụ huynh" htmlFor="newParentPhone" error={newStudentErrors.parentPhone}>
                    <TextInput id="newParentPhone" name="parentPhone" inputMode="numeric" maxLength={10} value={newStudent.parentPhone} onChange={changeNewStudent} error={newStudentErrors.parentPhone} />
                  </FormField>
                </div>
                <Button variant="secondary" onClick={addNewStudent}>
                  <UserPlus size={16} /> Thêm
                </Button>
              </div>
            )}
          </Card>
        )}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <LinkButton to={backTo} variant="secondary">Hủy</LinkButton>
          <Button type="submit" loading={saving}>{classItem ? 'Lưu thay đổi' : 'Tạo lớp'}</Button>
        </div>
      </form>
    </>
  )
}
