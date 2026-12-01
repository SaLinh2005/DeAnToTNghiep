// Danh sách bài ĐÃ GIAO (tab "Đã giao" của trang /day-hoc/bai-tap – 30/10/2026)
// Mỗi dòng = 1 lần giao (1 bài đã giao gắn 1 lớp + 1 buổi học), ở mọi lớp của gia sư.
// Hiện: tên bài, loại bài, lớp · buổi học, hạn nộp, số học sinh đã nộp / được giao, số bài chờ chấm.
// Lọc theo lớp và Còn hạn / Hết hạn. Bấm dòng -> Chi tiết bài tập (bảng nộp bài của từng học sinh, chấm bài).
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Send } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { findSession } from '../../utils/sessions'
import { ASSIGNMENT_TYPES, formatDue, isExpired, countSubmissions, sessionLabel } from '../../utils/assignments'
import Select from '../../components/common/Select'
import Badge from '../../components/common/Badge'
import EmptyState from '../../components/common/EmptyState'

// Mọi bài đã giao của 1 gia sư, hạn nộp mới nhất lên trước
export function listAssigned(db, tutorId) {
  return db.assignments
    .filter((a) => a.tutorId === tutorId && a.status === 'assigned')
    .sort((a, b) => (b.dueAt || '').localeCompare(a.dueAt || ''))
}

export default function AssignedList() {
  const { db } = useData()
  const { currentUser } = useAuth()
  const all = listAssigned(db, currentUser.id)
  const [classId, setClassId] = useState('')
  const [due, setDue] = useState('') // '' tất cả | 'open' còn hạn | 'expired' hết hạn

  const classes = db.classes.filter((c) => all.some((a) => a.classId === c.id))
  const shown = all.filter(
    (a) =>
      (!classId || a.classId === classId) &&
      (!due || (due === 'expired' ? isExpired(a) : !isExpired(a)))
  )

  return (
    <div>
      {/* ----- Bộ lọc ----- */}
      <div className="mb-4 grid gap-2 sm:grid-cols-2 lg:w-[28rem]">
        <Select value={classId} onChange={(e) => setClassId(e.target.value)} aria-label="Lọc theo lớp">
          <option value="">Tất cả lớp</option>
          {classes.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </Select>
        <Select value={due} onChange={(e) => setDue(e.target.value)} aria-label="Lọc theo hạn nộp">
          <option value="">Tất cả hạn nộp</option>
          <option value="open">Còn hạn</option>
          <option value="expired">Hết hạn</option>
        </Select>
      </div>

      {shown.length === 0 ? (
        <EmptyState
          icon={Send}
          title="Chưa có bài đã giao"
          description="Mở 1 bài ở tab Bài tập rồi bấm “Giao bài”, hoặc giao ở Nội dung buổi học."
        />
      ) : (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
          {shown.map((a) => {
            const classItem = db.classes.find((c) => c.id === a.classId)
            const session = a.sessionId ? findSession(db, a.sessionId) : null
            const count = countSubmissions(db, a)
            const expired = isExpired(a)
            return (
              <li key={a.id}>
                <Link
                  to={`/day-hoc/bai-tap/${a.id}`}
                  className="flex flex-col gap-2 px-4 py-3 hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 font-medium">
                      {a.title}
                      <Badge color={ASSIGNMENT_TYPES[a.type].color}>{ASSIGNMENT_TYPES[a.type].label}</Badge>
                    </p>
                    <p className="text-sm text-slate-500">
                      {classItem?.name}
                      {session && classItem && <> · {sessionLabel(db, classItem, session)}</>}
                    </p>
                    <p className={`text-xs ${expired ? 'text-slate-400' : 'text-slate-500'}`}>
                      Hạn nộp: {formatDue(a)}{expired && ' (đã hết hạn)'}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2 text-sm">
                    {/* Đã nộp / được giao: đủ thì xanh, chưa đủ mà hết hạn thì đỏ */}
                    <Badge color={count.submitted === count.assigned ? 'green' : expired ? 'red' : 'gray'}>
                      Đã nộp {count.submitted}/{count.assigned}
                    </Badge>
                    {count.pending > 0 && <Badge color="yellow">Chờ chấm {count.pending}</Badge>}
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
