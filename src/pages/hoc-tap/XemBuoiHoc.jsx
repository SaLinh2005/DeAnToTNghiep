// Xem chi tiết 1 buổi học – phía học sinh (/hoc-tap/buoi/:id) và phụ huynh (/con/buoi/:id?con=...)
// Chỉ xem, dữ liệu CỦA CHÍNH học sinh đó. 14/11/2026: BỎ 2 tab – điểm danh hiện ngay ở hàng nhãn đầu trang, bên dưới là khung Nội dung buổi học.
// (Cũ – 27/10/2026: 2 tab)
//   - Điểm danh: trạng thái điểm danh của học sinh ở buổi này
//   - Nội dung buổi học: nội dung đã dạy + tài liệu (tải xuống) + bài tập của buổi (giao cho học sinh này;
//     học sinh bấm bài để làm / xem điểm, phụ huynh chỉ xem trạng thái, điểm)
// 27/10/2026: bỏ khung "Nhận xét của gia sư" – nhận xét xem ở bảng Nhật ký học tập (tab Tổng quan của trang Học tập).
// Buổi của lớp không thuộc phạm vi -> "không tìm thấy".
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, SearchX, ClipboardList } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { formatDayDate } from '../../utils/dates'
import { getMyMemberships } from '../../utils/relations'
import { findSession, sessionBadges, isMoved, getSessionNumbers } from '../../utils/sessions'
import { ASSIGNMENT_TYPES, STUDENT_STATUS, formatDue, getSubmission, studentStatus } from '../../utils/assignments'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import Badge from '../../components/common/Badge'
import Alert from '../../components/common/Alert'
import EmptyState from '../../components/common/EmptyState'
import { LinkButton } from '../../components/common/Button'
import SessionDocuments from '../lich-buoi-hoc/TaiLieuBuoiHoc'
import { StudentAttendanceBadge } from './LichSuHocLop'
import { OnlineLinkButton } from './TheThongTinLop'
import { useSelectedChild } from './ChonCon'

// Tiêu đề từng phần trong khung Nội dung buổi học
function SectionTitle({ children }) {
  return <h3 className="mb-2 text-sm font-semibold">{children}</h3>
}

export default function SessionViewPage({ mode }) {
  const { id } = useParams()
  const { db } = useData()
  const { currentUser } = useAuth()
  const navigate = useNavigate()
  const selected = useSelectedChild() // chỉ dùng khi mode = 'parent'

  const isParent = mode === 'parent'
  const memberships = isParent ? selected.memberships : getMyMemberships(db, currentUser.id)
  // Quay lại: trang Học tập (của con / của tôi), đúng lớp của buổi này (25/10/2026)
  const backTo = isParent
    ? `/con?con=${selected.child?.key || ''}&lop=${findSession(db, id)?.classId || ''}`
    : `/hoc-tap?lop=${findSession(db, id)?.classId || ''}`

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
  const sessionNumber = getSessionNumbers(db, classItem, session.date)[session.id]
  // Bài tập của buổi đã giao cho học sinh này
  const assignments = db.assignments.filter(
    (a) => a.sessionId === session.id && a.status === 'assigned' && a.studentIds.includes(profile.id)
  )

  return (
    <>
      {/* Quay về trang trước (lịch học, lớp học hoặc quá trình học tập) */}
      <button onClick={() => navigate(-1)} className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-ink">
        <ArrowLeft size={16} /> Quay lại
      </button>
      <PageHeader
        title={`${formatDayDate(session.date)} · ${session.start}-${session.end}`}
        description={`${sessionNumber ? `Buổi ${sessionNumber} · ` : ''}${classItem.name}${isParent ? ` · Học sinh: ${profile.fullName}` : ''}`}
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
        {session.type === 'makeup' && session.note && <span className="text-slate-500">Lý do: {session.note}</span>}
        {/* Điểm danh của học sinh ở buổi này (trước 14/11/2026 là tab riêng) */}
        {!cancelled && (
          <span className="inline-flex items-center gap-1.5 text-slate-500">
            Điểm danh: <StudentAttendanceBadge db={db} session={session} profileId={profile.id} />
          </span>
        )}
      </div>

      {cancelled ? (
        <Alert type="warning">Buổi học đã hủy{session.note ? ` – lý do: ${session.note}` : ''}.</Alert>
      ) : (
        <Card title="Nội dung buổi học">
          <div className="space-y-5">
            <section>
              <SectionTitle>Nội dung đã dạy</SectionTitle>
              {session.content ? (
                <p className="text-sm whitespace-pre-line">{session.content}</p>
              ) : (
                <p className="text-sm text-slate-500">Chưa ghi nội dung.</p>
              )}
            </section>
            <section>
              <SectionTitle>Tài liệu</SectionTitle>
              <SessionDocuments session={session} />
            </section>
            <section>
              <SectionTitle>Bài tập</SectionTitle>
              {assignments.length === 0 ? (
                <p className="text-sm text-slate-500">Chưa có bài tập gắn buổi này.</p>
              ) : (
                <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                  {assignments.map((a) => {
                    const submission = getSubmission(db, a.id, profile.id)
                    const status = STUDENT_STATUS[studentStatus(a, submission)]
                    const info = (
                      <div className="flex min-w-0 items-center gap-3">
                        <ClipboardList size={18} className="shrink-0 text-slate-400" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium break-words">{a.title}</p>
                          <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            <Badge color={ASSIGNMENT_TYPES[a.type].color}>{ASSIGNMENT_TYPES[a.type].label}</Badge>
                            <span>Hạn nộp: {formatDue(a)}</span>
                          </p>
                        </div>
                      </div>
                    )
                    return (
                      <li key={a.id} className="flex flex-col gap-2 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between">
                        {/* Học sinh: bấm bài để làm / xem điểm; phụ huynh chỉ xem */}
                        {isParent ? info : <Link to={`/hoc-tap/bai-tap/${a.id}`} className="min-w-0 hover:text-brand-700">{info}</Link>}
                        <span className="flex shrink-0 items-center gap-2 text-sm">
                          {submission?.score !== null && submission?.score !== undefined && (
                            <strong>{String(submission.score).replace('.', ',')}/10</strong>
                          )}
                          <Badge color={status.color}>{status.label}</Badge>
                        </span>
                      </li>
                    )
                  })}
                </ul>
              )}
            </section>
          </div>
        </Card>
      )}
    </>
  )
}
