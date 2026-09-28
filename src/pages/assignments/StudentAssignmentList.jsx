// Danh sách bài tập của 1 học sinh, chia 3 tab: Cần làm / Đã nộp / Quá hạn.
// Dùng cho: Bài tập của tôi (học sinh) và Bài tập của con (phụ huynh – chỉ xem, có hiện nhận xét).
// Props:
//   items : kết quả getStudentAssignments -> [{ assignment, classItem, submission, status }]
//   linkTo: hàm (assignment) => đường dẫn mở bài (không truyền -> không bấm vào được)
//   showComment: hiện nhận xét của gia sư ngay trong danh sách
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ClipboardList } from 'lucide-react'
import { ASSIGNMENT_TYPES, STUDENT_STATUS, formatDue, resultText } from '../../utils/assignments'
import Tabs from '../../components/common/Tabs'
import Badge from '../../components/common/Badge'
import EmptyState from '../../components/common/EmptyState'

// Tab của 1 bài: todo -> Cần làm; submitted / graded -> Đã nộp; overdue -> Quá hạn
function tabOf(status) {
  if (status === 'todo') return 'todo'
  if (status === 'overdue') return 'overdue'
  return 'done'
}

const EMPTY_TEXT = {
  todo: 'Không có bài tập cần làm.',
  done: 'Chưa có bài tập đã nộp.',
  overdue: 'Không có bài tập quá hạn.',
}

function RowContent({ item, showComment }) {
  const { assignment, classItem, submission, status } = item
  const result = resultText(assignment, submission)
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <p className="font-medium break-words">{assignment.title}</p>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
          <Badge color={ASSIGNMENT_TYPES[assignment.type].color}>{ASSIGNMENT_TYPES[assignment.type].label}</Badge>
          <span>{classItem.name}</span>
          <span>· Hạn nộp: {formatDue(assignment)}</span>
        </div>
        {showComment && submission?.comment && (
          <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">
            <span className="font-medium">Nhận xét: </span>
            {submission.comment}
          </p>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end">
        <Badge color={STUDENT_STATUS[status].color}>{STUDENT_STATUS[status].label}</Badge>
        {result && <span className="text-sm font-semibold">{result}</span>}
      </div>
    </div>
  )
}

export default function StudentAssignmentList({ items, linkTo, showComment = false }) {
  const [tab, setTab] = useState('todo')
  const shown = items.filter((item) => tabOf(item.status) === tab)
  // Đã nộp / Quá hạn: bài mới nhất lên trước
  if (tab !== 'todo') shown.reverse()
  const count = (value) => items.filter((item) => tabOf(item.status) === value).length

  return (
    <>
      <Tabs
        className="mb-4"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: 'todo', label: 'Cần làm', count: count('todo') },
          { value: 'done', label: 'Đã nộp', count: count('done') },
          { value: 'overdue', label: 'Quá hạn', count: count('overdue') },
        ]}
      />
      {shown.length === 0 ? (
        <EmptyState icon={ClipboardList} title={EMPTY_TEXT[tab]} />
      ) : (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
          {shown.map((item) => (
            <li key={`${item.profile.id}-${item.assignment.id}`}>
              {linkTo ? (
                <Link to={linkTo(item.assignment)} className="block px-4 py-3 hover:bg-slate-50">
                  <RowContent item={item} showComment={showComment} />
                </Link>
              ) : (
                <div className="px-4 py-3">
                  <RowContent item={item} showComment={showComment} />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
