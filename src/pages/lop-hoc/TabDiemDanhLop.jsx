// Tab "Điểm danh" trong trang chi tiết lớp (UC8 – 10/10/2026): bảng điểm danh cả lớp theo tháng.
// - Mỗi dòng 1 học sinh, mỗi cột 1 buổi học của tháng (buổi đã hủy không hiện).
// - Bấm vào Ô của 1 học sinh ở 1 buổi -> hiện 2 trạng thái (Có mặt / Vắng – 29/10/2026) của riêng em đó.
//   Trạng thái vừa chọn CHƯA lưu (ô có viền vàng); bấm nút "Lưu" mới lưu (26/10/2026: điểm danh lần đầu hay sửa lại đều là "Lưu"),
//   Đã bỏ nút "Hủy thay đổi" (21/10/2026): rời trang thì các ô chưa lưu bị bỏ.
//   Buổi nào đang sửa thì phải điểm danh ĐỦ mọi học sinh của buổi đó mới lưu được (giống Chi tiết buổi học).
// - Dòng "Tất cả có mặt": buổi đã tới ngày mà chưa điểm danh ai có nút chọn cả lớp Có mặt (cũng chờ bấm Lưu).
// - Chỉ điểm danh buổi đã tới ngày học của lớp đang dạy. Cột cuối: chuyên cần trong tháng.
// - 15/10/2026: học sinh đã CHỐT học phí kỳ chứa buổi (tháng; lớp theo buổi: đợt) thì ô bị khóa (nền xám, ổ khóa) – bấm "Sửa học phí" mới sửa được (fee.js isFeeClosed).
import { useState } from 'react'
import { Check, CheckCheck, X, Users, Lock } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { wait } from '../../utils/auth'
import { todayISO, dayLabel } from '../../utils/format'
import { monthRange, addMonths, formatMonth, weekDayOf } from '../../utils/dates'
import {
  listClassSessions, getSessionNumbers, getSessionStudents, getAttendanceMap, setStudentAttendance, findSession,
  ATTENDANCE_OPTIONS,
} from '../../utils/sessions'
import { isFeeClosed } from '../../utils/fee'
import Button from '../../components/common/Button'
import Alert from '../../components/common/Alert'
import PeriodNav from '../lich-buoi-hoc/ChuyenKy'

// '2026-09-08' -> 'T3, 8/9'
function shortDate(iso) {
  const [, month, day] = iso.split('-')
  const weekDay = dayLabel(weekDayOf(iso)).replace('Thứ ', 'T').replace('Chủ nhật', 'CN')
  return `${weekDay}, ${Number(day)}/${Number(month)}`
}

// Ký hiệu và màu của từng trạng thái điểm danh
const STATUS_ICON = {
  present: { icon: Check, className: 'bg-brand-50 text-brand-700', selected: 'border-brand-500 bg-brand-50 text-brand-700' },
  absent: { icon: X, className: 'bg-red-50 text-red-600', selected: 'border-red-400 bg-red-50 text-red-700' },
}
const statusLabel = (status) => ATTENDANCE_OPTIONS.find((o) => o.value === status).label

// changed = true: trạng thái vừa chọn, chưa bấm Lưu (viền vàng)
function StatusCell({ status, upcoming, changed }) {
  if (status) {
    const { icon: Icon, className } = STATUS_ICON[status]
    return (
      <span
        className={`inline-grid h-7 w-7 place-items-center rounded-md ${className} ${changed ? 'ring-2 ring-chalk-500' : ''}`}
        title={`${statusLabel(status)}${changed ? ' (chưa lưu)' : ''}`}
      >
        <Icon size={16} />
      </span>
    )
  }
  // Chưa có điểm danh: buổi sắp tới hiện chấm tròn, buổi đã tới ngày hiện gạch ngang
  return upcoming ? (
    <span className="text-slate-300" title="Sắp tới">●</span>
  ) : (
    <span className="text-slate-400" title="Chưa điểm danh">–</span>
  )
}

// initialDate (14/11/2026, không bắt buộc): 'YYYY-MM-DD' -> mở sẵn tháng chứa ngày đó
export default function ClassAttendanceTab({ classItem, initialDate }) {
  const { db, setDb } = useData()
  const [month, setMonth] = useState(() => monthRange(/^\d{4}-\d{2}-\d{2}$/.test(initialDate || '') ? initialDate : todayISO()).from)
  // Ô đang mở bảng chọn trạng thái: { sessionId, studentId, top, left } (vị trí trên màn hình)
  const [picker, setPicker] = useState(null)
  // Các ô vừa chọn, chưa lưu: { '<mã buổi>|<mã học sinh>': trạng thái }
  const [draft, setDraft] = useState({})
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const today = todayISO()
  const classActive = classItem.status === 'active'
  const { from, to } = monthRange(month)
  const sessions = listClassSessions(db, classItem, from, to).filter((s) => s.status !== 'cancelled')
  const numbers = getSessionNumbers(db, classItem, to)

  // Học sinh của bảng: học sinh đang trong lớp + em đã được điểm danh ở các buổi trong tháng (kể cả đã gỡ)
  const students = []
  sessions.forEach((s) => {
    getSessionStudents(db, s).forEach((p) => {
      if (!students.some((x) => x.id === p.id)) students.push(p)
    })
  })
  if (students.length === 0) {
    db.classMembers
      .filter((m) => m.classId === classItem.id && m.status === 'active')
      .forEach((m) => {
        const profile = db.studentProfiles.find((p) => p.id === m.studentId)
        if (profile) students.push(profile)
      })
  }

  // Điểm danh của từng buổi: { [sessionId]: { studentId: trạng thái } }
  const maps = {}
  sessions.forEach((s) => (maps[s.id] = getAttendanceMap(db, s.id)))

  // Bấm 1 ô: mở bảng chọn trạng thái ngay dưới ô đó
  function openPicker(e, session, profile) {
    const box = e.currentTarget.getBoundingClientRect()
    const width = 330 // bề rộng bảng chọn (px), giữ cho không tràn mép phải màn hình
    const left = Math.max(8, Math.min(box.left + box.width / 2 - width / 2, window.innerWidth - width - 8))
    setPicker({ sessionId: session.id, studentId: profile.id, top: box.bottom + 4, left })
  }

  const draftKey = (sessionId, studentId) => `${sessionId}|${studentId}`
  // Học sinh đã chốt học phí kỳ chứa buổi -> ô bị khóa
  const isLocked = (session, studentId) => isFeeClosed(db, classItem, studentId, session.date)
  const anyLocked = sessions.some((s) => students.some((p) => isLocked(s, p.id)))
  // Trạng thái đang hiện ở 1 ô: ô vừa chọn (chưa lưu) nếu có, không thì trạng thái đã lưu
  const shownStatus = (sessionId, studentId) => draft[draftKey(sessionId, studentId)] || maps[sessionId][studentId]

  // Chọn trạng thái cho 1 ô: mới ghi tạm, bấm Lưu mới lưu. Chọn lại đúng trạng thái đã lưu thì coi như không đổi.
  function chooseStatus(status) {
    const key = draftKey(picker.sessionId, picker.studentId)
    const next = { ...draft }
    if (maps[picker.sessionId]?.[picker.studentId] === status) delete next[key]
    else next[key] = status
    setDraft(next)
    setError('')
    setPicker(null)
  }

  // Chọn nhanh: mọi học sinh của buổi đều Có mặt (buổi chưa điểm danh ai) – cũng chờ bấm Lưu
  function markAllPresent(session) {
    const next = { ...draft }
    getSessionStudents(db, session)
      .filter((p) => !isLocked(session, p.id))
      .forEach((p) => (next[draftKey(session.id, p.id)] = 'present'))
    setDraft(next)
    setError('')
  }

  const changedCount = Object.keys(draft).length

  // Lưu mọi ô đã chọn
  async function handleSave() {
    // Buổi nào đang sửa thì mọi học sinh của buổi đó phải có trạng thái
    const editedIds = [...new Set(Object.keys(draft).map((key) => key.split('|')[0]))]
    // (tìm buổi theo mã để kiểm tra được cả ô đã chọn ở tháng khác)
    const missing = editedIds.some((sessionId) => {
      const session = findSession(db, sessionId)
      if (!session) return false
      const savedMap = getAttendanceMap(db, session.id)
      return getSessionStudents(db, session).some((p) => !isLocked(session, p.id) && !draft[draftKey(sessionId, p.id)] && !savedMap[p.id])
    })
    if (missing) {
      setError('Vui lòng điểm danh đủ tất cả học sinh.')
      return
    }
    setSaving(true)
    await wait(400)
    let next = db
    Object.entries(draft).forEach(([key, status]) => {
      const [sessionId, studentId] = key.split('|')
      const session = findSession(next, sessionId) // buổi "ảo" đã lưu ở vòng trước thì lấy bản đã lưu
      if (session) next = setStudentAttendance(next, session, studentId, status).db
    })
    setDb(next)
    setDraft({})
    setSaving(false)
  }

  const nav = (
    <PeriodNav
      label={formatMonth(month)}
      onPrev={() => setMonth(addMonths(month, -1))}
      onNext={() => setMonth(addMonths(month, 1))}
      onToday={() => setMonth(monthRange(todayISO()).from)}
      todayLabel="Tháng này"
    />
  )

  if (students.length === 0) {
    return (
      <>
        <div className="mb-4">{nav}</div>
        <p className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-6 text-sm text-slate-500">
          <Users size={16} /> Lớp chưa có học sinh để điểm danh.
        </p>
      </>
    )
  }

  const pickerStatus = picker && maps[picker.sessionId] ? shownStatus(picker.sessionId, picker.studentId) : null

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        {nav}
        {/* Chú thích ký hiệu */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
          <span>{sessions.length} buổi trong tháng</span>
          <span className="inline-flex items-center gap-1"><Check size={14} className="text-brand-700" /> Có mặt</span>
          <span className="inline-flex items-center gap-1"><X size={14} className="text-red-600" /> Vắng</span>
          <span className="inline-flex items-center gap-1"><span className="text-slate-300">●</span> Sắp tới</span>
          <span className="inline-flex items-center gap-1"><span className="text-slate-400">–</span> Chưa điểm danh</span>
          <span className="inline-flex items-center gap-1"><span className="inline-block h-3 w-3 rounded-sm bg-slate-100" /> Đã chốt học phí (không sửa)</span>
        </div>
      </div>

      {sessions.length === 0 ? (
        <p className="rounded-xl border border-slate-200 bg-white px-4 py-6 text-center text-sm text-slate-500">
          Tháng này lớp không có buổi học nào.
        </p>
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 text-xs text-slate-500">
                  <th className="sticky left-0 z-10 min-w-[9rem] bg-slate-50 px-4 py-3 text-left font-semibold uppercase">Học sinh</th>
                  {sessions.map((s) => (
                    <th key={s.id} className="min-w-[4.5rem] border-l border-slate-100 px-2 py-2 font-normal">
                      <span className="block text-sm font-semibold text-ink">{numbers[s.id] ? `B${numbers[s.id]}` : '–'}</span>
                      <span className="block whitespace-nowrap">{shortDate(s.date)}</span>
                      {s.type === 'makeup' && <span className="block text-[10px] text-blue-600">Buổi thêm</span>}
                    </th>
                  ))}
                  <th className="border-l border-slate-100 px-4 py-3 text-right font-semibold whitespace-nowrap uppercase">Chuyên cần tháng</th>
                </tr>
              </thead>
              <tbody>
                {students.map((profile) => {
                  // Chuyên cần của học sinh trong tháng: số buổi có mặt / số buổi đã điểm danh
                  const statuses = sessions.map((s) => shownStatus(s.id, profile.id)).filter(Boolean)
                  const present = statuses.filter((status) => status === 'present').length
                  return (
                    <tr key={profile.id} className="border-t border-slate-100">
                      <td className="sticky left-0 z-10 bg-white px-4 py-2 font-medium">{profile.fullName}</td>
                      {sessions.map((s) => {
                        const upcoming = s.date > today
                        const status = shownStatus(s.id, profile.id)
                        const changed = draftKey(s.id, profile.id) in draft
                        const isOpen = picker && picker.sessionId === s.id && picker.studentId === profile.id
                        const locked = isLocked(s, profile.id)
                        return (
                          <td key={s.id} className={`border-l border-slate-100 p-0 text-center ${locked ? 'bg-slate-50' : ''}`}>
                            {/* Bấm ô để chọn trạng thái của riêng học sinh này ở buổi này */}
                            <button
                              type="button"
                              disabled={upcoming || !classActive || locked}
                              title={locked ? 'Đã chốt học phí – bấm “Sửa học phí” ở trang Học phí để sửa điểm danh' : undefined}
                              onClick={(e) => openPicker(e, s, profile)}
                              className={`h-11 w-full enabled:hover:bg-brand-50 disabled:cursor-default ${isOpen ? 'bg-brand-50' : ''}`}
                              aria-label={`Điểm danh ${profile.fullName} – ${shortDate(s.date)}${status ? `: ${statusLabel(status)}` : ''}`}
                            >
                              {locked && !status ? (
                                <Lock size={14} className="mx-auto text-slate-300" />
                              ) : (
                                <StatusCell status={status} upcoming={upcoming} changed={changed} />
                              )}
                            </button>
                          </td>
                        )
                      })}
                      <td className={`border-l border-slate-100 px-4 py-2 text-right font-semibold ${statuses.length === 0 ? 'text-slate-400' : present === statuses.length ? 'text-brand-700' : 'text-amber-700'}`}>
                        {statuses.length === 0 ? '–' : `${present}/${statuses.length}`}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
              <tfoot>
                {/* Điểm danh nhanh cả buổi: chỉ hiện nút ở buổi đã tới ngày mà chưa điểm danh ai */}
                {classActive && (
                  <tr className="border-t border-slate-200 text-xs">
                    <td className="sticky left-0 z-10 bg-white px-4 py-2 font-semibold text-slate-500 uppercase">Tất cả có mặt</td>
                    {sessions.map((s) => {
                      const canMark = s.date <= today && students.every((p) => !shownStatus(s.id, p.id)) && students.some((p) => !isLocked(s, p.id))
                      return (
                        <td key={s.id} className="border-l border-slate-100 py-1 text-center">
                          {canMark && (
                            <button
                              type="button"
                              onClick={() => markAllPresent(s)}
                              className="inline-grid h-7 w-7 place-items-center rounded-md border border-brand-200 text-brand-700 hover:bg-brand-50"
                              title="Chọn cả lớp có mặt"
                              aria-label={`Tất cả có mặt – ${shortDate(s.date)}`}
                            >
                              <CheckCheck size={16} />
                            </button>
                          )}
                        </td>
                      )
                    })}
                    <td className="border-l border-slate-100" />
                  </tr>
                )}
                <tr className="border-t border-slate-100 bg-slate-50 text-xs">
                  <td className="sticky left-0 z-10 bg-slate-50 px-4 py-2 font-semibold text-slate-500 uppercase">Đã điểm danh</td>
                  {sessions.map((s) => {
                    const marked = students.filter((p) => shownStatus(s.id, p.id)).length
                    return (
                      <td key={s.id} className={`border-l border-slate-100 py-2 text-center font-medium ${marked === students.length ? 'text-brand-700' : marked === 0 ? 'text-red-600' : 'text-amber-700'}`}>
                        {marked}/{students.length}
                      </td>
                    )
                  })}
                  <td className="border-l border-slate-100" />
                </tr>
              </tfoot>
            </table>
          </div>
          {error && <Alert type="error" className="mt-3">{error}</Alert>}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-slate-500">
              {!classActive
                ? 'Lớp đã kết thúc nên điểm danh chỉ xem được.'
                : changedCount > 0
                  ? `Có ${changedCount} ô chưa lưu (viền vàng).`
                  : anyLocked
                    ? 'Đã chốt học phí của buổi này nên không sửa điểm danh được. Bấm “Sửa học phí” ở trang Học phí để sửa.'
                    : 'Bấm vào ô của một học sinh để chọn trạng thái, rồi bấm “Lưu”.'}
            </p>
            {classActive && (
              <div className="flex flex-wrap gap-2">
                <Button onClick={handleSave} loading={saving} disabled={changedCount === 0}>
                  Lưu
                </Button>
              </div>
            )}
          </div>
        </>
      )}

      {/* Bảng chọn trạng thái của 1 ô: bấm ra ngoài thì đóng; chọn xong còn phải bấm Lưu */}
      {picker && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setPicker(null)} />
          <div
            role="radiogroup"
            aria-label="Chọn trạng thái điểm danh"
            className="fixed z-50 grid grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg"
            style={{ top: picker.top, left: picker.left, width: 330 }}
          >
            {ATTENDANCE_OPTIONS.map((o) => {
              const { icon: Icon, selected } = STATUS_ICON[o.value]
              const active = pickerStatus === o.value
              return (
                <button
                  key={o.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => chooseStatus(o.value)}
                  className={`flex items-center justify-center gap-1 rounded-lg border px-1.5 py-2 text-xs font-medium whitespace-nowrap ${
                    active ? selected : 'border-transparent text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Icon size={14} /> {o.label}
                </button>
              )
            })}
          </div>
        </>
      )}
    </>
  )
}
