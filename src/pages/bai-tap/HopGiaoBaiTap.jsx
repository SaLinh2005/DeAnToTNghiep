import { useState } from 'react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { wait } from '../../utils/auth'
import { nowLocal, addDays } from '../../utils/dates'
import { todayISO } from '../../utils/format'
import { formatSessionTime, materialize, listClassSessions } from '../../utils/sessions'
import {
  activeStudentIds, defaultDueAt, createAssignedCopy, sessionLabel, validateMaxAttempts, validateTimeLimit, MAX_ATTEMPTS_MAX, TIME_LIMIT_MAX, isEmptyContent,
} from '../../utils/assignments'
import Modal from '../../components/common/Modal'
import Button from '../../components/common/Button'
import FormField from '../../components/common/FormField'
import TextInput from '../../components/common/TextInput'
import Select from '../../components/common/Select'
import { useAuth } from '../../context/AuthContext'

function sessionChoices(db, classItem) {
  const today = todayISO()
  return listClassSessions(db, classItem, addDays(today, -30), addDays(today, 30)).filter((s) => s.status !== 'cancelled')
}

function defaultSessionId(list) {
  const today = todayISO()
  const next = list.find((s) => s.date >= today)
  return (next || list[list.length - 1])?.id || ''
}

export default function AssignModal({ assignment, classItem: fixedClass, session: fixedSession, onClose }) {
  const { db, setDb } = useData()
  const { currentUser } = useAuth()
  const chooseSession = !fixedClass || !fixedSession
  const tutorClasses = db.classes.filter((c) => c.tutorId === currentUser.id && c.status === 'active')
  const [classId, setClassId] = useState(fixedClass?.id || (tutorClasses.length === 1 ? tutorClasses[0].id : ''))
  const classItem = fixedClass || db.classes.find((c) => c.id === classId) || null
  const choices = chooseSession && classItem ? sessionChoices(db, classItem) : []
  const [sessionId, setSessionId] = useState(() => (chooseSession && classItem ? defaultSessionId(choices) : ''))
  const session = fixedSession || choices.find((s) => s.id === sessionId) || null
  const { showToast } = useToast()
  const source = assignment
  const isQuiz = source.type === 'quiz'
  const empty = isEmptyContent(source)

  const [dueAt, setDueAt] = useState(defaultDueAt())
  const [maxAttempts, setMaxAttempts] = useState(String(source.maxAttempts || 1))
  const [timeLimit, setTimeLimit] = useState(source.timeLimit ? String(source.timeLimit) : '')
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const inClass = classItem ? activeStudentIds(db, classItem.id) : []

  function changeClass(id) {
    setClassId(id)
    const next = db.classes.find((c) => c.id === id)
    setSessionId(next ? defaultSessionId(sessionChoices(db, next)) : '')
    setErrors({ ...errors, classId: '', sessionId: '' })
  }
  const classStudents = db.studentProfiles.filter((p) => inClass.includes(p.id))

  async function handleSubmit(e) {
    e.preventDefault()
    if (empty) return
    let dueError = ''
    if (!dueAt) dueError = 'Vui lòng chọn hạn nộp.'
    else if (dueAt <= nowLocal()) dueError = 'Hạn nộp phải sau thời điểm hiện tại.'
    const newErrors = {
      classId: chooseSession && !classItem ? 'Vui lòng chọn lớp.' : '',
      sessionId: chooseSession && classItem && !session ? 'Vui lòng chọn buổi học.' : '',
      dueAt: dueError,
      maxAttempts: isQuiz ? validateMaxAttempts(maxAttempts) : '',
      timeLimit: validateTimeLimit(timeLimit),
    }
    setErrors(newErrors)
    if (Object.values(newErrors).some(Boolean)) return

    setSaving(true)
    await wait(400)
    const result = materialize(db, session)
    const saved = createAssignedCopy(source, {
      classId: classItem.id,
      sessionId: result.session.id,
      dueAt,
      maxAttempts: isQuiz ? Number(maxAttempts.trim()) : 1,
      timeLimit: timeLimit.trim() ? Number(timeLimit.trim()) : null,
      assignTo: 'class',
      studentIds: inClass,
    })
    setDb({ ...result.db, assignments: [...result.db.assignments, saved] })
    setSaving(false)
    showToast('Đã giao bài tập')
    onClose()
  }

  return (
    <Modal
      open
      title="Giao bài tập"
      onClose={onClose}
      footer={
        <Button type="submit" form="assign-form" loading={saving} disabled={empty}>
          Xác nhận giao
        </Button>
      }
    >
      <form id="assign-form" onSubmit={handleSubmit} noValidate className="space-y-4">
        <p className="text-sm text-slate-600">
          <strong>{source.title}</strong>
          {!chooseSession && <> · {classItem.name} ({formatSessionTime(session)})</>}
        </p>

        {chooseSession && (
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Lớp" htmlFor="assign-class" required error={errors.classId}>
              <Select id="assign-class" value={classId} onChange={(e) => changeClass(e.target.value)} error={errors.classId}>
                <option value="">-- Chọn lớp --</option>
                {tutorClasses.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </Select>
            </FormField>
            <FormField label="Buổi học" htmlFor="assign-session" required error={errors.sessionId}>
              <Select
                id="assign-session"
                value={sessionId}
                disabled={!classItem}
                onChange={(e) => {
                  setSessionId(e.target.value)
                  setErrors({ ...errors, sessionId: '' })
                }}
                error={errors.sessionId}
              >
                <option value="">-- Chọn buổi --</option>
                {choices.map((s) => (
                  <option key={s.id} value={s.id}>{sessionLabel(db, classItem, s)}</option>
                ))}
              </Select>
            </FormField>
          </div>
        )}

        {empty && (
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
            Bài tập chưa có câu hỏi nào. Vui lòng thêm câu hỏi trước khi giao.
          </p>
        )}

        <FormField label="Hạn nộp" htmlFor="assign-due" required error={errors.dueAt}>
          <TextInput
            id="assign-due"
            type="datetime-local"
            value={dueAt}
            min={nowLocal()}
            onChange={(e) => {
              setDueAt(e.target.value)
              setErrors({ ...errors, dueAt: '' })
            }}
            error={errors.dueAt}
            className="sm:max-w-xs"
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          {isQuiz && (
            <FormField
              label="Số lần làm bài"
              htmlFor="assign-attempts"
              required
              error={errors.maxAttempts}
              hint={`Từ 1–${MAX_ATTEMPTS_MAX} lần. Tính điểm cao nhất.`}
            >
              <TextInput
                id="assign-attempts"
                inputMode="numeric"
                maxLength={2}
                value={maxAttempts}
                onChange={(e) => {
                  setMaxAttempts(e.target.value.replace(/\D/g, ''))
                  setErrors({ ...errors, maxAttempts: '' })
                }}
                error={errors.maxAttempts}
                className="sm:max-w-24"
              />
            </FormField>
          )}
          <FormField
            label="Thời gian làm bài (phút)"
            htmlFor="assign-time"
            error={errors.timeLimit}
            hint={`1–${TIME_LIMIT_MAX} phút (để trống = không giới hạn).`}
          >
            <TextInput
              id="assign-time"
              inputMode="numeric"
              maxLength={String(TIME_LIMIT_MAX).length}
              value={timeLimit}
              onChange={(e) => {
                setTimeLimit(e.target.value.replace(/\D/g, ''))
                setErrors({ ...errors, timeLimit: '' })
              }}
              error={errors.timeLimit}
              placeholder="vd: 15"
              className="sm:max-w-24"
            />
          </FormField>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-sm">
          <span className="font-medium text-slate-700">Người nhận</span>
          <span className="text-slate-500">
            {!classItem
              ? 'Chưa chọn lớp'
              : classStudents.length === 0
              ? 'Lớp chưa có học sinh'
              : `Cả lớp (${classStudents.length} học sinh)`}
          </span>
        </div>
      </form>
    </Modal>
  )
}