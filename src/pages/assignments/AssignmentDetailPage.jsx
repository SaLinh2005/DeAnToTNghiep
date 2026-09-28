// Chi tiết bài tập – phía gia sư (/day-hoc/bai-tap/:id)
// UC9: 9.5 Xóa, 9.7 Theo dõi nộp bài, 9.8 Chấm và nhận xét; nhắc nộp và gửi thông báo giao bài qua Zalo (UC16).
// - Lớp đã kết thúc: chỉ xem (vẫn chấm được bài đã nộp).
// - Bài đã có bài nộp: không xóa được.
import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil, Trash2, Send, SearchX, BellRing } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { maskPhone, wait } from '../../utils/auth'
import { createZaloMessage, phoneSuggestionsForProfiles } from '../../utils/zalo'
import { findSession } from '../../utils/sessions'
import {
  ASSIGNMENT_TYPES, STUDENT_STATUS, formatDue, formatDateTime, isExpired, getSubmission, hasSubmissions,
  getAssignedProfiles, studentStatus, resultText, findReminderPhone, buildAssignedMessage, buildReminderMessage,
  sessionLabel, activeStudentIds,
} from '../../utils/assignments'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import Button, { LinkButton } from '../../components/common/Button'
import Badge from '../../components/common/Badge'
import Alert from '../../components/common/Alert'
import EmptyState from '../../components/common/EmptyState'
import InfoRow from '../../components/common/InfoRow'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import ZaloSendModal from '../../components/common/ZaloSendModal'
import FileAttachments from './FileAttachments'
import GradeModal from './GradeModal'
import { AiBadge } from './AssignmentList'
import { AI_LEVELS } from '../../utils/ai'

const OPTION_LETTERS = ['A', 'B', 'C', 'D']

// Nội dung bài theo loại (gia sư xem cả đáp án đúng)
function AssignmentContent({ assignment }) {
  const { type, content } = assignment
  if (type === 'essay') return <p className="text-sm whitespace-pre-line">{content.prompt}</p>
  if (type === 'file') return <p className="text-sm whitespace-pre-line">{content.instructions}</p>
  if (type === 'flashcard') {
    return (
      <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
        {content.cards.map((card, index) => (
          <li key={card.id} className="grid gap-1 px-3 py-2 text-sm sm:grid-cols-2">
            <span><span className="text-slate-400">{index + 1}.</span> <strong>{card.front}</strong></span>
            <span className="text-slate-600">{card.back}</span>
          </li>
        ))}
      </ul>
    )
  }
  return (
    <ol className="space-y-3">
      {content.questions.map((q, qIndex) => (
        <li key={q.id} className="text-sm">
          <p className="font-medium whitespace-pre-line">Câu {qIndex + 1}. {q.text}</p>
          <ul className="mt-1 space-y-0.5 pl-4">
            {q.options.map((option, index) => (
              <li key={index} className={index === q.correctIndex ? 'font-medium text-brand-700' : 'text-slate-600'}>
                {OPTION_LETTERS[index]}. {option} {index === q.correctIndex && '(đáp án đúng)'}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  )
}

export default function AssignmentDetailPage() {
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { db, setDb } = useData()
  const { currentUser } = useAuth()
  const { showToast } = useToast()

  // Vừa giao bài xong (từ form) -> mở sẵn hộp "Gửi qua Zalo"
  const [zaloOpen, setZaloOpen] = useState(() => !!location.state?.justAssigned)
  const [confirm, setConfirm] = useState(null) // 'delete' | 'remindAll' | null
  const [grading, setGrading] = useState(null) // { submission, profile }
  const [remindingId, setRemindingId] = useState('') // hồ sơ đang gửi nhắc nộp ('all' = nhắc tất cả)

  const assignment = db.assignments.find((a) => a.id === id && a.tutorId === currentUser.id)
  if (!assignment) {
    return (
      <EmptyState
        icon={SearchX}
        title="Không tìm thấy bài tập"
        description="Bài tập không tồn tại hoặc không thuộc lớp của bạn."
        action={<LinkButton to="/day-hoc/bai-tap" variant="secondary">Về danh sách bài tập</LinkButton>}
      />
    )
  }

  const classItem = db.classes.find((c) => c.id === assignment.classId)
  const session = assignment.sessionId ? findSession(db, assignment.sessionId) : null
  const classActive = classItem.status === 'active'
  const isDraft = assignment.status === 'draft'
  const expired = isExpired(assignment)
  const profiles = getAssignedProfiles(db, assignment)
  const inClassIds = activeStudentIds(db, classItem.id)

  // Từng học sinh được giao + bài nộp + trạng thái
  const rows = profiles.map((profile) => {
    const submission = getSubmission(db, assignment.id, profile.id)
    return { profile, submission, status: studentStatus(assignment, submission) }
  })
  const todoRows = rows.filter((r) => r.status === 'todo')
  const canRemind = classActive && !isDraft && !expired

  // ----- Xóa -----
  function handleDeleteClick() {
    if (hasSubmissions(db, assignment.id)) {
      showToast('Bài tập đã có học sinh nộp bài nên không xóa được.', 'error')
      return
    }
    setConfirm('delete')
  }

  function handleDelete() {
    setDb({ ...db, assignments: db.assignments.filter((a) => a.id !== assignment.id) })
    showToast('Đã xóa bài tập')
    navigate('/day-hoc/bai-tap', { replace: true })
  }

  // ----- Nhắc nộp qua Zalo (mô phỏng): gửi thẳng tới SĐT học sinh / phụ huynh đã liên kết -----
  // Trả về danh sách tin nhắn đã tạo và tên học sinh không có SĐT
  function buildReminders(targetRows) {
    const messages = []
    const missing = []
    targetRows.forEach(({ profile }) => {
      const receiver = findReminderPhone(db, profile)
      if (!receiver) {
        missing.push(profile.fullName)
        return
      }
      messages.push(
        createZaloMessage({
          tutorId: currentUser.id,
          toPhone: receiver.phone,
          toName: receiver.name,
          type: 'assignment_reminder',
          content: buildReminderMessage(classItem, assignment, profile),
        })
      )
    })
    return { messages, missing }
  }

  async function sendReminders(targetRows, key) {
    setConfirm(null)
    setRemindingId(key)
    await wait(400)
    const { messages, missing } = buildReminders(targetRows)
    // Mỗi tin nhắn cần id riêng (createZaloMessage dùng thời gian nên có thể trùng khi gửi nhiều tin cùng lúc)
    const unique = messages.map((m, index) => ({ ...m, id: `${m.id}_${index}` }))
    setDb((old) => ({ ...old, zaloMessages: [...(old.zaloMessages || []), ...unique] }))
    setRemindingId('')

    if (targetRows.length === 1) {
      if (messages.length === 1) showToast(`Đã gửi nhắc nộp qua Zalo tới ${maskPhone(messages[0].toPhone)}`)
      else showToast(`Không gửi được: ${missing[0]} và phụ huynh đã liên kết chưa có số điện thoại.`, 'error')
      return
    }
    if (messages.length > 0) showToast(`Đã gửi nhắc nộp qua Zalo tới ${messages.length} học sinh.`)
    if (missing.length > 0) showToast(`Không gửi được cho: ${missing.join(', ')} (chưa có số điện thoại).`, 'error')
  }

  function closeZalo() {
    setZaloOpen(false)
    navigate(location.pathname, { replace: true, state: null }) // không tự mở lại khi tải lại trang
  }

  return (
    <>
      <Link
        to={classActive ? '/day-hoc/bai-tap' : `/day-hoc/lop/${classItem.id}`}
        className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-ink"
      >
        <ArrowLeft size={16} /> {classActive ? 'Bài tập' : classItem.name}
      </Link>

      <PageHeader
        title={assignment.title}
        description={`${classItem.name} · ${ASSIGNMENT_TYPES[assignment.type].label}`}
        actions={
          classActive && (
            <>
              {!isDraft && (
                <Button variant="secondary" onClick={() => setZaloOpen(true)}>
                  <Send size={16} /> Gửi qua Zalo
                </Button>
              )}
              <LinkButton to={`/day-hoc/bai-tap/${assignment.id}/sua`} variant="secondary">
                <Pencil size={16} /> Sửa
              </LinkButton>
              <Button variant="danger" onClick={handleDeleteClick}>
                <Trash2 size={16} /> Xóa
              </Button>
            </>
          )
        }
      />

      {!classActive && <Alert type="info" className="mb-4">Lớp đã kết thúc nên bài tập chỉ xem được.</Alert>}
      {classActive && isDraft && (
        <Alert type="info" className="mb-4">Bài tập đang là bản nháp, học sinh chưa thấy. Bấm "Sửa" rồi "Giao bài" để giao cho học sinh.</Alert>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {/* ----- Thông tin bài ----- */}
        <Card title="Thông tin bài tập">
          <dl className="-my-3 divide-y divide-slate-100">
            <InfoRow label="Trạng thái">
              {isDraft ? <Badge color="gray">Nháp</Badge> : expired ? <Badge color="red">Hết hạn</Badge> : <Badge color="green">Đã giao – còn hạn</Badge>}
            </InfoRow>
            <InfoRow label="Loại bài">
              <span className="flex flex-wrap gap-1">
                <Badge color={ASSIGNMENT_TYPES[assignment.type].color}>{ASSIGNMENT_TYPES[assignment.type].label}</Badge>
                {assignment.aiGenerated && <AiBadge />}
              </span>
            </InfoRow>
            {/* Nguồn AI (chỉ gia sư thấy) */}
            {assignment.aiSource && (
              <InfoRow
                label="Nguồn AI"
                value={`${assignment.aiSource.docTitle} (${assignment.aiSource.fileName}) – ${assignment.aiSource.sectionTitles.join(', ')} – ${AI_LEVELS[assignment.aiSource.level]}`}
              />
            )}
            <InfoRow label="Buổi học">
              {session ? (
                <Link to={`/day-hoc/buoi/${session.id}`} className="text-brand-700 hover:underline">
                  {sessionLabel(db, classItem, session)}
                </Link>
              ) : null}
            </InfoRow>
            <InfoRow label="Hạn nộp" value={formatDue(assignment)} />
            <InfoRow label="Giao cho">
              {isDraft
                ? 'Chưa giao'
                : `${assignment.assignTo === 'class' ? 'Cả lớp' : 'Chọn học sinh'} – ${assignment.studentIds.length} học sinh`}
            </InfoRow>
            <InfoRow label="Mô tả" value={assignment.description} />
            <InfoRow label="Ngày tạo" value={formatDateTime(assignment.createdAt)} />
          </dl>
          {/* Nút tải file đính kèm chỉ hiện khi bài có file */}
          {assignment.attachments.length > 0 && (
            <div className="mt-4">
              <p className="mb-1.5 text-sm font-medium">File đính kèm</p>
              <FileAttachments files={assignment.attachments} />
            </div>
          )}
        </Card>

        {/* ----- Nội dung ----- */}
        <Card title="Nội dung">
          <AssignmentContent assignment={assignment} />
        </Card>
      </div>

      {/* ----- Theo dõi nộp bài ----- */}
      {!isDraft && (
        <Card
          title="Theo dõi nộp bài"
          className="mt-4"
          actions={
            canRemind &&
            todoRows.length > 0 && (
              <Button variant="secondary" className="px-3 py-1.5" onClick={() => setConfirm('remindAll')} loading={remindingId === 'all'}>
                <BellRing size={16} /> Nhắc tất cả chưa nộp
              </Button>
            )
          }
        >
          {rows.length === 0 ? (
            <p className="text-sm text-slate-500">Bài tập chưa giao cho học sinh nào.</p>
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
                        {status === 'submitted' ? 'Chấm bài' : 'Xem / sửa'}
                      </Button>
                    )}
                    {status === 'todo' && canRemind && (
                      <Button
                        variant="secondary"
                        className="px-3 py-1.5"
                        onClick={() => sendReminders([{ profile }], profile.id)}
                        loading={remindingId === profile.id}
                      >
                        <BellRing size={16} /> Nhắc nộp
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      <ConfirmDialog
        open={confirm === 'delete'}
        title="Xóa bài tập"
        message={`Xóa bài tập "${assignment.title}"? Thao tác này không hoàn tác được.`}
        confirmText="Xóa"
        danger
        onConfirm={handleDelete}
        onCancel={() => setConfirm(null)}
      />
      <ConfirmDialog
        open={confirm === 'remindAll'}
        title="Nhắc nộp bài"
        message={`Gửi nhắc nộp qua Zalo tới ${todoRows.length} học sinh chưa nộp? Học sinh không có số điện thoại sẽ gửi tới số của phụ huynh đã liên kết.`}
        confirmText="Gửi nhắc nộp"
        onConfirm={() => sendReminders(todoRows, 'all')}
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
      {zaloOpen && !isDraft && (
        <ZaloSendModal
          type="assignment"
          content={buildAssignedMessage(classItem, assignment)}
          suggestions={phoneSuggestionsForProfiles(db, profiles)}
          intro={location.state?.justAssigned ? 'Đã giao bài tập. Bạn có thể gửi thông báo cho học sinh / phụ huynh qua Zalo.' : undefined}
          onClose={closeZalo}
        />
      )}
    </>
  )
}
