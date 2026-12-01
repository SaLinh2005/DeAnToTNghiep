// Danh sách bài tập trong KHO của gia sư (tab "Bài tập" của trang /day-hoc/bai-tap – 24/10/2026)
// Bài trong kho chưa gắn lớp nào; mỗi dòng ghi số lần đã giao ở buổi học. Tìm theo tiêu đề, lọc theo loại bài.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ClipboardList } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { normalizeText } from '../../utils/format'
import { ASSIGNMENT_TYPES, getAssignedCopies } from '../../utils/assignments'
import Select from '../../components/common/Select'
import TextInput from '../../components/common/TextInput'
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

export default function AssignmentList({ assignments }) {
  const { db } = useData()
  const [keyword, setKeyword] = useState('')
  const [type, setType] = useState('')

  const key = normalizeText(keyword.trim())
  const shown = assignments.filter((a) => (!key || normalizeText(a.title).includes(key)) && (!type || a.type === type))

  if (assignments.length === 0) {
    return (
      <EmptyState
        icon={ClipboardList}
        title="Chưa có bài tập"
        description="Bấm “Tạo bài tập” để soạn bài. Sau đó giao bài ở Nội dung buổi học."
      />
    )
  }

  return (
    <div>
      <div className="mb-4 grid gap-2 sm:grid-cols-2 lg:w-[32rem]">
        <TextInput value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Tìm theo tiêu đề" aria-label="Tìm bài tập" />
        <Select value={type} onChange={(e) => setType(e.target.value)} aria-label="Lọc theo loại bài">
          <option value="">Tất cả loại bài</option>
          {Object.entries(ASSIGNMENT_TYPES).map(([value, t]) => (
            <option key={value} value={value}>{t.label}</option>
          ))}
        </Select>
      </div>

      {shown.length === 0 ? (
        <EmptyState icon={ClipboardList} title="Không tìm thấy bài tập phù hợp." />
      ) : (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
          {shown.map((a) => {
            const copies = getAssignedCopies(db, a.id).length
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
                      {a.aiGenerated && <AiBadge />}
                    </div>
                  </div>
                  <span className="shrink-0 text-sm text-slate-500">
                    {copies > 0 ? `Đã giao ${copies} lần` : 'Chưa giao'}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
