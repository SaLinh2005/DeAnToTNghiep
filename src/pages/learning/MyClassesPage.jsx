// Học tập – Lớp tôi học (/hoc-tap/lop): các lớp mà tài khoản đang học.
// Lớp đã kết thúc vẫn hiện để xem lại quá trình học.
import { BookOpen } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { getMyMemberships } from '../../utils/relations'
import PageHeader from '../../components/common/PageHeader'
import EmptyState from '../../components/common/EmptyState'
import ClassInfoCard from './ClassInfoCard'

export default function MyClassesPage() {
  const { db } = useData()
  const { currentUser } = useAuth()
  // Lớp đang dạy xếp trước lớp đã kết thúc
  const memberships = getMyMemberships(db, currentUser.id).sort((a, b) =>
    a.classItem.status === b.classItem.status ? 0 : a.classItem.status === 'active' ? -1 : 1
  )

  return (
    <>
      <PageHeader title="Lớp tôi học" description="Bấm vào lớp để xem lịch sử buổi học, điểm danh và nhận xét của bạn." />
      {memberships.length === 0 ? (
        <EmptyState icon={BookOpen} title="Bạn chưa học lớp nào" description="Nhờ gia sư thêm bạn vào lớp và gửi link liên kết tài khoản." />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {memberships.map(({ classItem }) => (
            <li key={classItem.id}>
              <ClassInfoCard classItem={classItem} to={`/hoc-tap/lop/${classItem.id}`} />
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
