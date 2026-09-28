// Bài tập của 1 lớp (hoặc của 1 buổi học) – dùng chung danh sách với trang Bài tập.
// - Tab "Bài tập" trong Chi tiết lớp: truyền classItem
// - Mục "Bài tập gắn buổi" trong Chi tiết buổi học: truyền thêm session
// Lớp đã kết thúc: không có nút "Tạo bài tập", bài cũ vẫn xem được.
import { Plus } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { LinkButton } from '../../components/common/Button'
import AssignmentList from './AssignmentList'

export default function ClassAssignmentsTab({ classItem, session = null }) {
  const { db } = useData()
  const assignments = db.assignments.filter(
    (a) => a.classId === classItem.id && (!session || a.sessionId === session.id)
  )
  const createLink = `/day-hoc/bai-tap/moi?lop=${classItem.id}${session ? `&buoi=${encodeURIComponent(session.id)}` : ''}`

  return (
    <>
      {classItem.status === 'active' && (
        <div className="mb-4 flex justify-end">
          <LinkButton to={createLink} variant="secondary">
            <Plus size={16} /> Tạo bài tập
          </LinkButton>
        </div>
      )}
      <AssignmentList assignments={assignments} />
    </>
  )
}
