// Học tập – Học phí của tôi (/hoc-tap/hoc-phi): chỉ xem học phí của chính mình (UC17 Theo dõi học phí)
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { getMyMemberships } from '../../utils/relations'
import PageHeader from '../../components/common/PageHeader'
import FeeViewList from './FeeViewList'

export default function MyFeesPage() {
  const { db } = useData()
  const { currentUser } = useAuth()

  return (
    <>
      <PageHeader title="Học phí của tôi" description="Học phí theo tháng của các lớp bạn đang học." />
      <FeeViewList memberships={getMyMemberships(db, currentUser.id)} />
    </>
  )
}
