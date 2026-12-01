// Học tập – Làm bài tập (/hoc-tap/bai-tap/:id) – UC10 Làm bài tập. Quay lại: tab Bài tập của trang Học tập của tôi (25/10/2026).
// - Chỉ bài ĐÃ GIAO cho chính mình; bài khác -> "không tìm thấy".
// - Chưa nộp: làm bài theo loại, bấm Nộp bài -> hộp xác nhận. Quá hạn -> không làm / nộp được.
// - Đã nộp: xem bài làm, điểm; trắc nghiệm hiện đáp án đúng và đáp án đã chọn. Nhận xét của gia sư chỉ có ở bài Tự luận (15/10/2026).
// - Tự luận: gõ câu trả lời TỪNG CÂU (17/11/2026), ít nhất 1 câu; KHÔNG tải file bài làm nữa (file của bài nộp cũ vẫn xem được).
// - Sửa bài nộp: chỉ Tự luận, khi chưa đến hạn VÀ gia sư chưa chấm.
// - Trắc nghiệm có thời gian làm bài (BR-BT-34): bấm "Bắt đầu làm bài" mới hiện câu hỏi và tính giờ;
//   đáp án lưu ngay khi chọn (rời trang không mất, không dừng giờ); hết giờ thì tự nộp;
//   tới hạn nộp mà chưa nộp thì KHÔNG tự nộp – tính là không làm (26/10/2026).
import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, SearchX, Pencil, Timer, RotateCcw } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { wait } from '../../utils/auth'
import { nowLocal } from '../../utils/dates'
import { getMyMemberships } from '../../utils/relations'
import {
  ASSIGNMENT_TYPES, STUDENT_STATUS, formatDue, isExpired, getStudentAssignments, canEditSubmission,
  createSubmission, getSubmission, retakeSubmission, essayQuestions, essayAnswers, cleanEssayAnswers, isAnswerTooLong, ANSWER_TOO_LONG, canRetake, canSeeAnswers, attemptsUsed, maxAttemptsOf, getAttempt, createAttempt, attemptEndMs, attemptEndsByTimeLimit, minutesToDue, formatCountdown,
  isAutoEssay, canSeeEssayKey, formatPoints,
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
import SubmissionView from './XemBaiLam'
import { QuizWork, WrittenWork } from './KhungLamBai'

// Bài làm đang soạn trên màn hình (chưa lưu)
function emptyWork(assignment, submission) {
  return {
    answers: {}, // trắc nghiệm
    essay: assignment?.type === 'essay' ? essayAnswers(assignment, submission) : {}, // tự luận: { questionId: chữ }
    files: submission?.files || [], // tự luận
  }
}

export default function DoAssignmentPage() {
  const { id } = useParams()
  const { db, setDb } = useData()
  const { currentUser } = useAuth()
  const { showToast } = useToast()

  const item = getStudentAssignments(db, getMyMemberships(db, currentUser.id)).find((i) => i.assignment.id === id)

  const [editing, setEditing] = useState(false) // đang sửa bài đã nộp
  const [work, setWork] = useState(() => emptyWork(item?.assignment, item?.submission))
  const [errors, setErrors] = useState({})
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [retaking, setRetaking] = useState(false) // trắc nghiệm không giới hạn giờ: đang làm lại

  // ----- Bài có thời gian làm bài (trắc nghiệm và tự luận – 22/11/2026) -----
  const timed = !!item && !!item.assignment.timeLimit
  const attempt = timed ? getAttempt(db, item.assignment.id, item.profile.id) : null
  const running = !!attempt // đã bấm Bắt đầu (lần đầu hoặc làm lại), chưa nộp – nộp xong thì lượt làm bị xóa
  const endMs = running ? attemptEndMs(item.assignment, attempt) : null
  const [nowMs, setNowMs] = useState(Date.now())
  const autoSubmitted = useRef(false) // tránh tự nộp 2 lần

  // Đồng hồ: cập nhật mỗi giây khi đang làm bài có giờ
  useEffect(() => {
    if (!running) return undefined
    const timer = setInterval(() => setNowMs(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [running])

  // Hết giờ -> hệ thống tự nộp các đáp án đã chọn.
  // Tới hạn nộp trước khi hết giờ -> không nộp, bỏ lượt đang làm: tính là không làm (làm lại thì giữ kết quả lần trước).
  useEffect(() => {
    if (!running || nowMs < endMs || autoSubmitted.current) return
    autoSubmitted.current = true
    const { assignment: a, profile: p } = item
    if (!attemptEndsByTimeLimit(a, attempt)) {
      setDb((old) => ({
        ...old,
        quizAttempts: (old.quizAttempts || []).filter((x) => !(x.assignmentId === a.id && x.studentId === p.id)),
      }))
      showToast('Đã hết hạn nộp bài. Bài chưa nộp được tính là không làm.')
      return
    }
    setDb((old) => {
      const latest = getAttempt(old, a.id, p.id)
      if (!latest) return old
      const existing = getSubmission(old, a.id, p.id)
      if (existing && a.type !== 'quiz') return old // tự luận đã nộp rồi
      // Tự luận: nộp các câu đã gõ; trắc nghiệm: các đáp án đã chọn
      const data = a.type === 'quiz' ? { answers: latest.answers } : { answers: cleanEssayAnswers(latest.answers || {}), files: [] }
      // Lần đầu: tạo bài nộp; làm lại (trắc nghiệm): ghi đè bằng kết quả lần này
      const submissions = existing
        ? old.submissions.map((x) => (x.id === existing.id ? retakeSubmission(a, existing, latest.answers) : x))
        : [...old.submissions, createSubmission(a, p.id, data)]
      return { ...old, submissions, quizAttempts: old.quizAttempts.filter((x) => x.id !== latest.id) }
    })
    showToast('Đã hết giờ làm bài. Hệ thống đã tự nộp bài.')
  }, [running, nowMs, endMs, item, attempt, setDb, showToast])

  if (!item) {
    return (
      <EmptyState
        icon={SearchX}
        title="Không tìm thấy bài tập"
        description="Bài tập không tồn tại hoặc chưa được giao cho bạn."
        action={<LinkButton to="/hoc-tap?tab=bai-tap" variant="secondary">Về Học tập của tôi</LinkButton>}
      />
    )
  }

  const { assignment, classItem, profile, submission, status } = item
  const type = assignment.type
  const expired = isExpired(assignment)
  const classEnded = classItem.status !== 'active'
  const canDo = !submission && !expired && !classEnded
  const canEdit = canEditSubmission(assignment, submission) && !classEnded
  // Trắc nghiệm làm nhiều lần: số lần được làm / đã làm, còn làm lại được không, được xem đáp án chưa
  const maxAttempts = maxAttemptsOf(assignment)
  const used = attemptsUsed(submission)
  const retakeAllowed = canRetake(assignment, submission) && !classEnded
  const showAnswers = canSeeAnswers(assignment, submission) || classEnded
  // Đang làm bài: chưa nộp lần nào, hoặc đang làm lại (có giờ: đã bấm Bắt đầu; không giờ: retaking)
  const working = !submission || running || retaking
  // Đáp án trắc nghiệm đang chọn / câu trả lời tự luận đang gõ: bài có giờ lấy từ lượt làm đã lưu, bài thường lấy từ màn hình
  const quizAnswers = attempt ? attempt.answers : work.answers
  const essayNow = attempt && !editing ? attempt.answers || {} : work.essay

  // Bấm "Bắt đầu làm bài": ghi giờ bắt đầu
  function startAttempt() {
    setDb((old) => {
      if (getAttempt(old, assignment.id, profile.id)) return old
      return { ...old, quizAttempts: [...(old.quizAttempts || []), createAttempt(assignment, profile.id)] }
    })
    setNowMs(Date.now())
  }

  // Bài có giờ: lưu đáp án ngay khi chọn
  function changeQuizAnswers(answers) {
    if (!attempt) {
      setWork({ ...work, answers })
      return
    }
    setDb((old) => ({
      ...old,
      quizAttempts: old.quizAttempts.map((x) => (x.id === attempt.id ? { ...x, answers } : x)),
    }))
  }

  // ----- Kiểm tra bài làm trước khi nộp / lưu -----
  function validateWork() {
    const newErrors = {}
    // 17/11/2026: bỏ tải file bài làm -> phải trả lời ít nhất 1 câu
    const hasText = Object.values(essayNow).some((t) => String(t).trim())
    if (type === 'essay' && !hasText) {
      newErrors.text = 'Vui lòng trả lời ít nhất 1 câu.'
    } else if (type === 'essay' && Object.values(essayNow).some(isAnswerTooLong)) {
      // 22/11/2026: có câu quá 20.000 ký tự -> không cho nộp / lưu (ô đó đã báo đỏ)
      newErrors.text = ANSWER_TOO_LONG
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // Câu trong hộp xác nhận nộp bài
  function confirmMessage() {
    if (type === 'quiz') {
      const missing = assignment.content.questions.filter((q) => quizAnswers[q.id] === undefined).length
      const left = maxAttempts - used - 1 // số lần còn lại sau lần nộp này
      const after = type === 'quiz' && left > 0 ? `Sau lần này bạn còn ${left} lần làm lại.` : 'Sau khi nộp sẽ không sửa được.'
      return `${missing > 0 ? `Bạn còn ${missing} câu chưa làm. ` : ''}${after}`
    }
    // Tự luận nhiều câu: nhắc số câu chưa trả lời
    const questions = essayQuestions(assignment)
    const missing = questions.length > 1 ? questions.filter((q) => !(essayNow[q.id] || '').trim()).length : 0
    // 20/11/2026: bài Chấm tự động chấm ngay khi nộp, không sửa được nữa
    const after = isAutoEssay(assignment)
      ? 'Bài được chấm tự động ngay khi nộp, sau khi nộp không sửa được.'
      : 'Bạn vẫn sửa được trước hạn nộp nếu gia sư chưa chấm.'
    return `${missing > 0 ? `Bạn còn ${missing} câu chưa trả lời. ` : ''}${after}`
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
    const existing = getSubmission(db, assignment.id, profile.id)
    // Trắc nghiệm làm lại: ghi đè kết quả lần trước bằng lần này, tăng số lần làm
    if (existing && type === 'quiz' && canRetake(assignment, existing)) {
      const updated = retakeSubmission(assignment, existing, quizAnswers)
      autoSubmitted.current = true
      setDb((old) => ({
        ...old,
        submissions: old.submissions.map((x) => (x.id === updated.id ? updated : x)),
        quizAttempts: (old.quizAttempts || []).filter((x) => !(x.assignmentId === assignment.id && x.studentId === profile.id)),
      }))
      setSaving(false)
      setRetaking(false)
      showToast('Đã nộp bài')
      return
    }
    if (existing) {
      setSaving(false) // đã nộp rồi (vd nộp ở tab khác) -> không nộp lần 2
      return
    }
    const data = type === 'quiz' ? { answers: quizAnswers } : { answers: cleanEssayAnswers(essayNow), files: work.files }
    const created = createSubmission(assignment, profile.id, data)
    autoSubmitted.current = true // đã nộp tay -> không tự nộp nữa
    setDb((old) => ({
      ...old,
      submissions: [...old.submissions, created],
      quizAttempts: (old.quizAttempts || []).filter((x) => !(x.assignmentId === assignment.id && x.studentId === profile.id)),
    }))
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
      answers: cleanEssayAnswers(work.essay),
      files: work.files,
      updatedAt: nowLocal(),
    }
    setDb((old) => ({ ...old, submissions: old.submissions.map((s) => (s.id === updated.id ? updated : s)) }))
    setSaving(false)
    setEditing(false)
  }

  // Trắc nghiệm: làm lại từ đầu. Bài có giờ thì bắt đầu tính giờ ngay; bài không giờ thì mở lại phần làm bài.
  function startRetake() {
    autoSubmitted.current = false
    setWork(emptyWork(assignment, null))
    if (timed) startAttempt()
    else setRetaking(true)
  }

  function startEdit() {
    setWork(emptyWork(assignment, submission))
    setErrors({})
    setEditing(true)
  }

  // Giao diện làm bài theo loại
  function renderWork() {
    if (type === 'quiz') return <QuizWork assignment={assignment} answers={quizAnswers} onChange={changeQuizAnswers} />
    return (
      <WrittenWork
        assignment={assignment}
        work={{ ...work, essay: essayNow }}
        onChange={(value) => {
          setErrors({})
          // Bài có giờ: lưu câu trả lời vào lượt làm ngay khi gõ (hết giờ hệ thống nộp các câu đã gõ)
          if (attempt && !editing) {
            setDb((old) => ({
              ...old,
              quizAttempts: old.quizAttempts.map((x) => (x.id === attempt.id ? { ...x, answers: value.essay } : x)),
            }))
            return
          }
          setWork(value)
        }}
        errors={errors}
      />
    )
  }

  // Lý do không sửa được bài đã nộp (Tự luận)
  let lockNote = ''
  if (submission && type === 'essay' && !canEdit) {
    if (isAutoEssay(assignment)) {
      lockNote = canSeeEssayKey(assignment)
        ? 'Bài được chấm tự động nên không sửa bài nộp được.'
        : 'Bài được chấm tự động nên không sửa bài nộp được. Đáp án sẽ hiện khi hết hạn nộp.'
    } else if (assignment.timeLimit) {
      lockNote = 'Bài có giới hạn thời gian làm bài nên không sửa bài nộp được.'
    } else {
      lockNote = submission.gradedAt
        ? 'Gia sư đã chấm bài nên bạn không sửa bài nộp được nữa.'
        : 'Đã hết hạn nộp nên bạn không sửa bài nộp được nữa.'
    }
  }

  return (
    <>
      <Link to={`/hoc-tap?tab=bai-tap&lop=${classItem.id}`} className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-ink">
        <ArrowLeft size={16} /> Bài tập
      </Link>
      <PageHeader title={assignment.title} description={`${classItem.name} · ${ASSIGNMENT_TYPES[type].label}`} />

      {/* ----- Đề bài ----- */}
      <Card title="Đề bài">
        <dl className="-my-3 divide-y divide-slate-100">
          <InfoRow label="Hạn nộp" value={formatDue(assignment)} />
          {timed && <InfoRow label="Thời gian làm bài" value={`${assignment.timeLimit} phút`} />}
          {maxAttempts > 1 && <InfoRow label="Số lần làm bài" value={`Đã làm ${used}/${maxAttempts} lần`} />}
          <InfoRow label="Trạng thái">
            <Badge color={STUDENT_STATUS[status].color}>{STUDENT_STATUS[status].label}</Badge>
          </InfoRow>
          {assignment.description && <InfoRow label="Mô tả" value={assignment.description} />}
        </dl>
        {/* Tự luận: câu hỏi hiện ngay trong khung làm bài / bài làm đã nộp; chỉ hiện ở đây khi không làm được nữa mà chưa nộp */}
        {type === 'essay' && !submission && !canDo && essayQuestions(assignment).length > 0 && (
          <ol className="mt-4 space-y-2 text-sm">
            {essayQuestions(assignment).map((q, index) => (
              <li key={q.id} className="whitespace-pre-line">
                <span className="font-medium">Câu {index + 1}.</span> {q.text}
              </li>
            ))}
          </ol>
        )}
        {/* Nút tải file đính kèm chỉ hiện khi đề có file */}
        {assignment.attachments.length > 0 && (
          <div className="mt-4">
            <p className="mb-1.5 text-sm font-medium">Tải đề / file đính kèm</p>
            <FileAttachments files={assignment.attachments} />
          </div>
        )}
      </Card>

      {/* ----- Đang làm bài: chưa nộp lần nào, hoặc đang làm lại trắc nghiệm ----- */}
      {working && (
        <div className="mt-4">
          {running ? (
            // Đang làm bài có giờ (hết giờ: tự nộp; tới hạn nộp trước: tính là không làm)
            <Card
              title="Làm bài"
              actions={
                <span
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-sm font-semibold tabular-nums ${
                    endMs - nowMs <= 60000 ? 'bg-red-50 text-red-700' : 'bg-brand-50 text-brand-700'
                  }`}
                >
                  <Timer size={16} /> Còn lại {formatCountdown(endMs - nowMs)}
                </span>
              }
            >
              {renderWork()}
              <div className="mt-5 flex justify-end">
                <Button onClick={handleSubmitClick} loading={saving} className="w-full sm:w-auto">Nộp bài</Button>
              </div>
            </Card>
          ) : expired ? (
            <Alert type="error">Đã quá hạn nộp bài. Bạn không làm và nộp bài được nữa.</Alert>
          ) : classEnded ? (
            <Alert type="info">Lớp đã kết thúc nên bạn không nộp bài được.</Alert>
          ) : timed ? (
            // Bài có giờ, chưa bắt đầu: chưa hiện câu hỏi
            <Card title="Làm bài">
              <p className="text-sm">
                Thời gian làm bài: {assignment.timeLimit} phút. Giờ bắt đầu tính khi bấm "Bắt đầu làm bài".
              </p>
              {minutesToDue(assignment) < assignment.timeLimit && (
                <Alert type="warning" className="mt-3">
                  Chỉ còn {minutesToDue(assignment)} phút tới hạn nộp, ít hơn thời gian làm bài ({assignment.timeLimit} phút). Nếu tới
                  hạn nộp mà bạn chưa nộp, bài sẽ tính là không làm.
                </Alert>
              )}
              <div className="mt-5 flex justify-end">
                <Button onClick={startAttempt} className="w-full sm:w-auto">
                  <Timer size={16} /> Bắt đầu làm bài
                </Button>
              </div>
            </Card>
          ) : (
            <Card title="Làm bài">
              {renderWork()}
              <div className="mt-5 flex justify-end">
                <Button onClick={handleSubmitClick} loading={saving} disabled={!canDo && !retaking} className="w-full sm:w-auto">
                  Nộp bài
                </Button>
              </div>
            </Card>
          )}
        </div>
      )}

      {/* ----- Đang sửa bài đã nộp ----- */}
      {submission && editing && !working && (
        <Card title="Sửa bài nộp" className="mt-4">
          {renderWork()}
          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button onClick={handleSaveEdit} loading={saving}>Lưu bài nộp</Button>
          </div>
        </Card>
      )}

      {/* ----- Đã nộp: kết quả + bài làm ----- */}
      {submission && !editing && !working && (
        <>
          <Card
            title="Kết quả"
            className="mt-4"
            actions={
              retakeAllowed ? (
                <Button variant="secondary" className="px-3 py-1.5" onClick={startRetake}>
                  <RotateCcw size={16} /> Làm lại (còn {maxAttempts - used} lần)
                </Button>
              ) : null
            }
          >
            {submission.gradedAt ? (
              <div className="space-y-2">
                <p className="text-sm">
                  Điểm: <span className="text-2xl font-semibold text-brand-700">{formatPoints(submission.score)}</span>/10
                  {submission.autoGraded && <span className="ml-1 text-xs text-slate-500">(chấm tự động)</span>}
                  {maxAttempts > 1 && (
                    <span className="block text-xs text-slate-500">Điểm lần làm mới nhất · Đã làm {used}/{maxAttempts} lần</span>
                  )}
                </p>
                {/* Chỉ bài Tự luận có nhận xét của gia sư (trắc nghiệm hệ thống tự chấm) */}
                {type === 'essay' && (
                  <p className="text-sm">
                    <span className="text-slate-500">Nhận xét của gia sư: </span>
                    {submission.comment || <span className="text-slate-400">Chưa có nhận xét.</span>}
                  </p>
                )}
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                Bài đã nộp, đang chờ gia sư chấm.
              </p>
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
            {showAnswers ? (
              <SubmissionView assignment={assignment} submission={submission} showKey={canSeeEssayKey(assignment) || classEnded} />
            ) : (
              // Còn lượt làm lại: chưa cho xem đáp án
              <p className="text-sm text-slate-600">
                Bạn còn {maxAttempts - used} lần làm lại. Đáp án và bài làm chi tiết sẽ hiện khi bạn làm hết số lần hoặc khi hết hạn nộp.
              </p>
            )}
          </Card>
        </>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="Nộp bài"
        message={confirmMessage()}
        confirmText="Nộp bài"
        loading={saving}
        onConfirm={handleSubmit}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  )
}
