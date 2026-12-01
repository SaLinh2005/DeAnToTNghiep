// Chi tiết bài tập – phía gia sư (/day-hoc/bai-tap/:id)
// UC9: 9.5 Xóa, 9.6 Theo dõi nộp bài, 9.7 Chấm và nhận xét. (21/10/2026: bỏ gửi Zalo, bỏ tự nhắc hạn nộp.)
// 24/10/2026: 2 kiểu bài
// - Bài trong kho (menu Bài tập, chưa gắn lớp): xem nội dung, Sửa, Xóa, danh sách các buổi học đã giao bài này.
//   Xóa bài trong kho KHÔNG xóa các bài đã giao. Giao bài: nút "Giao bài" ở đây (chọn lớp + buổi – 30/10/2026) hoặc ở Nội dung buổi học.
// - Bài đã giao (thuộc 1 lớp + 1 buổi học): theo dõi nộp bài, chấm; quay lại / xóa xong về buổi học.
// - Lớp đã kết thúc: chỉ xem (vẫn chấm được bài đã nộp).
// - Xóa (15/10/2026): bài đã có bài nộp vẫn xóa được (xóa luôn bài nộp). Hộp xác nhận chỉ có tiêu đề + nút Xóa (25/10/2026).
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil, Trash2, SearchX, Send } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { findSession } from '../../utils/sessions'
import {
  ASSIGNMENT_TYPES, STUDENT_STATUS, formatDue, formatDateTime, isExpired, getSubmission, deleteAssignment,
  getAssignedProfiles, studentStatus, resultText,
  sessionLabel, activeStudentIds, isBankItem, getAssignedCopies,
} from '../../utils/assignments'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import Button, { LinkButton } from '../../components/common/Button'
import Badge from '../../components/common/Badge'
import Alert from '../../components/common/Alert'
import EmptyState from '../../components/common/EmptyState'
import InfoRow from '../../components/common/InfoRow'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import FileAttachments from './TepDinhKem'
import GradeModal from './HopChamBai'
import QuizResultTable from './BangKetQuaTracNghiem'
import AssignModal from './HopGiaoBaiTap'
import AssignmentContent from './NoiDungBaiTap'
import { AiBadge } from './DanhSachBaiTap'
import { AI_LEVELS } from '../../utils/ai'

// 1 ô thông tin gọn: nhãn nhỏ ở trên, giá trị ở dưới
function Field({ label, className = '', children }) {
  return (
    <div className={className}>
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="mt-0.5 font-medium">{children}</dd>
    </div>
  )
}

export default function AssignmentDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { db, setDb } = useData()
  const { currentUser } = useAuth()
  const { showToast } = useToast()

  const [confirm, setConfirm] = useState(null) // 'delete' | null
  const [grading, setGrading] = useState(null) // { submission, profile }

  const assignment = db.assignments.find((a) => a.id === id && a.tutorId === currentUser.id)
  if (!assignment) {
    return (
      <EmptyState
        icon={SearchX}
        title="Không tìm thấy bài tập"
        description="Bài tập không tồn tại hoặc không phải của bạn."
        action={<LinkButton to="/day-hoc/bai-tap" variant="secondary">Về trang Bài tập</LinkButton>}
      />
    )
  }
  // Bài trong kho: trang riêng (không có lớp, hạn nộp, nộp bài)
  if (isBankItem(assignment)) return <BankAssignmentDetail assignment={assignment} />

  const classItem = db.classes.find((c) => c.id === assignment.classId)
  const session = assignment.sessionId ? findSession(db, assignment.sessionId) : null
  const classActive = classItem.status === 'active'
  const expired = isExpired(assignment)
  const profiles = getAssignedProfiles(db, assignment)
  const inClassIds = activeStudentIds(db, classItem.id)

  // Từng học sinh được giao + bài nộp + trạng thái
  const rows = profiles.map((profile) => {
    const submission = getSubmission(db, assignment.id, profile.id)
    return { profile, submission, status: studentStatus(assignment, submission) }
  })

  // Quay lại: về tab Nội dung của buổi học (bài đã giao luôn gắn buổi học)
  const backTo = session ? `/day-hoc/buoi/${session.id}?tab=noi-dung` : '/day-hoc/bai-tap'

  // ----- Xóa -----
  function handleDelete() {
    setDb(deleteAssignment(db, assignment.id))
    showToast('Đã xóa bài tập')
    navigate(backTo, { replace: true })
  }

  return (
    <>
      <Link
        to={backTo}
        className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-ink"
      >
        <ArrowLeft size={16} /> {session ? 'Buổi học' : 'Bài tập'}
      </Link>

      <PageHeader
        title={assignment.title}
        description={`${classItem.name} · ${ASSIGNMENT_TYPES[assignment.type].label}`}
        actions={
          classActive && (
            <>
              <LinkButton to={`/day-hoc/bai-tap/${assignment.id}/sua`} variant="secondary">
                <Pencil size={16} /> Sửa bài tập
              </LinkButton>
              <Button variant="danger" onClick={() => setConfirm('delete')}>
                <Trash2 size={16} /> Xóa bài tập
              </Button>
            </>
          )
        }
      />

      {!classActive && <Alert type="info" className="mb-4">Lớp đã kết thúc nên bài tập chỉ xem được.</Alert>}

      {/* ----- Thông tin bài (01/11/2026: gọn lại – lưới nhiều cột, nhãn nhỏ ở trên, giá trị ở dưới) ----- */}
      <Card>
        <div className="flex flex-wrap items-center gap-1.5">
          {expired ? <Badge color="red">Hết hạn</Badge> : <Badge color="green">Đã giao – còn hạn</Badge>}
          <Badge color={ASSIGNMENT_TYPES[assignment.type].color}>{ASSIGNMENT_TYPES[assignment.type].label}</Badge>
          {assignment.aiGenerated && <AiBadge />}
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 text-sm md:grid-cols-4">
          <Field label="Buổi học" className="col-span-2">
            {session ? (
              <Link to={`/day-hoc/buoi/${session.id}`} className="text-brand-700 hover:underline">
                {sessionLabel(db, classItem, session)}
              </Link>
            ) : '–'}
          </Field>
          <Field label="Hạn nộp" className="col-span-2">{formatDue(assignment)}</Field>
          <Field label="Giao cho">{`Cả lớp – ${assignment.studentIds.length} học sinh`}</Field>
          {assignment.type === 'quiz' && <Field label="Số lần làm bài">{`${assignment.maxAttempts || 1} lần`}</Field>}
          {assignment.timeLimit && <Field label="Thời gian làm bài">{`${assignment.timeLimit} phút`}</Field>}
          <Field label="Ngày tạo">{formatDateTime(assignment.createdAt)}</Field>
          {/* Mô tả, Nguồn AI chỉ hiện khi có */}
          {assignment.description && <Field label="Mô tả" className="col-span-2 md:col-span-4">{assignment.description}</Field>}
          {assignment.aiSource && (
            <Field label="Nguồn AI" className="col-span-2 md:col-span-4">
              {`${assignment.aiSource.docTitle} (${assignment.aiSource.fileName}) – ${assignment.aiSource.sectionTitles.join(', ')} – ${AI_LEVELS[assignment.aiSource.level]}`}
            </Field>
          )}
        </dl>
        {/* Nút tải file đính kèm chỉ hiện khi bài có file */}
        {assignment.attachments.length > 0 && (
          <div className="mt-4">
            <p className="mb-1.5 text-xs text-slate-500">{assignment.type === 'essay' ? 'File đề' : 'File đính kèm'}</p>
            <FileAttachments files={assignment.attachments} />
          </div>
        )}
      </Card>

      {/* ----- Theo dõi nộp bài ----- */}
        <Card
          title="Theo dõi nộp bài"
          className="mt-4"
        >
          {rows.length === 0 ? (
            <p className="text-sm text-slate-500">Bài tập chưa giao cho học sinh nào.</p>
          ) : assignment.type === 'quiz' ? (
            // 10/11/2026: trắc nghiệm – bảng học sinh × câu hỏi (đúng / sai từng câu, điểm, số em làm đúng mỗi câu)
            <QuizResultTable
              assignment={assignment}
              rows={rows}
              inClassIds={inClassIds}
              onView={({ submission, profile }) => setGrading({ submission, profile })}
            />
          ) : (
            <div className="-mx-5 -my-5 divide-y divide-slate-100">
              {/* Dòng tiêu đề (chỉ máy tính) */}
              <div className="hidden grid-cols-12 gap-3 bg-slate-50 px-5 py-2 text-xs font-medium text-slate-500 md:grid">
                <span className="col-span-3">Họ tên</span>
                <span className="col-span-2">Trạng thái</span>
                <span className="col-span-3">Thời gian nộp</span>
                <span className="col-span-2">Điểm</span>
                <span className="col-span-2 text-right">Thao tác</span>
              </div>
              {rows.map(({ profile, submission, status }) => (
                <div key={profile.id} className="grid gap-2 px-5 py-3 md:grid-cols-12 md:items-center md:gap-3">
                  <div className="md:col-span-3">
                    <p className="text-sm font-medium">{profile.fullName}</p>
                    {!inClassIds.includes(profile.id) && <p className="text-xs text-slate-400">Đã rời lớp</p>}
                  </div>
                  <div className="md:col-span-2">
                    <Badge color={STUDENT_STATUS[status].color}>{STUDENT_STATUS[status].label}</Badge>
                  </div>
                  <div className="text-sm text-slate-600 md:col-span-3">
                    {submission ? (
                      <>
                        <p>{formatDateTime(submission.submittedAt)}</p>
                        {submission.updatedAt && <p className="text-xs text-slate-500">Đã sửa lúc {formatDateTime(submission.updatedAt)}</p>}
                      </>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </div>
                  <div className="text-sm font-medium md:col-span-2">
                    {resultText(assignment, submission) || <span className="font-normal text-slate-400">—</span>}
                  </div>
                  <div className="flex gap-2 md:col-span-2 md:justify-end">
                    {submission && (
                      <Button
                        variant={status === 'submitted' ? 'primary' : 'secondary'}
                        className="px-3 py-1.5"
                        onClick={() => setGrading({ submission, profile })}
                      >
                        {assignment.type !== 'essay' ? 'Xem bài làm' : status === 'submitted' ? 'Chấm bài' : 'Xem'}
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

      <ConfirmDialog
        open={confirm === 'delete'}
        title={`Xóa bài tập "${assignment.title}"?`}
        hideCancel
        confirmText="Xóa bài tập"
        danger
        onConfirm={handleDelete}
        onCancel={() => setConfirm(null)}
      />
      {grading && (
        <GradeModal
          assignment={assignment}
          submission={grading.submission}
          profile={grading.profile}
          onClose={() => setGrading(null)}
        />
      )}
    </>
  )
}

// ----- Bài trong kho (menu Bài tập): chưa gắn lớp nào -----
function BankAssignmentDetail({ assignment }) {
  const navigate = useNavigate()
  const { db, setDb } = useData()
  const { showToast } = useToast()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [assigning, setAssigning] = useState(false) // mở hộp Giao bài tập

  // Các lần đã giao bài này ở buổi học, mới giao lên trước
  const copies = getAssignedCopies(db, assignment.id).sort((a, b) => (b.assignedAt || '').localeCompare(a.assignedAt || ''))

  function handleDelete() {
    setDb(deleteAssignment(db, assignment.id)) // chỉ xóa bài trong kho, bài đã giao giữ nguyên
    showToast('Đã xóa bài tập')
    navigate('/day-hoc/bai-tap', { replace: true })
  }

  return (
    <>
      <Link to="/day-hoc/bai-tap" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-ink">
        <ArrowLeft size={16} /> Bài tập
      </Link>

      <PageHeader
        title={assignment.title}
        description={ASSIGNMENT_TYPES[assignment.type].label}
        actions={
          <>
            <Button onClick={() => setAssigning(true)}>
              <Send size={16} /> Giao bài
            </Button>
            <LinkButton to={`/day-hoc/bai-tap/${assignment.id}/sua`} variant="secondary">
              <Pencil size={16} /> Sửa bài tập
            </LinkButton>
            <Button variant="danger" onClick={() => setConfirmDelete(true)}>
              <Trash2 size={16} /> Xóa bài tập
            </Button>
          </>
        }
      />
      <Alert type="info" className="mb-4">
        Bài tập chưa gắn lớp nào. Bấm “Giao bài” để chọn lớp, buổi học và hạn nộp (hoặc giao ở Nội dung buổi học → “Giao bài”).
      </Alert>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Thông tin bài tập">
          <dl className="-my-3 divide-y divide-slate-100">
            <InfoRow label="Loại bài">
              <span className="flex flex-wrap gap-1">
                <Badge color={ASSIGNMENT_TYPES[assignment.type].color}>{ASSIGNMENT_TYPES[assignment.type].label}</Badge>
                {assignment.aiGenerated && <AiBadge />}
              </span>
            </InfoRow>
            {assignment.aiSource && (
              <InfoRow
                label="Nguồn AI"
                value={`${assignment.aiSource.docTitle} (${assignment.aiSource.fileName}) – ${assignment.aiSource.sectionTitles.join(', ')} – ${AI_LEVELS[assignment.aiSource.level]}`}
              />
            )}
            <InfoRow label="Mô tả" value={assignment.description} />
            <InfoRow label="Ngày tạo" value={formatDateTime(assignment.createdAt)} />
          </dl>
          {assignment.attachments.length > 0 && (
            <div className="mt-4">
              <p className="mb-1.5 text-sm font-medium">File đề</p>
              <FileAttachments files={assignment.attachments} />
            </div>
          )}
        </Card>
        <Card title="Nội dung">
          <AssignmentContent assignment={assignment} />
        </Card>
      </div>

      {/* Các buổi học đã giao bài này */}
      <Card title={`Đã giao (${copies.length})`} className="mt-4">
        {copies.length === 0 ? (
          <p className="text-sm text-slate-500">Chưa giao ở buổi học nào.</p>
        ) : (
          <ul className="-mx-5 -my-5 divide-y divide-slate-100">
            {copies.map((a) => {
              const classItem = db.classes.find((c) => c.id === a.classId)
              const session = a.sessionId ? findSession(db, a.sessionId) : null
              return (
                <li key={a.id}>
                  <Link to={`/day-hoc/bai-tap/${a.id}`} className="flex flex-col gap-1 px-5 py-3 hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between">
                    <span className="text-sm font-medium">
                      {classItem?.name}
                      {session && classItem && <span className="font-normal text-slate-500"> · {sessionLabel(db, classItem, session)}</span>}
                    </span>
                    <span className="text-xs text-slate-500">Hạn nộp: {formatDue(a)}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </Card>

      <ConfirmDialog
        open={confirmDelete}
        title={`Xóa bài tập "${assignment.title}"?`}
        hideCancel
        confirmText="Xóa bài tập"
        danger
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
      {/* Giao bài ngay ở đây: hộp tự có ô chọn Lớp + Buổi học */}
      {assigning && <AssignModal assignment={assignment} onClose={() => setAssigning(false)} />}
    </>
  )
}
