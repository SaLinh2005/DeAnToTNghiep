// Học tập – Chi tiết lớp tôi học (/hoc-tap/lop/:id): thông tin lớp + quá trình học theo tháng.
// Chỉ xem được lớp mình đang học; lớp khác -> "không tìm thấy".
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, SearchX } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { getMyMemberships } from '../../utils/relations'
import Card from '../../components/common/Card'
import EmptyState from '../../components/common/EmptyState'
import { LinkButton } from '../../components/common/Button'
import ClassInfoCard from './ClassInfoCard'
import ClassHistory from './ClassHistory'
import PeriodCommentsView from '../comments/PeriodCommentsView'

export default function MyClassDetailPage() {
  const { id } = useParams()
  const { db } = useData()
  const { currentUser } = useAuth()
  const membership = getMyMemberships(db, currentUser.id).find((m) => m.classItem.id === id)

  if (!membership) {
    return (
      <EmptyState
        icon={SearchX}
        title="Không tìm thấy lớp học"
        description="Lớp không tồn tại hoặc bạn không học lớp này."
        action={<LinkButton to="/hoc-tap/lop" variant="secondary">Về Lớp tôi học</LinkButton>}
      />
    )
  }

  const { classItem, profile } = membership
  return (
    <>
      <Link to="/hoc-tap/lop" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-ink">
        <ArrowLeft size={16} /> Lớp tôi học
      </Link>
      <ClassInfoCard classItem={classItem} />
      <Card title="Các buổi học" className="mt-4">
        <ClassHistory classItem={classItem} profile={profile} sessionLink={(s) => `/hoc-tap/buoi/${s.id}`} />
      </Card>
      {/* Nhận xét giai đoạn của gia sư (GĐ5g) – chỉ của chính mình */}
      <PeriodCommentsView classItem={classItem} profile={profile} className="mt-4" />
    </>
  )
}
