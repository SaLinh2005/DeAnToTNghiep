// Dạy học – Học phí (/day-hoc/hoc-phi): tổng hợp học phí các lớp gia sư dạy (UC11 Quản lý học phí)
// KHÔNG có thanh toán online: gia sư tự ghi nhận khoản đã thu.
// 15/10/2026: tách 2 tab cho dễ xem:
//   - "Học phí" (mặc định): học phí theo kỳ, chốt / sửa học phí, ghi nhận thanh toán (FeeSummary)
//   - "Công nợ" (?tab=cong-no): công nợ dồn nhiều tháng của từng học sinh (DebtSummary)
// 29/10/2026: BỎ tab "Theo khóa" – lớp theo khóa nằm chung tab "Học phí" như mọi lớp (1 luồng chung: kỳ -> chốt -> thu).
// 31/10/2026: đầu trang là khung Tổng quan (TongQuanHocPhi.jsx); bảng bên dưới ẩn 3 thẻ số riêng để không lặp.
// Đường dẫn có thể mở sẵn lớp: ?lop=<id lớp> (vd từ Trang chủ – Việc cần làm). 29/10/2026: bảng theo kỳ, không chọn tháng.
import { useSearchParams } from 'react-router-dom'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { tutorDebtsByStudent } from '../../utils/fee'
import Tabs from '../../components/common/Tabs'
import FeeSummary from './BangHocPhiThang'
import DebtSummary from './CongNo'
import FeeOverview from './TongQuanHocPhi'

export default function TutorFeesPage() {
  const { db } = useData()
  const { currentUser } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const classes = db.classes.filter((c) => c.tutorId === currentUser.id)
  // Tháng / lớp mở sẵn từ đường dẫn (chỉ nhận giá trị hợp lệ)
  const classId = classes.some((c) => c.id === searchParams.get('lop')) ? searchParams.get('lop') : ''
  const tab = searchParams.get('tab') === 'cong-no' ? 'debt' : 'fee'
  const debtCount = tutorDebtsByStudent(db, currentUser.id).length // số học sinh còn nợ (hiện cạnh tên tab)

  // Đổi tab: ghi vào đường dẫn để tải lại trang vẫn giữ tab
  function changeTab(value) {
    setSearchParams(value === 'debt' ? { tab: 'cong-no' } : {}, { replace: true })
  }

  return (
    <>
      {/* 31/10/2026: khung tổng quan thay tiêu đề trang – phải thu / đã nhận / còn nợ / thu trong tháng (xem được tháng trước) */}
      <FeeOverview />
      <Tabs
        className="mb-4"
        value={tab}
        onChange={changeTab}
        tabs={[
          { value: 'fee', label: 'Học phí' },
          { value: 'debt', label: 'Công nợ', count: debtCount },
        ]}
      />
      {tab === 'fee' ? (
        <FeeSummary key={classId} classes={classes} showClassFilter initialClassId={classId} showStats={false} />
      ) : (
        // Công nợ dồn nhiều tháng của từng học sinh (kể cả đã gỡ khỏi lớp, lớp đã kết thúc)
        <DebtSummary />
      )}
    </>
  )
}
