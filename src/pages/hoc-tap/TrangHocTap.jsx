// Trang HỌC TẬP dùng chung cho học sinh và phụ huynh (25/10/2026 – gộp 6 trang cũ thành 1 giao diện thống nhất):
//   mode 'student': /hoc-tap   "Học tập của tôi"  (thay Lớp tôi học, Chi tiết lớp tôi học, Bài tập của tôi, Học phí của tôi)
//   mode 'parent' : /con       "Học tập của con"  (thay Quá trình học tập, Bài tập của con, Học phí của con) – có bộ chọn con
// Bố cục: [Chọn con] -> Chọn lớp -> thẻ thông tin lớp -> 4 tab của LỚP ĐANG CHỌN:
//   Tổng quan (UC14: số liệu, lịch học, kết quả, Nhật ký học tập + tổng kết tháng) | Buổi học (27/10/2026 – danh sách buổi như bên gia sư)
//   | Bài tập (UC10) | Học phí (UC17)
// Trạng thái lưu trên đường dẫn (?con=&lop=&tab=) để tải lại trang / bấm quay lại vẫn đúng chỗ.
// Chỉ xem dữ liệu của chính học sinh / của con đã liên kết.
import { Navigate, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { BookOpen } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { getMyMemberships } from '../../utils/relations'
import { getStudentAssignments } from '../../utils/assignments'
import PageHeader from '../../components/common/PageHeader'
import EmptyState from '../../components/common/EmptyState'
import Card from '../../components/common/Card'
import Tabs from '../../components/common/Tabs'
import Select from '../../components/common/Select'
import ChildPicker, { useSelectedChild } from './ChonCon'
import ClassInfoCard from './TheThongTinLop'
import StudentJournalView from './NhatKyXem'
import StudentSessionsTab from './TabBuoiHoc'
import LearningOverview from './TongQuanHocTap'
import MyAssignmentsTab from '../bai-tap/BaiTapCuaToi'
import ChildAssignmentsTab from '../bai-tap/BaiTapCuaCon'
import FeeViewList from '../hoc-phi/DanhSachHocPhiXem'

const TAB_PARAMS = { overview: 'tong-quan', sessions: 'buoi-hoc', homework: 'bai-tap', fee: 'hoc-phi' }

export default function LearningHubPage({ mode }) {
  const isParent = mode === 'parent'
  const basePath = isParent ? '/con' : '/hoc-tap'
  const { db } = useData()
  const { currentUser } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const parent = useSelectedChild() // chỉ dùng khi là phụ huynh (đọc ?con=)

  // Các lớp đang học: lớp đang dạy xếp trước lớp đã kết thúc
  const memberships = (isParent ? parent.memberships : getMyMemberships(db, currentUser.id)).sort((a, b) =>
    a.classItem.status === b.classItem.status ? 0 : a.classItem.status === 'active' ? -1 : 1
  )
  const membership = memberships.find((m) => m.classItem.id === searchParams.get('lop')) || memberships[0] || null
  const tab = Object.keys(TAB_PARAMS).find((k) => TAB_PARAMS[k] === searchParams.get('tab')) || 'overview'

  // Ghi lựa chọn vào đường dẫn (giữ các lựa chọn khác)
  function update(changes) {
    const next = new URLSearchParams(searchParams)
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)))
    setSearchParams(next, { replace: true })
  }

  // Đường dẫn mở 1 buổi học (học sinh / phụ huynh)
  function sessionLink(s) {
    return isParent ? `/con/buoi/${s.id}?con=${parent.child.key}` : `/hoc-tap/buoi/${s.id}`
  }

  // Đường dẫn tới 1 tab của lớp đang chọn (dùng cho link "Xem chi tiết" học phí ở Tổng quan)
  function tabLink(key) {
    const next = new URLSearchParams(searchParams)
    next.set('tab', TAB_PARAMS[key])
    if (membership) next.set('lop', membership.classItem.id)
    return `${basePath}?${next.toString()}`
  }

  const todoCount = membership ? getStudentAssignments(db, [membership]).filter((x) => x.status === 'todo').length : 0

  return (
    <>
      <PageHeader
        title={isParent ? 'Học tập của con' : 'Học tập của tôi'}
        description="Tổng quan học tập, bài tập và học phí theo từng lớp."
      />

      {/* Phụ huynh: chọn con (đổi con thì về lớp đầu tiên của con đó) */}
      {isParent && (
        <ChildPicker childList={parent.childList} child={parent.child} onSelect={(key) => update({ con: key, lop: null })} />
      )}

      {!membership ? (
        <EmptyState
          icon={BookOpen}
          title={isParent ? 'Con chưa học lớp nào' : 'Bạn chưa học lớp nào'}
          description={isParent ? undefined : 'Nhờ gia sư thêm bạn vào lớp và gửi link liên kết tài khoản.'}
        />
      ) : (
        <>
          {/* Chọn lớp (chỉ hiện khi học từ 2 lớp trở lên) */}
          {memberships.length > 1 && (
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <label htmlFor="hub-class" className="text-sm font-medium">Lớp:</label>
              <Select
                id="hub-class"
                value={membership.classItem.id}
                onChange={(e) => update({ lop: e.target.value })}
                className="w-auto min-w-56"
              >
                {memberships.map((m) => (
                  <option key={m.classItem.id} value={m.classItem.id}>
                    {m.classItem.name}{m.classItem.status === 'ended' ? ' (đã kết thúc)' : ''}
                  </option>
                ))}
              </Select>
            </div>
          )}

          <ClassInfoCard classItem={membership.classItem} />

          <Tabs
            className="mt-4 mb-4"
            value={tab}
            onChange={(value) => update({ tab: value === 'overview' ? null : TAB_PARAMS[value] })}
            tabs={[
              { value: 'overview', label: 'Tổng quan' },
              { value: 'sessions', label: 'Buổi học' },
              { value: 'homework', label: 'Bài tập', count: todoCount > 0 ? todoCount : undefined },
              { value: 'fee', label: 'Học phí' },
            ]}
          />

          {/* key: đổi con / lớp thì các tab con nạp lại từ đầu */}
          <div key={`${parent.child?.key || 'me'}-${membership.classItem.id}`}>
            {tab === 'overview' && (
              <>
                <LearningOverview classItem={membership.classItem} profile={membership.profile} feeLink={tabLink('fee')} />
                {/* 27/10/2026: bảng Nhật ký học tập (chỉ xem) thay cho danh sách buổi + khung Tổng kết tháng – xem nhận xét không cần mở từng buổi */}
                <Card title="Nhận xét" className="mt-4">
                  <StudentJournalView
                    classItem={membership.classItem}
                    profile={membership.profile}
                    sessionLink={sessionLink}
                  />
                </Card>
              </>
            )}
            {tab === 'sessions' && (
              <StudentSessionsTab classItem={membership.classItem} profile={membership.profile} sessionLink={sessionLink} />
            )}
            {tab === 'homework' &&
              (isParent ? <ChildAssignmentsTab memberships={[membership]} /> : <MyAssignmentsTab memberships={[membership]} />)}
            {tab === 'fee' && <FeeViewList memberships={[membership]} />}
          </div>
        </>
      )}
    </>
  )
}

// Đường dẫn cũ (trước 25/10/2026) -> trang mới, giữ ?con= và chọn đúng tab / lớp.
// tab: 'bai-tap' | 'hoc-phi' | undefined; byId: lấy :id trên đường dẫn làm lớp
export function OldLearningRedirect({ to, tab, byId = false }) {
  const { id } = useParams()
  const location = useLocation()
  const next = new URLSearchParams(location.search)
  if (tab) next.set('tab', tab)
  if (byId && id) next.set('lop', id)
  const query = next.toString()
  return <Navigate to={query ? `${to}?${query}` : to} replace />
}
