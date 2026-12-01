// Trang Bài tập của gia sư (/day-hoc/bai-tap, menu "Bài tập")
// 30/10/2026: 2 tab Bài tập | Đã giao (bỏ tab "Bài làm của học sinh" – xem / chấm bài làm ở Đã giao -> Chi tiết bài tập)
//   - "Bài tập" (mặc định): KHO bài tập của gia sư – bài tạo ra chưa gắn lớp nào; nút "Tạo bài tập".
//     Giao bài: mở bài -> "Giao bài" (chọn lớp + buổi), hoặc ở Nội dung buổi học ("Giao bài").
//   - "Đã giao" (?tab=da-giao): mọi lần giao ở mọi lớp – lớp, buổi, hạn nộp, đã nộp x/y, chờ chấm.
import { useSearchParams } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { getBankAssignments } from '../../utils/assignments'
import PageHeader from '../../components/common/PageHeader'
import Tabs from '../../components/common/Tabs'
import { LinkButton } from '../../components/common/Button'
import AssignmentList from './DanhSachBaiTap'
import AssignedList, { listAssigned } from './DanhSachDaGiao'

// Tab trên đường dẫn ?tab=
const TAB_PARAMS = { assigned: 'da-giao' }

export default function TutorAssignmentsPage() {
  const { db } = useData()
  const { currentUser } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const param = searchParams.get('tab')
  // Link cũ ?tab=bai-lam -> tab Đã giao
  const tab = param === 'da-giao' || param === 'bai-lam' ? 'assigned' : 'bank'
  const bank = getBankAssignments(db, currentUser.id)

  // Đổi tab: ghi vào đường dẫn để tải lại trang vẫn giữ tab
  function changeTab(value) {
    setSearchParams(TAB_PARAMS[value] ? { tab: TAB_PARAMS[value] } : {}, { replace: true })
  }

  return (
    <>
      <PageHeader
        title="Bài tập"
        actions={
          <LinkButton to="/day-hoc/bai-tap/moi">
            <Plus size={16} /> Tạo bài tập
          </LinkButton>
        }
      />
      <Tabs
        className="mb-4"
        value={tab}
        onChange={changeTab}
        tabs={[
          { value: 'bank', label: 'Bài tập', count: bank.length },
          { value: 'assigned', label: 'Đã giao', count: listAssigned(db, currentUser.id).length },
        ]}
      />
      {tab === 'bank' && <AssignmentList assignments={bank} />}
      {tab === 'assigned' && <AssignedList />}
    </>
  )
}
