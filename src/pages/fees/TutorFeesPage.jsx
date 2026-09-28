// Dạy học – Học phí (/day-hoc/hoc-phi): tổng hợp học phí các lớp gia sư dạy (UC11 Quản lý học phí)
// KHÔNG có thanh toán online: gia sư tự ghi nhận khoản đã thu.
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import PageHeader from '../../components/common/PageHeader'
import FeeSummary from './FeeSummary'

export default function TutorFeesPage() {
  const { db } = useData()
  const { currentUser } = useAuth()
  const classes = db.classes.filter((c) => c.tutorId === currentUser.id)

  return (
    <>
      <PageHeader
        title="Học phí"
        description="Tính học phí theo tháng, chốt học phí, ghi nhận khoản đã thu và nhắc học sinh còn nợ."
      />
      <FeeSummary classes={classes} showClassFilter />
    </>
  )
}
