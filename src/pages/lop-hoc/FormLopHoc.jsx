// UC4 – Tạo lớp (/tao-lop) và Sửa lớp (/day-hoc/lop/:id/sua), dùng chung 1 form.
// - Chỉ "Tên lớp" bắt buộc. Ô khác dùng mặc định: ngày bắt đầu = hôm nay, hình thức = Theo buổi,
//   mức phí trống = "Chưa thiết lập học phí", lịch cố định được để trống (chưa sinh buổi học).
// - Quy tắc tính phí khi vắng chỉ có khi hình thức "Theo buổi"; mỗi loại vắng có N riêng.
// - Tạo lớp có thêm phần "Học sinh" (không bắt buộc): CHỈ chọn hồ sơ có sẵn (26/10/2026 – bỏ "Tạo hồ sơ mới" trong form;
//   hồ sơ mới tạo ở menu Học sinh, hoặc thêm vào lớp sau ở Chi tiết lớp).
//   Chỉ lưu khi bấm "Tạo lớp" và dữ liệu lớp hợp lệ.
// - Form Sửa lớp không có phần Học sinh (thêm / xóa ở Chi tiết lớp).
// - 21/11/2026 – CHÍNH SÁCH HỌC PHÍ (utils/feePolicies.js): sửa học phí (hình thức, mức phí, quy tắc vắng) -> thêm chính sách mới
//   áp dụng TỪ HÔM NAY, buổi / tháng trước đó giữ mức cũ. Đổi hình thức chỉ được khi đã chốt hết học phí tới hôm qua.
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Plus, Trash2, SearchX, X } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { wait } from '../../utils/auth'
import { hasErrors, validateOnlineLink, LINK_MAX, NOTE_MAX } from '../../utils/validation'
import { formatNumber, formatMoney, FEE_TYPES, WEEK_DAYS, dayLabel, sortSchedule, todayISO, normalizeText, formatDate } from '../../utils/format'
import {
  CLASS_NAME_MAX, ABSENCE_MODES, DEFAULT_FEE_RULES, validateScheduleRows, findScheduleConflict, isBlankScheduleRow,
  addMembersToClass,
} from '../../utils/classes'
import { keepPastSessions } from '../../utils/sessions'
import { saveFeePolicy } from '../../utils/feePolicies'
import { countUnclosedBefore } from '../../utils/fee'
import { addDays } from '../../utils/dates'
import { profileParents } from '../hoc-sinh/TruongHoSoHocSinh'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import Button, { LinkButton } from '../../components/common/Button'
import EmptyState from '../../components/common/EmptyState'
import FormField from '../../components/common/FormField'
import TextInput from '../../components/common/TextInput'
import TextArea from '../../components/common/TextArea'
import Select from '../../components/common/Select'
import Alert from '../../components/common/Alert'

const emptyRow = { day: '1', start: '', end: '' }

// Giá trị form ban đầu (tạo mới hoặc từ lớp có sẵn)
function formFromClass(classItem) {
  if (!classItem) {
    return {
      name: '',
      feeType: 'per_session',
      feeAmount: '',
      startDate: todayISO(),
      expectedEndDate: '',
      onlineLink: '',
      note: '',
      schedule: [], // lịch cố định không bắt buộc
      absentMode: DEFAULT_FEE_RULES.absent.mode,
      absentLimit: '',
    }
  }
  const rule = classItem.feeRules?.absent || DEFAULT_FEE_RULES.absent
  return {
    name: classItem.name,
    feeType: classItem.feeType,
    feeAmount: classItem.feeAmount === null || classItem.feeAmount === undefined ? '' : String(classItem.feeAmount),
    startDate: classItem.startDate,
    expectedEndDate: classItem.expectedEndDate || '',
    onlineLink: classItem.onlineLink || '',
    note: classItem.note || '',
    schedule: sortSchedule(classItem.schedule || []).map((s) => ({ day: String(s.day), start: s.start, end: s.end })),
    absentMode: rule.mode,
    absentLimit: rule.mode === 'over' ? String(rule.limit) : '',
  }
}

// Kiểm tra số buổi N (1-31) khi chọn "Chỉ tính khi vượt N buổi trong kỳ"
function validateLimit(mode, limit) {
  if (mode !== 'over') return ''
  const n = Number(limit)
  if (!/^\d+$/.test(limit) || n < 1 || n > 31) return 'Số buổi N phải là số nguyên từ 1 đến 31.'
  return ''
}

// Dòng quy tắc tính phí khi vắng; chọn "vượt N buổi" thì ô N hiện ngay bên cạnh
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
        <FormField label="N (buổi/kỳ)" htmlFor={`${name}Limit`} required error={error}>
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

  // ----- Phần Học sinh (chỉ khi tạo lớp) -----
  // students: [{ key, profileId, name, note }] – hồ sơ có sẵn đã chọn (chưa lưu)
  const [students, setStudents] = useState([])
  const [keyword, setKeyword] = useState('')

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
        description="Mở lại lớp để sửa."
        action={<LinkButton to={`/day-hoc/lop/${classItem.id}`} variant="secondary">Về trang lớp</LinkButton>}
      />
    )
  }

  // Quay lại: sửa -> Chi tiết lớp; tạo -> danh sách lớp, chưa có lớp nào thì về Trang chủ
  const hasClasses = db.classes.some((c) => c.tutorId === currentUser.id)
  const backTo = classItem ? `/day-hoc/lop/${classItem.id}` : hasClasses ? '/day-hoc/lop' : '/'
  const feeUnit = FEE_TYPES[form.feeType].unit

  // Hồ sơ có sẵn của gia sư, tìm theo họ tên / SĐT (học sinh hoặc phụ huynh)
  const myProfiles = db.studentProfiles.filter((p) => p.tutorId === currentUser.id)
  const search = normalizeText(keyword.trim())
  const shownProfiles = myProfiles.filter(
    (p) =>
      !search ||
      normalizeText(p.fullName).includes(search) ||
      (p.phone || '').includes(search) ||
      profileParents(p).some((x) => (x.phone || '').includes(search))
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

  // ----- Học sinh: chọn hồ sơ có sẵn vào danh sách (chưa lưu) -----
  function toggleProfile(profile) {
    if (chosenIds.includes(profile.id)) {
      setStudents(students.filter((s) => s.profileId !== profile.id))
    } else {
      const note = profile.userId ? 'Đã liên kết tài khoản' : 'Hồ sơ có sẵn'
      setStudents([...students, { key: profile.id, profileId: profile.id, name: profile.fullName, note }])
    }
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
        ? 'Vui lòng nhập tên lớp'
        : form.name.trim().length > CLASS_NAME_MAX ? `Tên lớp tối đa ${CLASS_NAME_MAX} ký tự` : '',
      feeAmount: form.feeAmount !== '' && !/^\d+$/.test(form.feeAmount) ? 'Học phí phải >=0' : '',
      expectedEndDate:
        form.expectedEndDate && form.expectedEndDate < startDate ? 'Ngày kết thúc phải từ ngày bắt đầu trở đi' : '',
      onlineLink: validateOnlineLink(form.onlineLink),
      absentLimit: form.feeType === 'per_session' ? validateLimit(form.absentMode, form.absentLimit) : '',
      // Đổi hình thức học phí: phải chốt hết học phí tới hôm qua (để không kỳ nào trộn 2 hình thức)
      feeType: '',
    }
    if (classItem && form.feeType !== classItem.feeType) {
      const unclosed = countUnclosedBefore(db, classItem, todayISO())
      if (unclosed > 0) {
        newErrors.feeType = `Còn ${unclosed} học sinh chưa chốt học phí tới hôm qua. Chốt hết ở trang Học phí rồi mới đổi hình thức.`
      }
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
      feeType: form.feeType,
      feeAmount: form.feeAmount === '' ? null : Number(form.feeAmount), // trống = chưa thiết lập học phí
      // Quy tắc tính phí khi vắng: chỉ dùng cho hình thức "Theo buổi"
      feeRules:
        form.feeType === 'per_session'
          ? { absent: { mode: form.absentMode, limit: form.absentMode === 'over' ? Number(form.absentLimit) : 0 } }
          : null,
      schedule,
      startDate,
      expectedEndDate: form.expectedEndDate || null,
      onlineLink: form.onlineLink.trim() || null,
      note: form.note.trim() || null,
    }

    if (classItem) {
      const scheduleKey = (list) => sortSchedule(list).map((s) => `${Number(s.day)}-${s.start}-${s.end}`).join(',')
      const scheduleChanged = scheduleKey(classItem.schedule) !== scheduleKey(schedule)
      let updated = { ...classItem, ...data }
      let nextDb = db
      // Đổi lịch cố định: lịch mới áp dụng TỪ HÔM NAY. Các buổi trước hôm nay giữ theo lịch cũ (lưu lại thành bản ghi).
      if (scheduleChanged) {
        nextDb = keepPastSessions(db, classItem, addDays(todayISO(), -1))
        updated = { ...updated, scheduleFrom: todayISO() }
      }
      nextDb = { ...nextDb, classes: nextDb.classes.map((c) => (c.id === classItem.id ? updated : c)) }
      // Học phí đổi -> thêm chính sách mới áp dụng từ hôm nay (không đổi thì thôi)
      nextDb = saveFeePolicy(nextDb, classItem, data, todayISO())
      setDb(nextDb)
      navigate(`/day-hoc/lop/${classItem.id}`)
      return
    }

    // Tạo lớp: lưu lớp -> thêm các hồ sơ đã chọn vào lớp
    const newClass = { id: `c${Date.now()}`, tutorId: currentUser.id, ...data, endDate: null, status: 'active' }
    let next = { ...db, classes: [...db.classes, newClass] }
    next = saveFeePolicy(next, newClass, data, startDate) // chính sách học phí đầu tiên, áp dụng từ ngày bắt đầu lớp
    const profileIds = students.map((s) => s.profileId)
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
              hint="Link Google Meet, Zoom nếu học online."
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
            Thứ và giờ học hằng tuần. Không trùng giờ với lớp khác của bạn.
          </p>
          {form.schedule.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-300 px-4 py-3 text-sm text-slate-500">
              Chưa có lịch. Thêm lịch để có buổi học.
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
        </Card>

        {/* ----- Học phí ----- */}
        <Card title="Học phí">
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                label="Hình thức học phí"
                htmlFor="feeType"
                error={errors.feeType}
                hint={form.feeType !== 'per_session' ? 'Học sinh nghỉ thì điều chỉnh ở trang Học phí.' : undefined}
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
                hint={form.feeAmount !== '' ? `= ${formatMoney(form.feeAmount)}/${feeUnit}` : 'Để trống nếu chưa có.'}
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

            {classItem && (
              <p className="text-xs text-slate-500">
                Đổi học phí: mức mới áp dụng từ hôm nay ({formatDate(todayISO())}); các buổi / tháng trước vẫn tính theo mức cũ.
              </p>
            )}

            {/* Quy tắc tính phí khi vắng: chỉ với hình thức "Theo buổi" */}
            {form.feeType === 'per_session' && (
              <div className="space-y-4 rounded-lg bg-slate-50 p-4">
                <p className="text-sm font-medium">Quy tắc tính phí khi vắng</p>
                <p className="text-xs text-slate-500">
                  Có mặt: luôn tính. Buổi hủy: không tính. "Vượt N buổi": N buổi vắng đầu tiên trong kỳ không tính.
                </p>
                <AbsenceRuleField
                  label="Buổi vắng"
                  name="absent"
                  mode={form.absentMode}
                  limit={form.absentLimit}
                  error={errors.absentLimit}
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
              Không bắt buộc. Học sinh có tài khoản: gửi link liên kết ở tab Học sinh.
            </p>

            {/* Học sinh đã chọn */}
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

            {myProfiles.length === 0 ? (
                <p className="py-4 text-center text-sm text-slate-500">
                  Chưa có hồ sơ học sinh. Tạo hồ sơ ở menu Học sinh, rồi thêm vào lớp ở Chi tiết lớp.
                </p>
              ) : (
                <div className="space-y-3">
                  <TextInput
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    placeholder="Tìm theo họ tên, số điện thoại"
                    aria-label="Tìm hồ sơ học sinh"
                  />
                  {shownProfiles.length === 0 ? (
                    <p className="py-3 text-center text-sm text-slate-500">Không tìm thấy hồ sơ.</p>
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
              )}
          </Card>
        )}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="submit" loading={saving}>Lưu</Button>
        </div>
      </form>
    </>
  )
}
