// Con của tôi – Bài tập của con (/con/bai-tap?con=...): phụ huynh CHỈ XEM (UC10)
// Bộ chọn con dùng chung với Lịch học của con, Quá trình học tập (các hồ sơ cùng 1 tài khoản gộp thành 1 con).
import { useData } from '../../context/DataContext'
import { getStudentAssignments } from '../../utils/assignments'
import PageHeader from '../../components/common/PageHeader'
import ChildPicker, { useSelectedChild } from '../learning/ChildPicker'
import StudentAssignmentList from './StudentAssignmentList'

export default function ChildAssignmentsPage() {
  const { db } = useData()
  const { childList, child, memberships, selectChild } = useSelectedChild()
  const items = getStudentAssignments(db, memberships)

  return (
    <>
      <PageHeader title="Bài tập của con" description="Theo dõi bài tập, điểm và nhận xét của gia sư." />
      <ChildPicker childList={childList} child={child} onSelect={selectChild} />
      {/* key: đổi con thì về lại tab đầu tiên */}
      <StudentAssignmentList key={child?.key} items={items} showComment />
    </>
  )
}
