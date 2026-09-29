// Điểm danh 1 buổi học (UC8 – 8.1 Điểm danh, 8.2 Cập nhật điểm danh)
// 3 trạng thái: Có mặt / Vắng có phép / Vắng không phép. Phải điểm danh đủ mọi học sinh mới lưu.
// editable = false -> chỉ xem.
import { useState } from 'react'
import { CheckCheck, Users } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { wait } from '../../utils/auth'
import { ATTENDANCE_OPTIONS, attendanceOption, getAttendanceMap, getSessionStudents, saveAttendance } from '../../utils/sessions'
import Button from '../../components/common/Button'
import Badge from '../../components/common/Badge'
import Alert from '../../components/common/Alert'

// Màu nút khi được chọn
const SELECTED_STYLE = {
  present: 'border-brand-500 bg-brand-50 text-brand-700',
  excused: 'border-amber-400 bg-chalk-100 text-amber-800',
  unexcused: 'border-red-400 bg-red-50 text-red-700',
}

export default function SessionAttendance({ session, editable }) {
  const { db, setDb } = useData()
  const { showToast } = useToast()
  const students = getSessionStudents(db, session)
  const savedMap = getAttendanceMap(db, session.id)
  const hasSaved = Object.keys(savedMap).length > 0

  const [statusMap, setStatusMap] = useState(savedMap)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  if (students.length === 0) {
    return (
      <p className="flex items-center gap-2 text-sm text-slate-500">
        <Users size={16} /> Lớp chưa có học sinh để điểm danh.
      </p>
    )
  }

  function choose(studentId, status) {
    setStatusMap({ ...statusMap, [studentId]: status })
    setError('')
  }

  function markAllPresent() {
    const all = {}
    students.forEach((p) => (all[p.id] = 'present'))
    setStatusMap(all)
    setError('')
  }

  async function handleSave() {
    if (students.some((p) => !statusMap[p.id])) {
      setError('Vui lòng điểm danh đủ tất cả học sinh.')
      return
    }
    setSaving(true)
    await wait(400)
    // Chỉ lưu điểm danh của học sinh đang hiện trong danh sách
    const map = {}
    students.forEach((p) => (map[p.id] = statusMap[p.id]))
    setDb(saveAttendance(db, session, map).db)
    setSaving(false)
    showToast(hasSaved ? 'Đã cập nhật điểm danh' : 'Đã lưu điểm danh')
  }

  // Đếm số lượng từng trạng thái (theo điểm danh đã lưu)
  const counts = ATTENDANCE_OPTIONS.map((o) => ({
    ...o,
    count: Object.values(savedMap).filter((s) => s === o.value).length,
  }))

  return (
    <div className="space-y-3">
      {hasSaved ? (
        <div className="flex flex-wrap gap-2">
          {counts.map((c) => (
            <Badge key={c.value} color={c.color}>{c.label}: {c.count}</Badge>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-500">Chưa điểm danh.</p>
      )}

      <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
        {students.map((profile) => {
          const current = statusMap[profile.id]
          return (
            <li key={profile.id} className="flex flex-col gap-2 px-4 py-3 md:flex-row md:items-center md:justify-between">
              <span className="text-sm font-medium">{profile.fullName}</span>
              {editable ? (
                <div className="grid grid-cols-3 gap-1" role="radiogroup" aria-label={`Điểm danh ${profile.fullName}`}>
                  {ATTENDANCE_OPTIONS.map((o) => (
                    <button
                      key={o.value}
                      type="button"
                      role="radio"
                      aria-checked={current === o.value}
                      onClick={() => choose(profile.id, o.value)}
                      className={`rounded-lg border px-2 py-1.5 text-xs leading-tight font-medium sm:whitespace-nowrap ${
                        current === o.value ? SELECTED_STYLE[o.value] : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              ) : current ? (
                <Badge color={attendanceOption(current).color}>{attendanceOption(current).label}</Badge>
              ) : (
                <span className="text-xs text-slate-400">Chưa điểm danh</span>
              )}
            </li>
          )
        })}
      </ul>

      {error && <Alert type="error">{error}</Alert>}
      {editable && (
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="secondary" onClick={markAllPresent}>
            <CheckCheck size={16} /> Tất cả có mặt
          </Button>
          <Button onClick={handleSave} loading={saving}>
            {hasSaved ? 'Cập nhật điểm danh' : 'Lưu điểm danh'}
          </Button>
        </div>
      )}
    </div>
  )
}
