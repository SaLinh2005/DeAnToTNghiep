// Học tập – Làm bài tập (/hoc-tap/bai-tap/:id) – UC10 Làm bài tập
// - Chỉ bài ĐÃ GIAO cho chính mình; bài khác -> "không tìm thấy".
// - Chưa nộp: làm bài theo loại, bấm Nộp bài / Hoàn thành -> hộp xác nhận. Quá hạn -> không làm / nộp được.
// - Đã nộp: xem bài làm, điểm, nhận xét; trắc nghiệm hiện đáp án đúng và đáp án đã chọn.
// - Sửa bài nộp: chỉ Tự luận / Nộp file, khi chưa đến hạn VÀ gia sư chưa chấm.
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, SearchX, Pencil } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { wait } from '../../utils/auth'
import { nowLocal } from '../../utils/dates'
import { getMyMemberships } from '../../utils/relations'
import {
  ASSIGNMENT_TYPES, STUDENT_STATUS, formatDue, isExpired, getStudentAssignments, canEditSubmission,
  createSubmission, getSubmission,
} from '../../utils/assignments'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import Button, { LinkButton } from '../../components/common/Button'
import Badge from '../../components/common/Badge'
import Alert from '../../components/common/Alert'
import EmptyState from '../../components/common/EmptyState'
import InfoRow from '../../components/common/InfoRow'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import FileAttachments from './FileAttachments'
import SubmissionView from './SubmissionView'
import { QuizWork, FlashcardWork, WrittenWork } from './WorkForms'

// Bài làm đang soạn trên màn hình (chưa lưu)
function emptyWork(submission) {
  return {
    answers: {}, // trắc nghiệm
    marks: {}, // flashcard
    text: typeof submission?.answers === 'string' ? submission.answers : '', // tự luận
    files: submission?.files || [], // tự luận, nộp file
  }
}

export default function DoAssignmentPage() {
  const { id } = useParams()
  const { db, setDb } = useData()
  const { currentUser } = useAuth()
  const { showToast } = useToast()

  const item = getStudentAssignments(db, getMyMemberships(db, currentUser.id)).find((i) => i.assignment.id === id)

  const [editing, setEditing] = useState(false) // đang sửa bài đã nộp
  const [work, setWork] = useState(() => emptyWork(item?.submission))
  const [errors, setErrors] = useState({})
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  if (!item) {
    return (
      <EmptyState
        icon={SearchX}
        title="Không tìm thấy bài tập"
        description="Bài tập không tồn tại hoặc chưa được giao cho bạn."
        action={<LinkButton to="/hoc-tap/bai-tap" variant="secondary">Về Bài tập của tôi</LinkButton>}
      />
    )
  }

  const { assignment, classItem, profile, submission, status } = item
  const type = assignment.type
  const expired = isExpired(assignment)
  const classEnded = classItem.status !== 'active'
  const canDo = !submission && !expired && !classEnded
  const canEdit = canEditSubmission(assignment, submission) && !classEnded

  // ----- Kiểm tra bài làm trước khi nộp / lưu -----
  function validateWork() {
    const newErrors = {}
    if (type === 'essay' && !work.text.trim()) newErrors.text = 'Vui lòng nhập câu trả lời.'
    if (type === 'file' && work.files.length === 0) newErrors.files = 'Vui lòng tải lên file bài làm.'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // Câu trong hộp xác nhận nộp bài
  function confirmMessage() {
    if (type === 'quiz') {
      const missing = assignment.content.questions.filter((q) => work.answers[q.id] === undefined).length
      return `${missing > 0 ? `Bạn còn ${missing} câu chưa làm. ` : ''}Sau khi nộp sẽ không sửa được.`
    }
    if (type === 'flashcard') {
      const known = Object.values(work.marks).filter(Boolean).length
      return `Bạn đã thuộc ${known}/${assignment.content.cards.length} thẻ. Sau khi nộp sẽ không sửa được.`
    }
    return 'Bạn vẫn sửa được trước hạn nộp nếu gia sư chưa chấm.'
  }

  function handleSubmitClick() {
    if (validateWork()) setConfirmOpen(true)
  }

  // ----- Nộp bài lần đầu -----
  async function handleSubmit() {
    setSaving(true)
    await wait(400)
    setConfirmOpen(false)
    // Kiểm tra lại lúc bấm nộp: có thể vừa hết hạn trong lúc làm bài
    if (isExpired(assignment)) {
      setSaving(false)
      showToast('Đã quá hạn nộp bài. Bạn không nộp được nữa.', 'error')
      return
    }
    if (getSubmission(db, assignment.id, profile.id)) {
      setSaving(false) // đã nộp rồi (vd nộp ở tab khác) -> không nộp lần 2
      return
    }
    const data =
      type === 'quiz'
        ? { answers: work.answers }
        : type === 'flashcard'
          ? { remembered: Object.keys(work.marks).filter((cardId) => work.marks[cardId]) }
          : { answers: type === 'essay' ? work.text.trim() : null, files: work.files }
    const created = createSubmission(assignment, profile.id, data)
    setDb((old) => ({ ...old, submissions: [...old.submissions, created] }))
    setSaving(false)
    showToast('Đã nộp bài')
  }

  // ----- Lưu bài đã sửa: ghi đè bài cũ, cập nhật updatedAt -----
  async function handleSaveEdit() {
    if (!validateWork()) return
    setSaving(true)
    await wait(400)
    const latest = getSubmission(db, assignment.id, profile.id)
    if (!canEditSubmission(assignment, latest)) {
      setSaving(false)
      setEditing(false)
      showToast('Không sửa được: đã hết hạn nộp hoặc gia sư đã chấm bài.', 'error')
      return
    }
    const updated = {
      ...latest,
      answers: type === 'essay' ? work.text.trim() : null,
      files: work.files,
      updatedAt: nowLocal(),
    }
    setDb((old) => ({ ...old, submissions: old.submissions.map((s) => (s.id === updated.id ? updated : s)) }))
    setSaving(false)
    setEditing(false)
    showToast('Đã cập nhật bài nộp')
  }

  function startEdit() {
    setWork(emptyWork(submission))
    setErrors({})
    setEditing(true)
  }

  // Giao diện làm bài theo loại
  function renderWork() {
    if (type === 'quiz') return <QuizWork assignment={assignment} answers={work.answers} onChange={(answers) => setWork({ ...work, answers })} />
    if (type === 'flashcard') return <FlashcardWork assignment={assignment} marks={work.marks} onChange={(marks) => setWork({ ...work, marks })} />
    return (
      <WrittenWork
        assignment={assignment}
        work={work}
        onChange={(value) => {
          setWork(value)
          setErrors({})
        }}
        errors={errors}
      />
    )
  }

  // Lý do không sửa được bài đã nộp (Tự luận / Nộp file)
  let lockNote = ''
  if (submission && (type === 'essay' || type === 'file') && !canEdit) {
    lockNote = submission.gradedAt
      ? 'Gia sư đã chấm bài nên bạn không sửa bài nộp được nữa.'
      : 'Đã hết hạn nộp nên bạn không sửa bài nộp được nữa.'
  }

  return (
    <>
      <Link to="/hoc-tap/bai-tap" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-ink">
        <ArrowLeft size={16} /> Bài tập của tôi
      </Link>
      <PageHeader title={assignment.title} description={`${classItem.name} · ${ASSIGNMENT_TYPES[type].label}`} />

      {/* ----- Đề bài ----- */}
      <Card title="Đề bài">
        <dl className="-my-3 divide-y divide-slate-100">
          <InfoRow label="Hạn nộp" value={formatDue(assignment)} />
          <InfoRow label="Trạng thái">
            <Badge color={STUDENT_STATUS[status].color}>{STUDENT_STATUS[status].label}</Badge>
          </InfoRow>
          {assignment.description && <InfoRow label="Mô tả" value={assignment.description} />}
        </dl>
        {type === 'essay' && <p className="mt-4 text-sm whitespace-pre-line">{assignment.content.prompt}</p>}
        {type === 'file' && <p className="mt-4 text-sm whitespace-pre-line">{assignment.content.instructions}</p>}
        {/* Nút tải file đính kèm chỉ hiện khi đề có file */}
        {assignment.attachments.length > 0 && (
          <div className="mt-4">
            <p className="mb-1.5 text-sm font-medium">Tải đề / file đính kèm</p>
            <FileAttachments files={assignment.attachments} />
          </div>
        )}
      </Card>

      {/* ----- Chưa nộp ----- */}
      {!submission && (
        <div className="mt-4">
          {expired ? (
            <Alert type="error">Đã quá hạn nộp bài. Bạn không làm và nộp bài được nữa.</Alert>
          ) : classEnded ? (
            <Alert type="info">Lớp đã kết thúc nên bạn không nộp bài được.</Alert>
          ) : (
            <Card title="Làm bài">
              {renderWork()}
              <div className="mt-5 flex justify-end">
                <Button onClick={handleSubmitClick} loading={saving} disabled={!canDo} className="w-full sm:w-auto">
                  {type === 'flashcard' ? 'Hoàn thành' : 'Nộp bài'}
                </Button>
              </div>
            </Card>
          )}
        </div>
      )}

      {/* ----- Đang sửa bài đã nộp ----- */}
      {submission && editing && (
        <Card title="Sửa bài nộp" className="mt-4">
          {renderWork()}
          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={() => setEditing(false)} disabled={saving}>Hủy</Button>
            <Button onClick={handleSaveEdit} loading={saving}>Lưu bài nộp</Button>
          </div>
        </Card>
      )}

      {/* ----- Đã nộp: kết quả + bài làm ----- */}
      {submission && !editing && (
        <>
          <Card title="Kết quả" className="mt-4">
            {submission.gradedAt ? (
              <div className="space-y-2">
                {type !== 'flashcard' && (
                  <p className="text-sm">
                    Điểm: <span className="text-2xl font-semibold text-brand-700">{submission.score}</span>/10
                  </p>
                )}
                {type === 'flashcard' && (
                  <p className="text-sm">
                    Đã thuộc <strong>{submission.remembered.length}/{assignment.content.cards.length}</strong> thẻ
                  </p>
                )}
                <p className="text-sm">
                  <span className="text-slate-500">Nhận xét của gia sư: </span>
                  {submission.comment || <span className="text-slate-400">Chưa có nhận xét.</span>}
                </p>
              </div>
            ) : (
              <p className="text-sm text-slate-500">Bài đã nộp, đang chờ gia sư chấm.</p>
            )}
          </Card>

          <Card
            title="Bài làm của bạn"
            className="mt-4"
            actions={
              canEdit && (
                <Button variant="secondary" className="px-3 py-1.5" onClick={startEdit}>
                  <Pencil size={16} /> Sửa bài nộp
                </Button>
              )
            }
          >
            {lockNote && <p className="mb-3 text-xs text-slate-500">{lockNote}</p>}
            <SubmissionView assignment={assignment} submission={submission} />
          </Card>
        </>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title={type === 'flashcard' ? 'Hoàn thành bài' : 'Nộp bài'}
        message={confirmMessage()}
        confirmText={type === 'flashcard' ? 'Hoàn thành' : 'Nộp bài'}
        loading={saving}
        onConfirm={handleSubmit}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  )
}
