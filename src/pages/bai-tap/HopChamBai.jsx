// Hộp thoại Chấm bài (UC9 – 9.7 Chấm và nhận xét bài làm)
// - Tự luận (20/11/2026): gia sư chấm TỪNG CÂU (0 đến điểm của câu), điểm bài = cộng điểm các câu + nhận xét chung.
//   Bài bật Chấm tự động: các ô điểm điền sẵn kết quả chấm tự động, gia sư sửa câu nào thì sửa.
//   Bài nộp cũ chỉ có 1 điểm chung (chưa chấm từng câu): ghi "Điểm cũ" để tham khảo, chấm lại từng câu khi lưu.
// - Trắc nghiệm: hệ thống tự chấm, hộp này chỉ để XEM bài làm (không sửa điểm, không nhận xét)
// Lưu -> trạng thái Đã chấm; học sinh không sửa bài nộp được nữa.
import { useState } from 'react'
import { useData } from '../../context/DataContext'
import { wait } from '../../utils/auth'
import { nowLocal } from '../../utils/dates'
import {
  COMMENT_MAX, essayQuestions, questionPoints, validateQuestionScore, essayTotal, formatPoints, isAutoEssay,
} from '../../utils/assignments'
import Modal from '../../components/common/Modal'
import Button from '../../components/common/Button'
import FormField from '../../components/common/FormField'
import TextArea from '../../components/common/TextArea'
import SubmissionView from './XemBaiLam'

// Điểm đang có của từng câu -> chữ trong ô nhập
function initialScores(submission, questions) {
  const result = {}
  questions.forEach((q) => {
    const value = submission.questionScores?.[q.id]
    result[q.id] = typeof value === 'number' ? formatPoints(value) : ''
  })
  return result
}

// Chữ trong ô -> số ('2,5' -> 2.5)
function toNumber(text) {
  return Number(String(text).trim().replace(',', '.')) || 0
}

export default function GradeModal({ assignment, submission, profile, onClose }) {
  const { setDb } = useData()
  const canGrade = assignment.type === 'essay' // chỉ Tự luận gia sư chấm
  const questions = canGrade ? essayQuestions(assignment) : []
  const points = questionPoints(questions)
  const [scores, setScores] = useState(() => initialScores(submission, questions))
  const [comment, setComment] = useState(submission.comment || '')
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  // Tổng tạm tính theo các ô đang nhập
  const total = essayTotal(assignment, Object.fromEntries(Object.entries(scores).map(([id, text]) => [id, toNumber(text)])))
  const oldScoreOnly = canGrade && submission.score !== null && !submission.questionScores // bài cũ chấm 1 điểm chung

  async function handleSave(e) {
    e.preventDefault()
    const newErrors = {}
    questions.forEach((q) => {
      const message = validateQuestionScore(scores[q.id], points[q.id])
      if (message) newErrors[q.id] = message
    })
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return
    setSaving(true)
    await wait(400)
    const questionScores = Object.fromEntries(questions.map((q) => [q.id, toNumber(scores[q.id])]))
    const updated = {
      ...submission,
      questionScores,
      score: essayTotal(assignment, questionScores),
      comment: comment.trim() || null,
      gradedAt: nowLocal(),
      autoGraded: false, // gia sư đã xem / sửa điểm
    }
    // Dùng hàm cập nhật để không ghi đè thay đổi khác vừa xảy ra
    setDb((old) => ({ ...old, submissions: old.submissions.map((s) => (s.id === updated.id ? updated : s)) }))
    setSaving(false)
    onClose()
  }

  return (
    <Modal
      open
      size="lg"
      title={canGrade ? `Chấm bài – ${profile.fullName}` : `Bài làm – ${profile.fullName}`}
      onClose={onClose}
      footer={
        canGrade ? (
          <Button type="submit" form="grade-form" loading={saving}>Lưu</Button>
        ) : (
          <Button variant="secondary" onClick={onClose}>Đóng</Button>
        )
      }
    >
      <SubmissionView assignment={assignment} submission={submission} showKey />

      {/* Trắc nghiệm: chỉ xem điểm hệ thống tự chấm */}
      {!canGrade && (
        <p className="mt-5 border-t border-slate-100 pt-4 text-sm">
          Điểm hệ thống tự chấm: <strong>{formatPoints(submission.score)}/10</strong>
        </p>
      )}

      {canGrade && (
        <form id="grade-form" onSubmit={handleSave} noValidate className="mt-5 space-y-4 border-t border-slate-100 pt-4">
          <div>
            <p className="text-sm font-medium">
              Điểm từng câu
              {isAutoEssay(assignment) && submission.autoGraded && (
                <span className="ml-1 font-normal text-slate-500">(đã chấm tự động – sửa câu nào thì sửa)</span>
              )}
            </p>
            {oldScoreOnly && (
              <p className="mt-1 text-xs text-slate-500">Điểm cũ chấm chung cả bài: {formatPoints(submission.score)}/10. Lưu lại sẽ chấm theo từng câu.</p>
            )}
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {questions.map((q, index) => (
                <label key={q.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm">
                  <span>Câu {index + 1}</span>
                  <span className="flex items-center gap-1.5">
                    <input
                      inputMode="decimal"
                      maxLength={5}
                      value={scores[q.id]}
                      onChange={(e) => {
                        setScores({ ...scores, [q.id]: e.target.value })
                        setErrors({ ...errors, [q.id]: '' })
                      }}
                      className={`w-16 rounded-md border px-2 py-1 text-right ${errors[q.id] ? 'border-red-400' : 'border-slate-300'}`}
                      aria-label={`Điểm câu ${index + 1}`}
                    />
                    <span className="text-slate-500">/ {formatPoints(points[q.id])}</span>
                  </span>
                  {errors[q.id] && <span className="w-full text-xs text-red-600">{errors[q.id]}</span>}
                </label>
              ))}
            </div>
            <p className="mt-2 text-sm">
              Tổng: <strong className="text-brand-700">{formatPoints(total)}</strong>/10
            </p>
          </div>
          <FormField label="Nhận xét" htmlFor="comment" hint="Không bắt buộc.">
            <TextArea
              id="comment"
              rows={3}
              maxLength={COMMENT_MAX}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="vd: Lời giải đúng, cần trình bày gọn hơn."
            />
          </FormField>
        </form>
      )}
    </Modal>
  )
}
