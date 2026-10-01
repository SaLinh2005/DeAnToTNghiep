// Danh sách bài tập của gia sư (UC9 – 9.3 Xem danh sách bài tập).
// Dùng chung cho: trang Bài tập (/day-hoc/bai-tap), tab Bài tập của lớp, mục Bài tập của buổi học.
// Props:
//   assignments    : các bài cần hiện (đã lọc theo gia sư / lớp / buổi ở bên ngoài)
//   showClassFilter: có hiện ô lọc theo lớp không (trang Bài tập)
// Lọc: Còn hạn (mặc định) / Hết hạn / Nháp; theo lớp; theo loại bài.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ClipboardList } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { ASSIGNMENT_TYPES, isExpired, formatDue, countSubmissions } from '../../utils/assignments'
import Tabs from '../../components/common/Tabs'
import Select from '../../components/common/Select'
import Badge from '../../components/common/Badge'
import EmptyState from '../../components/common/EmptyState'

// Badge "AI đề xuất" – bài có dùng "Tạo bằng AI" (chỉ hiện ở trang của gia sư)
export function AiBadge() {
  return (
    <span className="inline-flex items-center rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-medium text-violet-700 ring-1 ring-violet-200 ring-inset">
      ✨ AI đề xuất
    </span>
  )
}

// Nhóm của 1 bài: 'draft' (Nháp) | 'open' (Còn hạn) | 'expired' (Hết hạn)
function groupOf(assignment) {
  if (assignment.status === 'draft') return 'draft'
  return isExpired(assignment) ? 'expired' : 'open'
}

const EMPTY_TEXT = {
  open: 'Không có bài tập còn hạn.',
  expired: 'Không có bài tập hết hạn.',
  draft: 'Không có bài tập nháp.',
}

export default function AssignmentList({ assignments, showClassFilter = false }) {
  const { db } = useData()
  // Mặc định tab Còn hạn; không có bài còn hạn thì mở tab đầu tiên có bài (vd buổi học cũ chỉ có bài hết hạn)
  const [tab, setTab] = useState(
    () => ['open', 'expired', 'draft'].find((group) => assignments.some((a) => groupOf(a) === group)) || 'open'
  )
  const [classId, setClassId] = useState('')
  const [type, setType] = useState('')

  // Lớp có trong danh sách bài (để lọc)
  const classIds = [...new Set(assignments.map((a) => a.classId))]
  const classes = db.classes.filter((c) => classIds.includes(c.id))

  const filtered = assignments.filter(
    (a) => (!classId || a.classId === classId) && (!type || a.type === type)
  )
  const count = (group) => filtered.filter((a) => groupOf(a) === group).length

  // Còn hạn: hạn gần nhất lên trước; Hết hạn: hạn mới nhất lên trước; Nháp: mới tạo lên trước
  const shown = filtered
    .filter((a) => groupOf(a) === tab)
    .sort((a, b) =>
      tab === 'open'
        ? (a.dueAt || '9999').localeCompare(b.dueAt || '9999') // flashcard không có hạn -> xếp cuối
        : tab === 'expired' ? b.dueAt.localeCompare(a.dueAt) : b.createdAt.localeCompare(a.createdAt)
    )

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { value: 'open', label: 'Còn hạn', count: count('open') },
            { value: 'expired', label: 'Hết hạn', count: count('expired') },
            { value: 'draft', label: 'Nháp', count: count('draft') },
          ]}
        />
        <div className="grid gap-2 sm:grid-cols-2 lg:w-[28rem]">
          {showClassFilter && (
            <Select value={classId} onChange={(e) => setClassId(e.target.value)} aria-label="Lọc theo lớp">
              <option value="">Tất cả lớp</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
          )}
          <Select value={type} onChange={(e) => setType(e.target.value)} aria-label="Lọc theo loại bài">
            <option value="">Tất cả loại bài</option>
            {Object.entries(ASSIGNMENT_TYPES).map(([value, t]) => (
              <option key={value} value={value}>{t.label}</option>
            ))}
          </Select>
        </div>
      </div>

      {shown.length === 0 ? (
        <EmptyState icon={ClipboardList} title={EMPTY_TEXT[tab]} />
      ) : (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
          {shown.map((a) => {
            const classItem = db.classes.find((c) => c.id === a.classId)
            const stats = countSubmissions(db, a)
            return (
              <li key={a.id}>
                <Link
                  to={`/day-hoc/bai-tap/${a.id}`}
                  className="flex flex-col gap-2 px-4 py-3 hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="font-medium break-words">{a.title}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                      <Badge color={ASSIGNMENT_TYPES[a.type].color}>{ASSIGNMENT_TYPES[a.type].label}</Badge>
                      {a.status === 'draft' && <Badge color="gray">Nháp</Badge>}
                      {a.aiGenerated && <AiBadge />}
                      <span>{classItem?.name}</span>
                      <span>· Hạn nộp: {formatDue(a)}</span>
                    </div>
                  </div>
                  <div className="shrink-0 text-sm sm:text-right">
                    {a.status === 'draft' ? (
                      <span className="text-slate-400">Chưa giao</span>
                    ) : (
                      <>
                        <p>Đã nộp {stats.submitted}/{stats.assigned}</p>
                        {stats.pending > 0 && <p className="text-xs font-medium text-amber-700">Chờ chấm {stats.pending}</p>}
                      </>
                    )}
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
