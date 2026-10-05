// Dạy học – Học phí (/day-hoc/hoc-phi): tổng hợp học phí các lớp gia sư dạy (UC11 Quản lý học phí)
// KHÔNG có thanh toán online: gia sư tự ghi nhận khoản đã thu.
// Đường dẫn có thể mở sẵn tháng / lớp: ?thang=YYYY-MM&lop=<id lớp> (vd từ Trang chủ – Việc cần làm)
import { useSearchParams } from 'react-router-dom'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import PageHeader from '../../components/common/PageHeader'
import FeeSummary from './FeeSummary'
import { PaymentQrCard } from './PaymentQr'

export default function TutorFeesPage() {
  const { db } = useData()
  const { currentUser } = useAuth()
  const [searchParams] = useSearchParams()
  const classes = db.classes.filter((c) => c.tutorId === currentUser.id)
  // Tháng / lớp mở sẵn từ đường dẫn (chỉ nhận giá trị hợp lệ)
  const month = /^\d{4}-\d{2}$/.test(searchParams.get('thang') || '') ? searchParams.get('thang') : undefined
  const classId = classes.some((c) => c.id === searchParams.get('lop')) ? searchParams.get('lop') : ''

  return (
    <>
      <PageHeader
        title="Học phí"
        description="Tính học phí theo tháng, chốt học phí, ghi nhận khoản đã thu và nhắc học sinh còn nợ."
      />
      {/* Mã QR nhận học phí (1 mã / gia sư) */}
      <PaymentQrCard />
      <FeeSummary key={`${month}-${classId}`} classes={classes} showClassFilter initialMonth={month} initialClassId={classId} />
    </>
  )
}
