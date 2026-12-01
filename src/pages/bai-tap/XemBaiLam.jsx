// Xem bài làm đã nộp theo loại bài (luôn là bản mới nhất):
// - Trắc nghiệm: đáp án đã chọn và đáp án đúng
// - Tự luận: từng câu hỏi + câu trả lời (17/11/2026) + file bài làm (nếu có)
// 20/11/2026: mỗi câu ghi điểm của câu và điểm đạt được (nếu đã chấm từng câu);
//   bài Chấm tự động: showKey = true thì hiện thêm đáp án của gia sư (gia sư luôn thấy; học sinh / phụ huynh chỉ khi hết hạn nộp).
// Dùng cho: gia sư chấm bài, học sinh xem kết quả.
import { Check, X } from 'lucide-react'
import {
  formatDateTime, countCorrect, OPTION_LETTERS, essayAnswers, essaySlots, NO_QUESTION_ID,
  questionPoints, formatPoints, isAutoEssay, isAnswerMatch, acceptedAnswers, correctOf, chosenOf, isQuizCorrect, isMultiAnswer,
} from '../../utils/assignments'
import Badge from '../../components/common/Badge'
import FileAttachments from './TepDinhKem'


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
  const points = questionPoints(questions)
  return (
    <div className="space-y-3">
      <p className="text-sm font-medium">
        Đúng {countCorrect(assignment, answers)}/{questions.length} câu
      </p>
      {questions.map((q, qIndex) => {
        const chosen = chosenOf(answers?.[q.id]) // các đáp án đã chọn
        const correct = correctOf(q)
        return (
          <div key={q.id} className="rounded-lg border border-slate-200 p-3">
            <p className="text-sm font-medium whitespace-pre-line">
              Câu {qIndex + 1}. {q.text}{' '}
              <span className="font-normal text-slate-500">
                ({isQuizCorrect(q, answers?.[q.id]) ? formatPoints(points[q.id]) : 0}/{formatPoints(points[q.id])} điểm)
              </span>
            </p>
            {isMultiAnswer(q) && <p className="mt-0.5 text-xs text-slate-500">Câu nhiều đáp án đúng – chọn đủ, không thừa mới được điểm</p>}
            <ul className="mt-2 space-y-1">
              {q.options.map((option, index) => {
                const isCorrect = correct.includes(index)
                const isChosen = chosen.includes(index)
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
            {chosen.length === 0 && <p className="mt-1 text-xs text-amber-700">Không trả lời</p>}
          </div>
        )
      })}
    </div>
  )
}

// Tự luận nhiều câu (17/11/2026): từng câu hỏi + câu trả lời của học sinh.
// Câu trả lời của câu đã bị gia sư xóa khỏi đề vẫn hiện ở cuối để không mất bài làm.
function EssayAnswers({ assignment, submission, showKey }) {
  const answers = essayAnswers(assignment, submission)
  const slots = essaySlots(assignment)
  const points = questionPoints(slots)
  const auto = isAutoEssay(assignment)
  const scores = submission.questionScores
  const orphans = Object.entries(answers).filter(([id]) => !slots.some((q) => q.id === id))
  // Bài chỉ có file đề, học sinh không gõ gì -> không hiện khung trống
  if (slots[0].id === NO_QUESTION_ID && !answers[NO_QUESTION_ID] && orphans.length === 0) return null

  return (
    <div className="space-y-3">
      {slots.map((q, index) => (
        <div key={q.id}>
          {q.text && (
            <p className="mb-1 text-sm font-medium whitespace-pre-line">
              Câu {index + 1}. {q.text}{' '}
              <span className="font-normal text-slate-500">
                ({scores ? `${formatPoints(scores[q.id] || 0)}/` : ''}{formatPoints(points[q.id])} điểm)
              </span>
            </p>
          )}
          {answers[q.id] ? (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm break-words whitespace-pre-line">{answers[q.id]}</div>
          ) : (
            <p className="text-xs text-amber-700">Không trả lời</p>
          )}
          {/* Chấm tự động: đáp án của gia sư + đúng / sai theo máy */}
          {auto && showKey && acceptedAnswers(q).length > 0 && (
            <p className={`mt-1 flex items-center gap-1 text-xs ${isAnswerMatch(answers[q.id], acceptedAnswers(q)) ? 'text-brand-700' : 'text-red-600'}`}>
              {isAnswerMatch(answers[q.id], acceptedAnswers(q)) ? <Check size={14} /> : <X size={14} />}
              Đáp án: <span className="font-medium">{acceptedAnswers(q).join(' / ')}</span>
            </p>
          )}
        </div>
      ))}
      {orphans.map(([id, text]) => (
        <div key={id}>
          <p className="mb-1 text-sm font-medium text-slate-500">Câu trả lời cho câu đã bị xóa khỏi đề</p>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm break-words whitespace-pre-line">{text}</div>
        </div>
      ))}
    </div>
  )
}

// showKey: hiện đáp án tự luận chấm tự động (gia sư: luôn; học sinh / phụ huynh: khi hết hạn nộp)
export default function SubmissionView({ assignment, submission, showKey = false }) {
  const type = assignment.type

  return (
    <div className="space-y-3">
      <SubmittedTime submission={submission} />

      {type === 'quiz' && <QuizAnswers assignment={assignment} answers={submission.answers} />}

      {type === 'essay' && (
        <>
          <EssayAnswers assignment={assignment} submission={submission} showKey={showKey} />
          {submission.files.length > 0 && (
            <div>
              <p className="mb-1.5 text-sm font-medium">File bài làm</p>
              <FileAttachments files={submission.files} />
            </div>
          )}
        </>
      )}

    </div>
  )
}
