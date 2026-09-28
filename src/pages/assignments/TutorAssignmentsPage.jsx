// Dạy học – Bài tập (/day-hoc/bai-tap): mọi bài tập của các lớp gia sư dạy (UC9 – 9.3)
import { Plus } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import PageHeader from '../../components/common/PageHeader'
import { LinkButton } from '../../components/common/Button'
import AssignmentList from './AssignmentList'

export default function TutorAssignmentsPage() {
  const { db } = useData()
  const { currentUser } = useAuth()
  const assignments = db.assignments.filter((a) => a.tutorId === currentUser.id)

  return (
    <>
      <PageHeader
        title="Bài tập"
        description="Tạo, giao bài và theo dõi học sinh nộp bài."
        actions={
          <LinkButton to="/day-hoc/bai-tap/moi">
            <Plus size={16} /> Tạo bài tập
          </LinkButton>
        }
      />
      <AssignmentList assignments={assignments} showClassFilter />
    </>
  )
}
