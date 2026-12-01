// Bảng kết quả bài TRẮC NGHIỆM đã giao (10/11/2026) – ở Chi tiết bài tập, khung "Theo dõi nộp bài".
// Mỗi dòng 1 học sinh, mỗi cột 1 câu hỏi: ô xanh = đúng, ô đỏ = sai (ghi đáp án học sinh chọn), "–" = bỏ trống.
// Dòng cuối: số học sinh làm đúng từng câu (trên số em đã nộp) để gia sư biết câu nào nhiều em sai.
// Rê chuột vào "Câu n" để xem nội dung câu hỏi và đáp án đúng.
import {
  STUDENT_STATUS, OPTION_LETTERS, countCorrect, resultText, chosenOf, correctOf, isQuizCorrect, correctLetters,
} from '../../utils/assignments'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/Button'

// 1 ô kết quả của 1 học sinh ở 1 câu
function AnswerCell({ question, submission }) {
  if (!submission) return <td className="border-l border-slate-100 px-2 py-2" />
  const answer = submission.answers?.[question.id]
  const chosen = chosenOf(answer) // các đáp án đã chọn (câu nhiều đáp án đúng có thể chọn nhiều)
  if (chosen.length === 0) {
    return <td className="border-l border-slate-100 px-2 py-2 text-center text-slate-400" title="Bỏ trống">–</td>
  }
  const correct = isQuizCorrect(question, answer)
  return (
    <td className="border-l border-slate-100 px-1.5 py-1.5 text-center">
      <span
        className={`inline-flex h-7 min-w-7 items-center justify-center rounded-md px-1 text-xs font-semibold ${
          correct ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
        }`}
        title={correct ? 'Đúng' : `Sai – đáp án đúng: ${correctLetters(question)}`}
      >
        {chosen.map((i) => OPTION_LETTERS[i]).join(',')}
      </span>
    </td>
  )
}

// rows: [{ profile, submission, status }]; inClassIds: hồ sơ còn trong lớp; onView(row): mở hộp xem bài làm
export default function QuizResultTable({ assignment, rows, inClassIds, onView }) {
  const questions = assignment.content.questions
  const submittedRows = rows.filter((r) => r.submission)

  return (
    <div className="-mx-5 -my-5">
      <div className="overflow-x-auto">
        <table className="w-full min-w-max text-sm">
          <thead className="bg-slate-50 text-xs font-medium text-slate-500">
            <tr>
              <th className="sticky left-0 bg-slate-50 px-5 py-2 text-left">Học sinh</th>
              <th className="px-3 py-2 text-left">Điểm</th>
              <th className="px-3 py-2 text-left">Số câu đúng</th>
              {questions.map((q, i) => (
                <th
                  key={q.id}
                  className="border-l border-slate-100 px-2 py-2 text-center"
                  title={`${q.text}\nĐáp án đúng: ${correctOf(q).map((i) => `${OPTION_LETTERS[i]}. ${q.options[i] || ''}`).join(' · ')}`}
                >
                  Câu {i + 1}
                </th>
              ))}
              <th className="px-5 py-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row) => {
              const { profile, submission, status } = row
              return (
                <tr key={profile.id}>
                  <td className="sticky left-0 bg-white px-5 py-2">
                    <p className="font-medium">{profile.fullName}</p>
                    {!inClassIds.includes(profile.id) && <p className="text-xs text-slate-400">Đã rời lớp</p>}
                  </td>
                  <td className="px-3 py-2 font-medium whitespace-nowrap">
                    {submission ? resultText(assignment, submission) : <Badge color={STUDENT_STATUS[status].color}>{STUDENT_STATUS[status].label}</Badge>}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-slate-600">
                    {submission ? `${countCorrect(assignment, submission.answers)}/${questions.length}` : ''}
                  </td>
                  {questions.map((q) => (
                    <AnswerCell key={q.id} question={q} submission={submission} />
                  ))}
                  <td className="px-5 py-2 text-right">
                    {submission && (
                      <Button variant="secondary" className="px-3 py-1.5 whitespace-nowrap" onClick={() => onView(row)}>
                        Xem bài làm
                      </Button>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
          {/* Dòng thống kê: bao nhiêu em làm đúng từng câu */}
          {submittedRows.length > 0 && (
            <tfoot className="border-t border-slate-200 bg-slate-50 text-xs text-slate-600">
              <tr>
                <td className="sticky left-0 bg-slate-50 px-5 py-2 font-medium" colSpan={3}>
                  Số em làm đúng (trên {submittedRows.length} em đã nộp)
                </td>
                {questions.map((q) => {
                  const correct = submittedRows.filter((r) => isQuizCorrect(q, r.submission.answers?.[q.id])).length
                  const low = correct * 2 < submittedRows.length // dưới một nửa số em làm đúng -> tô đỏ
                  return (
                    <td key={q.id} className={`border-l border-slate-100 px-2 py-2 text-center font-semibold ${low ? 'text-red-600' : ''}`}>
                      {correct}/{submittedRows.length}
                    </td>
                  )
                })}
                <td />
              </tr>
            </tfoot>
          )}
        </table>
      </div>
      <p className="px-5 py-2 text-xs text-slate-500">
        Ô xanh: đúng · Ô đỏ: sai (chữ là đáp án học sinh chọn) · –: bỏ trống. Rê chuột vào “Câu n” để xem câu hỏi và đáp án đúng.
      </p>
    </div>
  )
}
