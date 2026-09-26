// Trang chủ của người dùng thường.
// GIAI ĐOẠN 1: chỉ hiển thị các mối quan hệ + khu vực thử component dùng chung.
// GIAI ĐOẠN 4: sẽ thay bằng Dashboard đầy đủ (lịch hôm nay, bài tập, học phí...).
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Mail } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import { useToast } from '../context/ToastContext'
import { getRelations, countPendingInvitations } from '../utils/relations'
import PageHeader from '../components/common/PageHeader'
import Card from '../components/common/Card'
import Badge from '../components/common/Badge'
import Button, { LinkButton } from '../components/common/Button'
import EmptyState from '../components/common/EmptyState'
import Loading from '../components/common/Loading'
import ErrorState from '../components/common/ErrorState'
import ConfirmDialog from '../components/common/ConfirmDialog'

export default function HomePage() {
  const { currentUser } = useAuth()
  const { db } = useData()
  const { showToast } = useToast()
  const relations = getRelations(db, currentUser.id)
  const inviteCount = countPendingInvitations(db, currentUser.id)

  const hasAnyRelation = relations.tutor || relations.student || relations.parent

  // Số liệu đơn giản cho từng nhóm
  const teachingClasses = db.classes.filter((c) => c.tutorId === currentUser.id && c.status === 'active')
  const myProfileIds = db.studentProfiles.filter((p) => p.userId === currentUser.id).map((p) => p.id)
  const learningCount = db.classMembers.filter(
    (m) => myProfileIds.includes(m.studentId) && m.confirmed && m.status === 'active'
  ).length
  const childCount = db.parentLinks.filter((l) => l.parentUserId === currentUser.id).length

  // State cho khu vực thử component
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [demoState, setDemoState] = useState('none') // 'none' | 'loading' | 'empty' | 'error'

  return (
    <>
      <PageHeader
        title={`Xin chào, ${currentUser.fullName}`}
        description="Đây là trang chủ tạm thời của Giai đoạn 1."
        actions={
          <LinkButton to="/tao-lop">
            <Plus size={16} /> Tạo lớp
          </LinkButton>
        }
      />

      {inviteCount > 0 && (
        <Link
          to="/loi-moi"
          className="mb-6 flex items-center gap-3 rounded-xl border border-amber-200 bg-chalk-100 px-4 py-3 text-sm text-amber-900 hover:bg-amber-100"
        >
          <Mail size={18} />
          Bạn có {inviteCount} lời mời liên kết đang chờ xác nhận.
        </Link>
      )}

      {!hasAnyRelation ? (
        <EmptyState
          title="Bạn chưa tham gia lớp học nào"
          description="Tạo lớp nếu bạn muốn dạy, hoặc xác nhận lời mời từ gia sư để theo dõi việc học của bạn hay của con."
          action={
            <LinkButton to="/tao-lop">
              <Plus size={16} /> Tạo lớp đầu tiên
            </LinkButton>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {relations.tutor && (
            <Card title="Dạy học">
              <p className="text-3xl font-semibold">{teachingClasses.length}</p>
              <p className="text-sm text-slate-500">lớp đang dạy</p>
            </Card>
          )}
          {relations.student && (
            <Card title="Học tập">
              <p className="text-3xl font-semibold">{learningCount}</p>
              <p className="text-sm text-slate-500">lớp đang học</p>
            </Card>
          )}
          {relations.parent && (
            <Card title="Con của tôi">
              <p className="text-3xl font-semibold">{childCount}</p>
              <p className="text-sm text-slate-500">hồ sơ học sinh đã liên kết</p>
            </Card>
          )}
        </div>
      )}

      {/* ---- KHU VỰC THỬ COMPONENT (chỉ để kiểm tra Giai đoạn 1, sẽ xóa sau) ---- */}
      <Card title="Thử giao diện dùng chung" className="mt-8">
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => showToast('Đã lưu thành công')}>Thông báo thành công</Button>
          <Button variant="secondary" onClick={() => showToast('Số điện thoại không hợp lệ', 'error')}>
            Thông báo lỗi
          </Button>
          <Button variant="danger" onClick={() => setConfirmOpen(true)}>Hộp xác nhận</Button>
          <Button variant="ghost" onClick={() => setDemoState('loading')}>Loading</Button>
          <Button variant="ghost" onClick={() => setDemoState('empty')}>Empty</Button>
          <Button variant="ghost" onClick={() => setDemoState('error')}>Error</Button>
        </div>
        <div className="mt-4">
          {demoState === 'loading' && <Loading />}
          {demoState === 'empty' && <EmptyState title="Chưa có dữ liệu" description="Danh sách đang trống." />}
          {demoState === 'error' && <ErrorState message="Đây là lỗi mẫu." onRetry={() => setDemoState('none')} />}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Badge color="green">Đang hoạt động</Badge>
          <Badge color="yellow">Chờ xác nhận</Badge>
          <Badge color="red">Đã khóa</Badge>
          <Badge color="gray">Đã kết thúc</Badge>
          <Badge color="blue">Học bù</Badge>
        </div>
      </Card>

      <ConfirmDialog
        open={confirmOpen}
        title="Kết thúc lớp học?"
        message="Sau khi kết thúc, lớp chỉ còn xem lại được và không thêm buổi học mới."
        confirmText="Kết thúc lớp"
        danger
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false)
          showToast('Đã kết thúc lớp (mô phỏng)')
        }}
      />
    </>
  )
}
