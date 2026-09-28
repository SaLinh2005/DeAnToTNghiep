// Hộp thoại Chấm bài (UC9 – 9.8 Chấm và nhận xét bài tập)
// - Trắc nghiệm: điểm hệ thống tự tính, gia sư sửa được
// - Tự luận, Nộp file: nhập điểm 0-10 (tối đa 1 chữ số thập phân)
// - Flashcard: không có điểm, chỉ nhận xét (không bắt buộc)
// Lưu -> trạng thái Đã chấm; học sinh không sửa bài nộp được nữa.
import { useState } from 'react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { wait } from '../../utils/auth'
import { nowLocal } from '../../utils/dates'
import { validateScore, quizScore, COMMENT_MAX } from '../../utils/assignments'
import Modal from '../../components/common/Modal'
import Button from '../../components/common/Button'
import FormField from '../../components/common/FormField'
import TextInput from '../../components/common/TextInput'
import TextArea from '../../components/common/TextArea'
import SubmissionView from './SubmissionView'

export default function GradeModal({ assignment, submission, profile, onClose }) {
  const { setDb } = useData()
  const { showToast } = useToast()
  const hasScore = assignment.type !== 'flashcard'

  const [score, setScore] = useState(submission.score !== null ? String(submission.score) : '')
  const [comment, setComment] = useState(submission.comment || '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSave(e) {
    e.preventDefault()
    if (hasScore) {
      const message = validateScore(score)
      if (message) {
        setError(message)
        return
      }
    }
    setSaving(true)
    await wait(400)
    const updated = {
      ...submission,
      score: hasScore ? Number(score.trim().replace(',', '.')) : null,
      comment: comment.trim() || null,
      gradedAt: nowLocal(),
    }
    // Dùng hàm cập nhật để không ghi đè thay đổi khác vừa xảy ra
    setDb((old) => ({ ...old, submissions: old.submissions.map((s) => (s.id === updated.id ? updated : s)) }))
    setSaving(false)
    showToast(`Đã lưu kết quả chấm bài của ${profile.fullName}`)
    onClose()
  }

  return (
    <Modal
      open
      size="lg"
      title={`Chấm bài – ${profile.fullName}`}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>Hủy</Button>
          <Button type="submit" form="grade-form" loading={saving}>Lưu</Button>
        </>
      }
    >
      <SubmissionView assignment={assignment} submission={submission} />

      <form id="grade-form" onSubmit={handleSave} noValidate className="mt-5 space-y-4 border-t border-slate-100 pt-4">
        {hasScore && (
          <FormField
            label="Điểm (0-10)"
            htmlFor="score"
            required
            error={error}
            hint={
              assignment.type === 'quiz'
                ? `Điểm hệ thống tự tính: ${quizScore(assignment, submission.answers)}. Bạn có thể sửa.`
                : 'Tối đa 1 chữ số thập phân, vd 8 hoặc 8.5.'
            }
          >
            <TextInput
              id="score"
              inputMode="decimal"
              maxLength={4}
              value={score}
              onChange={(e) => {
                setScore(e.target.value)
                setError('')
              }}
              error={error}
              className="max-w-[8rem]"
              autoFocus
            />
          </FormField>
        )}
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
    </Modal>
  )
}
