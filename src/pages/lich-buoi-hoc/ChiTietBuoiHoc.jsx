// Chi tiết buổi học – phía gia sư (/day-hoc/buoi/:id)
// UC7: xem chi tiết buổi; nội dung buổi học = nội dung đã dạy + tài liệu + bài tập, giao bài chưa giao ngay tại buổi (SessionContent.jsx)
// UC8: điểm danh
// 27/10/2026: BỎ tab "Nhận xét" – gia sư nhận xét ở Dạy học – Nhận xét (bảng Nhật ký học tập); còn 2 tab Điểm danh / Nội dung buổi học.
// UC6: dời buổi (kể cả buổi đã hủy – dời sang ngày giờ khác để học lại), hủy buổi, xóa buổi thêm (buổi tự thêm chưa điểm danh)
// Quy tắc sửa:
//   - Lớp đã kết thúc hoặc buổi đã hủy: chỉ xem
//   - Điểm danh: chỉ khi đã tới ngày học (ngày học <= hôm nay)
//   - Nội dung buổi học (nội dung đã dạy, tài liệu, bài tập): ghi trước ngày học được
//   - Hủy: chỉ khi buổi chưa hủy và chưa điểm danh. Dời: buổi chưa điểm danh (buổi đã hủy vẫn dời được)
//   - Xóa (30/10/2026 – thêm lại): chỉ buổi tự thêm chưa điểm danh, lớp đang dạy; còn bài tập đã giao thì phải xóa bài tập trước
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, CalendarClock, Ban, SearchX, Trash2 } from 'lucide-react'
import OnlineLinkText from '../../components/common/OnlineLinkText'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { useAuth } from '../../context/AuthContext'
import { formatDayDate } from '../../utils/dates'
import {
  findSession, sessionBadges, isMoved, canMoveOrCancel, canMove, getSessionNumbers,
  canDeleteSession, countSessionAssignments, deleteSession, formatSessionTime,
} from '../../utils/sessions'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import Button, { LinkButton } from '../../components/common/Button'
import Badge from '../../components/common/Badge'
import Alert from '../../components/common/Alert'
import EmptyState from '../../components/common/EmptyState'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import SessionContent from './NoiDungBuoiHoc'
import SessionTimeModal from './HopDoiThemLich'
import CancelSessionModal from './HopHuyLich'

// 14/11/2026: BỎ 2 tab, trang CHỈ CÒN khung Nội dung buổi học (nội dung đã dạy + tài liệu + bài tập).
// Điểm danh làm ở tab "Điểm danh" của Chi tiết lớp (14/11/2026: bỏ luôn nút "Điểm danh" và dòng "Buổi học chưa diễn ra..." ở trang này).

export default function SessionDetailPage() {
  const { id } = useParams()
  const { db, setDb } = useData()
  const { currentUser } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [modal, setModal] = useState(null) // 'reschedule' | 'cancel' | 'delete' | null

  const session = findSession(db, id)
  const classItem = session && db.classes.find((c) => c.id === session.classId && c.tutorId === currentUser.id)

  if (!session || !classItem) {
    return (
      <EmptyState
        icon={SearchX}
        title="Không tìm thấy buổi học"
        description="Buổi học không tồn tại hoặc không thuộc lớp của bạn."
        action={<LinkButton to="/lich" variant="secondary">Về lịch</LinkButton>}
      />
    )
  }

  const sessionNumber = getSessionNumbers(db, classItem, session.date)[session.id] // buổi đã hủy không có số
  const classActive = classItem.status === 'active'
  const cancelled = session.status === 'cancelled'
  const canEdit = classActive && !cancelled // được thao tác trên buổi
  const canChangeTime = classActive && canMoveOrCancel(db, session) // hủy: buổi chưa hủy, chưa điểm danh
  const canReschedule = classActive && canMove(db, session) // dời: buổi chưa điểm danh, kể cả buổi đã hủy
  const canDelete = classActive && canDeleteSession(db, session) // xóa: buổi tự thêm, chưa điểm danh
  const assignmentCount = countSessionAssignments(db, session.id)

  function handleDelete() {
    setDb(deleteSession(db, session.id))
    showToast('Đã xóa buổi học')
    navigate(`/day-hoc/lop/${classItem.id}`, { replace: true })
  }

  // Lý do không được thao tác (hiện cho gia sư biết)
  let notice = ''
  if (!classActive) notice = 'Lớp đã kết thúc nên buổi học chỉ xem được.'
  else if (cancelled) notice = `Buổi học đã hủy${session.note ? ` – lý do: ${session.note}` : ''}. Buổi đã hủy không tính học phí.${classActive ? ' Muốn học lại buổi này thì bấm “Dời buổi” để chọn ngày giờ khác.' : ''}`

  return (
    <>
      <Link to={`/day-hoc/lop/${classItem.id}`} className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-ink">
        <ArrowLeft size={16} /> {classItem.name}
      </Link>

      <PageHeader
        title={`${formatDayDate(session.date)} · ${session.start}-${session.end}`}
        description={`${sessionNumber ? `Buổi ${sessionNumber} · ` : ''}${classItem.name}`}
        actions={
          <>
            {/* Dời được cả buổi đã hủy: dời sang ngày giờ khác để học lại */}
            {canReschedule && (
              <Button variant="secondary" onClick={() => setModal('reschedule')}>
                <CalendarClock size={16} /> Dời buổi
              </Button>
            )}
            {canChangeTime && (
              <Button variant="danger" onClick={() => setModal('cancel')}>
                <Ban size={16} /> Hủy buổi
              </Button>
            )}
            {canDelete && (
              <Button variant="danger" onClick={() => setModal('delete')}>
                <Trash2 size={16} /> Xóa buổi
              </Button>
            )}
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
        {sessionBadges(session).map((b) => <Badge key={b.label} color={b.color}>{b.label}</Badge>)}
        {isMoved(session) && (
          <span className="text-slate-500">
            Dời từ {formatDayDate(session.originalDate)} · {session.originalStart}-{session.originalEnd}
            {session.note ? ` – lý do: ${session.note}` : ''}
          </span>
        )}
        {session.type === 'makeup' && session.note && <span className="text-slate-500">Lý do: {session.note}</span>}
        {classItem.onlineLink && !cancelled && (
          <OnlineLinkText link={classItem.onlineLink} showLabel />
        )}
      </div>

      {notice && <Alert type={cancelled ? 'warning' : 'info'} className="mb-4">{notice}</Alert>}
      {classActive && !cancelled && !canChangeTime && (
        <p className="mb-4 text-xs text-slate-500">Buổi học đã điểm danh nên không dời / hủy được nữa.</p>
      )}

      {!cancelled && (
        <>
          {/* Nội dung đã dạy + Tài liệu + Bài tập chung 1 khung */}
          <Card title="Nội dung buổi học">
            {/* key theo id trên đường dẫn (14/11/2026): buổi "ảo" được lưu thành buổi thật khi giao bài thì khung KHÔNG bị tạo lại,
                các thay đổi chưa lưu (nội dung, tài liệu vừa chọn) vẫn giữ */}
            <SessionContent key={id} session={session} classItem={classItem} editable={canEdit} />
          </Card>
        </>
      )}

      {modal === 'reschedule' && (
        <SessionTimeModal mode="reschedule" session={session} classItem={classItem} onClose={() => setModal(null)} />
      )}
      {modal === 'cancel' && (
        <CancelSessionModal session={session} classItem={classItem} onClose={() => setModal(null)} />
      )}
      {/* Xóa buổi: còn bài tập đã giao thì chỉ báo, không xóa */}
      <ConfirmDialog
        open={modal === 'delete'}
        title={`Xóa buổi học ${formatSessionTime(session)}?`}
        message={assignmentCount > 0 ? `Buổi học còn ${assignmentCount} bài tập đã giao. Vui lòng xóa bài tập ở Nội dung buổi học trước.` : undefined}
        hideCancel
        confirmText="Xóa"
        danger
        confirmDisabled={assignmentCount > 0}
        onConfirm={handleDelete}
        onCancel={() => setModal(null)}
      />
    </>
  )
}
