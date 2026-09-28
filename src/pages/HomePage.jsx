// Trang chủ của người dùng thường (GĐ4 – Dashboard).
// Các khối tự hiện theo quan hệ suy ra từ dữ liệu, theo thứ tự Dạy học -> Học tập -> Con của tôi.
// Chưa có quan hệ nào -> hướng dẫn Tạo lớp hoặc mở link gia sư gửi.
import { useEffect, useState } from 'react'
import { Plus, School } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import { todayISO } from '../utils/format'
import { getRelations } from '../utils/relations'
import PageHeader from '../components/common/PageHeader'
import { LinkButton } from '../components/common/Button'
import EmptyState from '../components/common/EmptyState'
import Loading from '../components/common/Loading'
import { formatLongDate } from './home/HomeParts'
import TutorBlock from './home/TutorBlock'
import LearningBlock from './home/LearningBlock'
import ChildrenBlock from './home/ChildrenBlock'

export default function HomePage() {
  const { currentUser } = useAuth()
  const { db } = useData()
  const relations = getRelations(db, currentUser.id)
  const hasAnyRelation = relations.tutor || relations.student || relations.parent

  // Loading ngắn khi vào trang
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 300)
    return () => clearTimeout(timer)
  }, [])

  return (
    <>
      <PageHeader
        title={`Xin chào, ${currentUser.fullName}`}
        description={formatLongDate(todayISO())}
        actions={
          <LinkButton to="/tao-lop">
            <Plus size={16} /> Tạo lớp
          </LinkButton>
        }
      />

      {loading ? (
        <Loading />
      ) : !hasAnyRelation ? (
        <EmptyState
          icon={School}
          title="Bạn chưa tham gia lớp học nào"
          description="Bấm Tạo lớp nếu bạn muốn dạy, hoặc mở link mà gia sư gửi cho bạn."
          action={
            <LinkButton to="/tao-lop">
              <Plus size={16} /> Tạo lớp
            </LinkButton>
          }
        />
      ) : (
        <div className="space-y-8">
          {relations.tutor && <TutorBlock />}
          {relations.student && <LearningBlock />}
          {relations.parent && <ChildrenBlock />}
        </div>
      )}
    </>
  )
}
