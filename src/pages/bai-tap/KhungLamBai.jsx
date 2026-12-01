// Giao diện làm bài của học sinh (UC10), mỗi loại bài 1 giao diện:
// - QuizWork: chọn đáp án cho từng câu (câu có nhiều đáp án đúng -> ô tick, chọn nhiều – 21/11/2026)
// - WrittenWork: Tự luận – gõ câu trả lời và/hoặc tải file bài làm (ít nhất 1 trong 2)
import { useState } from 'react'
import { ChevronLeft, ChevronRight, RotateCw, Check, X } from 'lucide-react'
import { OPTION_LETTERS, ANSWER_MAX, ANSWER_TOO_LONG, isAnswerTooLong, essaySlots, isMultiAnswer, chosenOf } from '../../utils/assignments'
import Button from '../../components/common/Button'
import FormField from '../../components/common/FormField'
import TextArea from '../../components/common/TextArea'


// ----- Trắc nghiệm -----
// answers: { questionId: vị trí đáp án đã chọn (câu 1 đáp án đúng) | [các vị trí] (câu nhiều đáp án đúng) }
export function QuizWork({ assignment, answers, onChange }) {
  const questions = assignment.content.questions
  const answered = questions.filter((q) => chosenOf(answers[q.id]).length > 0).length

  // Bấm 1 đáp án: câu 1 đáp án đúng -> chọn đáp án đó; câu nhiều đáp án đúng -> tick / bỏ tick
  function choose(q, index) {
    if (!isMultiAnswer(q)) return onChange({ ...answers, [q.id]: index })
    const current = chosenOf(answers[q.id])
    const next = current.includes(index) ? current.filter((i) => i !== index) : [...current, index].sort((a, b) => a - b)
    const copy = { ...answers }
    if (next.length === 0) delete copy[q.id] // bỏ tick hết = chưa làm
    else copy[q.id] = next
    onChange(copy)
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-500">Đã làm {answered}/{questions.length} câu</p>
      {questions.map((q, qIndex) => (
        <fieldset key={q.id} className="rounded-lg border border-slate-200 p-4">
          <legend className="sr-only">Câu {qIndex + 1}</legend>
          <p className="text-sm font-medium whitespace-pre-line">Câu {qIndex + 1}. {q.text}</p>
          {isMultiAnswer(q) && <p className="mt-1 text-xs text-brand-700">Chọn tất cả đáp án đúng (thiếu hoặc thừa đều không được điểm)</p>}
          <div className="mt-3 space-y-2">
            {q.options.map((option, index) => (
              <label
                key={index}
                className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-sm ${
                  chosenOf(answers[q.id]).includes(index) ? 'border-brand-500 bg-brand-50' : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <input
                  type={isMultiAnswer(q) ? 'checkbox' : 'radio'}
                  name={`answer-${q.id}`}
                  checked={chosenOf(answers[q.id]).includes(index)}
                  onChange={() => choose(q, index)}
                  className="h-4 w-4 shrink-0 accent-brand-600"
                />
                <span className="font-medium text-slate-500">{OPTION_LETTERS[index]}.</span>
                <span className="break-words">{option}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
    </div>
  )
}

// ----- Tự luận (17/11/2026: nhiều câu, mỗi câu 1 ô trả lời) -----
// 17/11/2026: BỎ tải file bài làm – học sinh chỉ gõ câu trả lời, cần ít nhất 1 câu (lỗi hiện ở errors.text)
// work: { essay: { questionId: chữ }, files } (files: chỉ giữ file của bài nộp cũ, không tải thêm được)
// 22/11/2026: KHÔNG chặn gõ ở ANSWER_MAX ký tự – gõ quá thì ô viền đỏ + báo "Không được vượt quá 20.000 ký tự" ngay, nút Nộp bài báo lỗi
export function WrittenWork({ assignment, work, onChange, errors }) {
  const slots = essaySlots(assignment)
  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-500">Gõ câu trả lời cho từng câu (trả lời ít nhất 1 câu).</p>
      {slots.map((q, index) => (
        <div key={q.id} className="rounded-lg border border-slate-200 p-4">
          {q.text ? (
            <p className="mb-2 text-sm font-medium whitespace-pre-line">Câu {index + 1}. {q.text}</p>
          ) : (
            <p className="mb-2 text-sm font-medium">Câu trả lời</p>
          )}
          <TextArea
            rows={slots.length > 1 ? 4 : 8}
            value={work.essay[q.id] || ''}
            onChange={(e) => onChange({ ...work, essay: { ...work.essay, [q.id]: e.target.value } })}
            placeholder="Nhập câu trả lời của bạn"
            aria-label={q.text ? `Trả lời câu ${index + 1}` : 'Câu trả lời'}
            error={isAnswerTooLong(work.essay[q.id])}
          />
          {/* Đếm ký tự; vượt giới hạn thì báo đỏ ngay khi gõ */}
          <div className="mt-1 flex items-start justify-between gap-2 text-xs">
            <span className="text-red-600">{isAnswerTooLong(work.essay[q.id]) ? ANSWER_TOO_LONG : ''}</span>
            <span className={`shrink-0 tabular-nums ${isAnswerTooLong(work.essay[q.id]) ? 'text-red-600' : 'text-slate-400'}`}>
              {(work.essay[q.id] || '').length.toLocaleString('vi-VN')}/{ANSWER_MAX.toLocaleString('vi-VN')}
            </span>
          </div>
        </div>
      ))}
      {errors.text && <p className="text-sm text-red-600">{errors.text}</p>}
    </div>
  )
}
