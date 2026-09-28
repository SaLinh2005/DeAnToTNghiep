// Xem bài làm đã nộp theo loại bài (luôn là bản mới nhất):
// - Trắc nghiệm: đáp án đã chọn và đáp án đúng
// - Tự luận: câu trả lời + file đính kèm
// - Nộp file: các file đã nộp (nút tải)
// - Flashcard: tỷ lệ thẻ đã thuộc
// Dùng cho: gia sư chấm bài, học sinh xem kết quả.
import { Check, X } from 'lucide-react'
import { formatDateTime, countCorrect } from '../../utils/assignments'
import Badge from '../../components/common/Badge'
import FileAttachments from './FileAttachments'

const OPTION_LETTERS = ['A', 'B', 'C', 'D']

// Thời gian nộp: 'Nộp lúc 25/09/2026 20:15 · Đã sửa lúc 25/09/2026 21:00'
export function SubmittedTime({ submission }) {
  return (
    <p className="text-xs text-slate-500">
      Nộp lúc {formatDateTime(submission.submittedAt)}
      {submission.updatedAt && ` · Đã sửa lúc ${formatDateTime(submission.updatedAt)}`}
    </p>
  )
}

// Từng câu trắc nghiệm: tô xanh đáp án đúng, tô đỏ đáp án chọn sai
export function QuizAnswers({ assignment, answers }) {
  const questions = assignment.content.questions
  return (
    <div className="space-y-3">
      <p className="text-sm font-medium">
        Đúng {countCorrect(assignment, answers)}/{questions.length} câu
      </p>
      {questions.map((q, qIndex) => {
        const chosen = answers?.[q.id]
        return (
          <div key={q.id} className="rounded-lg border border-slate-200 p-3">
            <p className="text-sm font-medium whitespace-pre-line">
              Câu {qIndex + 1}. {q.text}
            </p>
            <ul className="mt-2 space-y-1">
              {q.options.map((option, index) => {
                const isCorrect = index === q.correctIndex
                const isChosen = index === chosen
                let style = 'text-slate-600'
                if (isCorrect) style = 'bg-brand-50 text-brand-700 font-medium'
                else if (isChosen) style = 'bg-red-50 text-red-700'
                return (
                  <li key={index} className={`flex items-center gap-2 rounded-md px-2 py-1 text-sm ${style}`}>
                    <span className="w-4 shrink-0">{OPTION_LETTERS[index]}.</span>
                    <span className="flex-1 break-words">{option}</span>
                    {isChosen && <span className="shrink-0 text-xs">(đã chọn)</span>}
                    {isCorrect && <Check size={16} className="shrink-0" />}
                    {isChosen && !isCorrect && <X size={16} className="shrink-0" />}
                  </li>
                )
              })}
            </ul>
            {chosen === undefined && <p className="mt-1 text-xs text-amber-700">Không trả lời</p>}
          </div>
        )
      })}
    </div>
  )
}

export default function SubmissionView({ assignment, submission }) {
  const type = assignment.type

  return (
    <div className="space-y-3">
      <SubmittedTime submission={submission} />

      {type === 'quiz' && <QuizAnswers assignment={assignment} answers={submission.answers} />}

      {type === 'essay' && (
        <>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm break-words whitespace-pre-line">
            {submission.answers}
          </div>
          {submission.files.length > 0 && (
            <div>
              <p className="mb-1.5 text-sm font-medium">File đính kèm</p>
              <FileAttachments files={submission.files} />
            </div>
          )}
        </>
      )}

      {type === 'file' && <FileAttachments files={submission.files} emptyText="Không có file bài làm." />}

      {type === 'flashcard' && (
        <>
          <p className="text-sm font-medium">
            Đã thuộc {submission.remembered.length}/{assignment.content.cards.length} thẻ (
            {Math.round((submission.remembered.length / assignment.content.cards.length) * 100)}%)
          </p>
          <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
            {assignment.content.cards.map((card) => (
              <li key={card.id} className="flex items-center justify-between gap-2 px-3 py-2 text-sm">
                <span className="min-w-0 break-words">
                  <strong>{card.front}</strong> – {card.back}
                </span>
                {submission.remembered.includes(card.id) ? (
                  <Badge color="green">Đã thuộc</Badge>
                ) : (
                  <Badge color="yellow">Chưa thuộc</Badge>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
