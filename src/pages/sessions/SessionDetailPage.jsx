// Chi tiết buổi học – phía gia sư (/day-hoc/buoi/:id)
// UC7: xem chi tiết buổi, ghi nội dung đã dạy, đăng / xóa tài liệu
// UC8: điểm danh, cập nhật điểm danh
// UC6: dời buổi, hủy buổi
// UC9: bài tập gắn buổi (dùng chung danh sách bài tập, lọc theo buổi)
// Quy tắc sửa:
//   - Lớp đã kết thúc hoặc buổi đã hủy: chỉ xem
//   - Điểm danh, nội dung đã dạy, nhận xét: chỉ khi đã tới ngày học (ngày học <= hôm nay)
//   - Dời / hủy: chỉ khi buổi chưa hủy và chưa điểm danh
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CalendarClock, Ban, SearchX, Video } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { todayISO } from '../../utils/format'
import { formatDayDate } from '../../utils/dates'
import { wait } from '../../utils/auth'
import {
  findSession, sessionBadges, isMoved, canMoveOrCancel, updateSession, getSessionNumbers, CONTENT_MAX,
} from '../../utils/sessions'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import Button, { LinkButton } from '../../components/common/Button'
import Badge from '../../components/common/Badge'
import Alert from '../../components/common/Alert'
import EmptyState from '../../components/common/EmptyState'
import TextArea from '../../components/common/TextArea'
import SessionAttendance from './SessionAttendance'
import SessionComments from './SessionComments'
import SessionDocuments from './SessionDocuments'
import SessionTimeModal from './SessionTimeModal'
import CancelSessionModal from './CancelSessionModal'
import ClassAssignmentsTab from '../assignments/ClassAssignmentsTab'

// Ô "Nội dung đã dạy"
function ContentEditor({ session, editable }) {
  const { db, setDb } = useData()
  const { showToast } = useToast()
  const [content, setContent] = useState(session.content || '')
  const [saving, setSaving] = useState(false)

  if (!editable) {
    return session.content ? (
      <p className="text-sm whitespace-pre-line">{session.content}</p>
    ) : (
      <p className="text-sm text-slate-500">Chưa ghi nội dung.</p>
    )
  }

  async function handleSave() {
    setSaving(true)
    await wait(300)
    setDb(updateSession(db, session, { content: content.trim() || null }).db)
    setSaving(false)
    showToast('Đã lưu nội dung buổi học')
  }

  return (
    <div className="space-y-3">
      <TextArea
        rows={3}
        maxLength={CONTENT_MAX}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="vd: Giải hệ phương trình bằng phương pháp thế, bài tập 1-5 trang 20."
        aria-label="Nội dung đã dạy"
      />
      <div className="flex justify-end">
        <Button onClick={handleSave} loading={saving}>Lưu nội dung</Button>
      </div>
    </div>
  )
}

export default function SessionDetailPage() {
  const { id } = useParams()
  const { db } = useData()
  const { currentUser } = useAuth()
  const [modal, setModal] = useState(null) // 'reschedule' | 'cancel' | null

  const session = findSession(db, id)
  const classItem = session && db.classes.find((c) => c.id === session.classId && c.tutorId === currentUser.id)

  if (!session || !classItem) {
    return (
      <EmptyState
        icon={SearchX}
        title="Không tìm thấy buổi học"
        description="Buổi học không tồn tại hoặc không thuộc lớp của bạn."
        action={<LinkButton to="/day-hoc/lich" variant="secondary">Về lịch dạy</LinkButton>}
      />
    )
  }

  const sessionNumber = getSessionNumbers(db, classItem, session.date)[session.id] // buổi đã hủy không có số
  const classActive = classItem.status === 'active'
  const cancelled = session.status === 'cancelled'
  const started = session.date <= todayISO() // đã tới ngày học
  const canEdit = classActive && !cancelled // được thao tác trên buổi
  const canRecord = canEdit && started // được điểm danh, ghi nội dung, nhận xét
  const canChangeTime = classActive && canMoveOrCancel(db, session)

  // Lý do không được thao tác (hiện cho gia sư biết)
  let notice = ''
  if (!classActive) notice = 'Lớp đã kết thúc nên buổi học chỉ xem được.'
  else if (cancelled) notice = `Buổi học đã hủy${session.note ? ` – lý do: ${session.note}` : ''}. Buổi đã hủy không tính học phí.`
  else if (!started) notice = 'Buổi học chưa diễn ra. Điểm danh, ghi nội dung và nhận xét được từ ngày học trở đi.'

  return (
    <>
      <Link to={`/day-hoc/lop/${classItem.id}`} className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-ink">
        <ArrowLeft size={16} /> {classItem.name}
      </Link>

      <PageHeader
        title={`${formatDayDate(session.date)} · ${session.start}-${session.end}`}
        description={`${sessionNumber ? `Buổi ${sessionNumber} · ` : ''}${classItem.name}${classItem.subject ? ` – ${classItem.subject}` : ''}`}
        actions={
          canChangeTime && (
            <>
              <Button variant="secondary" onClick={() => setModal('reschedule')}>
                <CalendarClock size={16} /> Dời buổi
              </Button>
              <Button variant="danger" onClick={() => setModal('cancel')}>
                <Ban size={16} /> Hủy buổi
              </Button>
            </>
          )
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
        {session.type === 'makeup' && session.note && <span className="text-slate-500">{session.note}</span>}
        {classItem.onlineLink && !cancelled && (
          <a href={classItem.onlineLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-brand-700 hover:underline">
            <Video size={16} /> Link học online
          </a>
        )}
      </div>

      {notice && <Alert type={cancelled ? 'warning' : 'info'} className="mb-4">{notice}</Alert>}
      {classActive && !cancelled && !canChangeTime && (
        <p className="mb-4 text-xs text-slate-500">Buổi học đã điểm danh nên không dời / hủy được nữa.</p>
      )}

      {!cancelled && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card title="Điểm danh" className="lg:col-span-2">
            <SessionAttendance key={session.id} session={session} editable={canRecord} />
          </Card>
          <Card title="Nội dung đã dạy">
            <ContentEditor key={session.id} session={session} editable={canRecord} />
          </Card>
          <Card title="Tài liệu">
            <SessionDocuments session={session} editable={canEdit} />
          </Card>
          <Card title="Nhận xét theo buổi" className="lg:col-span-2">
            <SessionComments key={session.id} session={session} classItem={classItem} editable={canRecord} />
          </Card>
          <Card title="Bài tập gắn buổi" className="lg:col-span-2">
            <ClassAssignmentsTab classItem={classItem} session={session} />
          </Card>
        </div>
      )}

      {modal === 'reschedule' && (
        <SessionTimeModal mode="reschedule" session={session} classItem={classItem} onClose={() => setModal(null)} />
      )}
      {modal === 'cancel' && (
        <CancelSessionModal session={session} classItem={classItem} onClose={() => setModal(null)} />
      )}
    </>
  )
}
