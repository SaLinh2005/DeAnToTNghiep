// Xem chi tiết 1 buổi học – phía học sinh (/hoc-tap/buoi/:id) và phụ huynh (/con/buoi/:id?con=...)
// Chỉ xem: nội dung đã dạy, tài liệu (tải xuống), điểm danh và nhận xét CỦA CHÍNH học sinh đó.
// Buổi của lớp không thuộc phạm vi -> "không tìm thấy".
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, SearchX } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { formatDayDate } from '../../utils/dates'
import { getMyMemberships } from '../../utils/relations'
import { findSession, sessionBadges, isMoved, getComment, getSessionNumbers, ATTITUDES } from '../../utils/sessions'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import Badge from '../../components/common/Badge'
import Alert from '../../components/common/Alert'
import EmptyState from '../../components/common/EmptyState'
import { LinkButton } from '../../components/common/Button'
import SessionDocuments from '../sessions/SessionDocuments'
import { StudentAttendanceBadge } from './ClassHistory'
import { OnlineLinkButton } from './ClassInfoCard'
import { useSelectedChild } from './ChildPicker'

export default function SessionViewPage({ mode }) {
  const { id } = useParams()
  const { db } = useData()
  const { currentUser } = useAuth()
  const navigate = useNavigate()
  const selected = useSelectedChild() // chỉ dùng khi mode = 'parent'

  const isParent = mode === 'parent'
  const memberships = isParent ? selected.memberships : getMyMemberships(db, currentUser.id)
  const backTo = isParent ? `/con/qua-trinh?con=${selected.child?.key || ''}` : '/hoc-tap/lich'

  const session = findSession(db, id)
  const membership = session && memberships.find((m) => m.classItem.id === session.classId)

  if (!session || !membership) {
    return (
      <EmptyState
        icon={SearchX}
        title="Không tìm thấy buổi học"
        description="Buổi học không tồn tại hoặc không thuộc lớp trong phạm vi của bạn."
        action={<LinkButton to={backTo} variant="secondary">Quay lại</LinkButton>}
      />
    )
  }

  const { classItem, profile } = membership
  const cancelled = session.status === 'cancelled'
  const comment = getComment(db, session.id, profile.id)
  const sessionNumber = getSessionNumbers(db, classItem, session.date)[session.id]

  return (
    <>
      {/* Quay về trang trước (lịch học, lớp học hoặc quá trình học tập) */}
      <button onClick={() => navigate(-1)} className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-ink">
        <ArrowLeft size={16} /> Quay lại
      </button>
      <PageHeader
        title={`${formatDayDate(session.date)} · ${session.start}-${session.end}`}
        description={`${sessionNumber ? `Buổi ${sessionNumber} · ` : ''}${classItem.name}${classItem.subject ? ` – ${classItem.subject}` : ''}${isParent ? ` · Học sinh: ${profile.fullName}` : ''}`}
        actions={!cancelled && <OnlineLinkButton classItem={classItem} />}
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
      </div>

      {cancelled ? (
        <Alert type="warning">Buổi học đã hủy{session.note ? ` – lý do: ${session.note}` : ''}.</Alert>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card title="Điểm danh">
            <StudentAttendanceBadge db={db} session={session} profileId={profile.id} />
          </Card>
          <Card title="Nhận xét của gia sư">
            {comment?.content ? <p className="text-sm whitespace-pre-line">{comment.content}</p> : <p className="text-sm text-slate-500">Chưa có nhận xét.</p>}
            {comment?.attitude && <p className="mt-1 text-sm text-slate-600">Ý thức: {ATTITUDES[comment.attitude]}</p>}
          </Card>
          <Card title="Nội dung đã dạy">
            {session.content ? (
              <p className="text-sm whitespace-pre-line">{session.content}</p>
            ) : (
              <p className="text-sm text-slate-500">Chưa có nội dung.</p>
            )}
          </Card>
          <Card title="Tài liệu">
            <SessionDocuments session={session} editable={false} />
          </Card>
        </div>
      )}
    </>
  )
}
