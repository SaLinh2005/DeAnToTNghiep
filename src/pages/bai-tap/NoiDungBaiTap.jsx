// Nội dung của 1 bài tập theo loại (gia sư xem cả đáp án đúng, điểm từng câu – 20/11/2026).
// Tự luận bật Chấm tự động: ghi "Chấm tự động" + đáp án từng câu.
// Dùng trong Chi tiết bài tập.
// assignment: cần { type, content }.
import { OPTION_LETTERS, essayQuestions, questionPoints, formatPoints, isAutoEssay, correctOf, acceptedAnswers } from '../../utils/assignments'


// Danh sách câu trắc nghiệm kèm đáp án đúng
function QuizContent({ questions }) {
  const points = questionPoints(questions)
  return (
    <ol className="space-y-3">
      {questions.map((q, qIndex) => (
        <li key={q.id} className="text-sm">
          <p className="font-medium whitespace-pre-line">
            Câu {qIndex + 1}. {q.text} <span className="font-normal text-slate-500">({formatPoints(points[q.id])} điểm)</span>
          </p>
          <ul className="mt-1 space-y-0.5 pl-4">
            {q.options.map((option, index) => (
              <li key={index} className={correctOf(q).includes(index) ? 'font-medium text-brand-700' : 'text-slate-600'}>
                {OPTION_LETTERS[index]}. {option} {correctOf(q).includes(index) && '(đáp án đúng)'}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  )
}

export default function AssignmentContent({ assignment }) {
  const { type, content } = assignment
  if (type === 'essay') {
    // Tự luận nhiều câu (17/11/2026; bài cũ chỉ có 1 đề -> 1 câu)
    const questions = essayQuestions(assignment)
    const points = questionPoints(questions)
    const auto = isAutoEssay(assignment)
    return questions.length > 0 ? (
      <div className="space-y-2">
        <p className="text-xs text-slate-500">{auto ? 'Chấm tự động – học sinh trả lời giống 1 trong các đáp án thì đủ điểm câu.' : 'Gia sư chấm từng câu.'}</p>
        <ol className="space-y-2">
          {questions.map((q, index) => (
            <li key={q.id} className="text-sm whitespace-pre-line">
              <span className="font-medium">Câu {index + 1}.</span> {q.text}{' '}
              <span className="text-slate-500">({formatPoints(points[q.id])} điểm)</span>
              {auto && acceptedAnswers(q).length > 0 && <span className="block text-brand-700">Đáp án: {acceptedAnswers(q).join(' / ')}</span>}
            </li>
          ))}
        </ol>
      </div>
    ) : (
      <p className="text-sm text-slate-500">Đề bài nằm trong file đề.</p>
    )
  }
  return <QuizContent questions={content.questions} />
}
