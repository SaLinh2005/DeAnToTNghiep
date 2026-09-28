// Học tập – Bài tập của tôi (/hoc-tap/bai-tap): chỉ bài ĐÃ GIAO cho chính mình, ở các lớp đang học (UC10)
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { getMyMemberships } from '../../utils/relations'
import { getStudentAssignments } from '../../utils/assignments'
import PageHeader from '../../components/common/PageHeader'
import StudentAssignmentList from './StudentAssignmentList'

export default function MyAssignmentsPage() {
  const { db } = useData()
  const { currentUser } = useAuth()
  const items = getStudentAssignments(db, getMyMemberships(db, currentUser.id))

  return (
    <>
      <PageHeader title="Bài tập của tôi" description="Làm bài, nộp bài và xem kết quả chấm của gia sư." />
      <StudentAssignmentList items={items} linkTo={(a) => `/hoc-tap/bai-tap/${a.id}`} />
    </>
  )
}
