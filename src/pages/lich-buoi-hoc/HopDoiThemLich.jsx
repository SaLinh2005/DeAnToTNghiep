// Hộp thoại chọn ngày giờ – dùng chung cho:
//   mode 'reschedule' : Dời buổi học (UC6 – 6.1 Thay đổi buổi học)  -> cần session, classItem
//   mode 'makeup'     : Thêm buổi học (UC6 – 6.2) -> cần classItem HOẶC classOptions (cho chọn lớp)
// 21/10/2026: bỏ gửi thông báo Zalo (ngoài phạm vi đề tài).
import { useState } from 'react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { todayISO } from '../../utils/format'
import { wait } from '../../utils/auth'
import { hasErrors } from '../../utils/validation'
import {
  validateSessionTime, findTimeConflict, rescheduleSession, addMakeupSession,
  formatSessionTime,
} from '../../utils/sessions'
import Modal from '../../components/common/Modal'
import Button from '../../components/common/Button'
import FormField from '../../components/common/FormField'
import TextInput from '../../components/common/TextInput'
import TextArea from '../../components/common/TextArea'
import Select from '../../components/common/Select'
import Alert from '../../components/common/Alert'

export default function SessionTimeModal({ mode, session = null, classItem = null, classOptions = [], onClose, onDone }) {
  const { db, setDb } = useData()
  const { currentUser } = useAuth()
  const { showToast } = useToast()
  const isReschedule = mode === 'reschedule'

  const [classId, setClassId] = useState(classItem?.id || classOptions[0]?.id || '')
  const [form, setForm] = useState({
    date: isReschedule ? session.date : todayISO(),
    start: isReschedule ? session.start : '',
    end: isReschedule ? session.end : '',
    note: '',
  })
  const [errors, setErrors] = useState({})
  const [conflict, setConflict] = useState('')
  const [saving, setSaving] = useState(false)

  const selectedClass = classItem || classOptions.find((c) => c.id === classId)

  function handleChange(e) {
    const { name, value } = e.target
    setForm({ ...form, [name]: value })
    setErrors({})
    setConflict('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!selectedClass) return
    const newErrors = validateSessionTime(form, selectedClass)
    if (isReschedule && !hasErrors(newErrors) && form.date === session.date && form.start === session.start && form.end === session.end) {
      newErrors.date = 'Thời gian mới đang trùng với thời gian hiện tại của buổi học.'
    }
    setErrors(newErrors)
    if (hasErrors(newErrors)) return

    // Không trùng giờ với buổi khác của mình
    const clash = findTimeConflict(db, currentUser.id, form, isReschedule ? session.id : null)
    if (clash) {
      setConflict(clash)
      return
    }

    setSaving(true)
    await wait(400)
    const result = isReschedule
      ? rescheduleSession(db, session, form)
      : addMakeupSession(db, selectedClass, form)
    setDb(result.db)
    setSaving(false)
    showToast(isReschedule ? 'Đã dời buổi học' : 'Đã thêm buổi học')
    if (onDone) onDone(result.session)
    onClose()
  }

  return (
    <Modal
      open
      title={isReschedule ? 'Dời buổi học' : 'Thêm buổi học'}
      onClose={onClose}
      footer={
        <>
          <Button type="submit" form="session-time-form" loading={saving}>
            {isReschedule ? 'Dời buổi' : 'Lưu'}
          </Button>
        </>
      }
    >
      <form id="session-time-form" onSubmit={handleSubmit} noValidate className="space-y-4">
        {isReschedule && (
          <p className="text-sm text-slate-600">
            {session.status === 'cancelled' ? 'Buổi đã hủy' : 'Buổi hiện tại'}: <strong>{formatSessionTime(session)}</strong> – lớp {classItem.name}
            {/* Dời buổi đã hủy = học lại buổi đó vào ngày giờ mới */}
            {session.status === 'cancelled' && '. Dời sang ngày giờ mới thì buổi được học lại (không còn là buổi hủy).'}
          </p>
        )}

        {!isReschedule && !classItem && (
          <FormField label="Lớp" htmlFor="makeup-class" required>
            <Select id="makeup-class" value={classId} onChange={(e) => setClassId(e.target.value)}>
              {classOptions.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
          </FormField>
        )}

        <FormField label={isReschedule ? 'Ngày học mới' : 'Ngày học'} htmlFor="session-date" required error={errors.date}>
          <TextInput id="session-date" name="date" type="date" value={form.date} onChange={handleChange} error={errors.date} />
        </FormField>

        <div className="grid grid-cols-2 gap-3">
          <FormField label="Giờ bắt đầu" htmlFor="session-start" required>
            <TextInput id="session-start" name="start" type="time" value={form.start} onChange={handleChange} error={errors.time} />
          </FormField>
          <FormField label="Giờ kết thúc" htmlFor="session-end" required>
            <TextInput id="session-end" name="end" type="time" value={form.end} onChange={handleChange} error={errors.time} />
          </FormField>
        </div>
        {errors.time && <p className="-mt-2 text-sm text-red-600">{errors.time}</p>}

        {/* Thêm / Dời / Hủy buổi đều có ô "Lý do", không bắt buộc (26/10/2026 – thống nhất, trước là "Ghi chú" / "Lý do dời") */}
        <FormField label="Lý do" htmlFor="session-note" hint="Không bắt buộc.">
          <TextArea
            id="session-note"
            name="note"
            rows={2}
            maxLength={200}
            value={form.note}
            onChange={handleChange}
            placeholder={isReschedule ? 'vd: Trùng lịch họp phụ huynh' : 'vd: Học thêm trước kỳ thi'}
          />
        </FormField>


        {conflict && <Alert type="error">{conflict}</Alert>}
      </form>
    </Modal>
  )
}
