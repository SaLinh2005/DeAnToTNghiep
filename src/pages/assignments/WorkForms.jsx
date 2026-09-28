// Giao diện làm bài của học sinh (UC10), mỗi loại bài 1 giao diện:
// - QuizWork: chọn 1 đáp án cho từng câu
// - FlashcardWork: bấm để lật thẻ, Trước / Sau, đánh dấu Đã thuộc / Chưa thuộc, thanh tiến độ
// - WrittenWork: Tự luận (ô trả lời + file không bắt buộc) và Nộp bằng file (file bắt buộc)
import { useState } from 'react'
import { ChevronLeft, ChevronRight, RotateCw, Check, X } from 'lucide-react'
import { ANSWER_MAX } from '../../utils/assignments'
import Button from '../../components/common/Button'
import FormField from '../../components/common/FormField'
import TextArea from '../../components/common/TextArea'
import FileAttachments from './FileAttachments'

const OPTION_LETTERS = ['A', 'B', 'C', 'D']

// ----- Trắc nghiệm -----
// answers: { questionId: vị trí đáp án đã chọn }
export function QuizWork({ assignment, answers, onChange }) {
  const questions = assignment.content.questions
  const answered = questions.filter((q) => answers[q.id] !== undefined).length

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-500">Đã làm {answered}/{questions.length} câu</p>
      {questions.map((q, qIndex) => (
        <fieldset key={q.id} className="rounded-lg border border-slate-200 p-4">
          <legend className="sr-only">Câu {qIndex + 1}</legend>
          <p className="text-sm font-medium whitespace-pre-line">Câu {qIndex + 1}. {q.text}</p>
          <div className="mt-3 space-y-2">
            {q.options.map((option, index) => (
              <label
                key={index}
                className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-sm ${
                  answers[q.id] === index ? 'border-brand-500 bg-brand-50' : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name={`answer-${q.id}`}
                  checked={answers[q.id] === index}
                  onChange={() => onChange({ ...answers, [q.id]: index })}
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

// ----- Flashcard -----
// marks: { cardId: true (Đã thuộc) | false (Chưa thuộc) }
export function FlashcardWork({ assignment, marks, onChange }) {
  const cards = assignment.content.cards
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)

  const card = cards[index]
  const markedCount = Object.keys(marks).length
  const knownCount = Object.values(marks).filter(Boolean).length
  const percent = Math.round((markedCount / cards.length) * 100)

  function goTo(newIndex) {
    setIndex(newIndex)
    setFlipped(false)
  }

  // Đánh dấu rồi tự chuyển sang thẻ sau
  function mark(value) {
    onChange({ ...marks, [card.id]: value })
    if (index < cards.length - 1) goTo(index + 1)
  }

  return (
    <div className="space-y-4">
      {/* Thanh tiến độ */}
      <div>
        <div className="mb-1 flex justify-between text-xs text-slate-500">
          <span>Đã đánh dấu {markedCount}/{cards.length} thẻ</span>
          <span>Đã thuộc {knownCount}</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-brand-600 transition-all" style={{ width: `${percent}%` }} />
        </div>
      </div>

      {/* Thẻ: bấm để lật */}
      <button
        type="button"
        onClick={() => setFlipped(!flipped)}
        className={`flex min-h-48 w-full flex-col items-center justify-center rounded-2xl border-2 p-6 text-center transition-colors ${
          flipped ? 'border-chalk-500 bg-chalk-100' : 'border-brand-200 bg-white hover:bg-brand-50'
        }`}
        aria-label={flipped ? 'Mặt sau – bấm để xem mặt trước' : 'Mặt trước – bấm để lật thẻ'}
      >
        <span className="mb-2 text-xs text-slate-400">
          Thẻ {index + 1}/{cards.length} · {flipped ? 'Mặt sau' : 'Mặt trước'}
        </span>
        <span className="text-xl font-semibold break-words sm:text-2xl">{flipped ? card.back : card.front}</span>
        <span className="mt-4 inline-flex items-center gap-1 text-xs text-slate-500">
          <RotateCw size={14} /> Bấm để lật thẻ
        </span>
      </button>

      {/* Đánh dấu thẻ đang xem */}
      <div className="grid grid-cols-2 gap-2">
        <Button variant={marks[card.id] === false ? 'danger' : 'secondary'} onClick={() => mark(false)}>
          <X size={16} /> Chưa thuộc
        </Button>
        <Button variant={marks[card.id] === true ? 'primary' : 'secondary'} onClick={() => mark(true)}>
          <Check size={16} /> Đã thuộc
        </Button>
      </div>

      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => goTo(index - 1)} disabled={index === 0}>
          <ChevronLeft size={16} /> Trước
        </Button>
        <Button variant="ghost" onClick={() => goTo(index + 1)} disabled={index === cards.length - 1}>
          Sau <ChevronRight size={16} />
        </Button>
      </div>
    </div>
  )
}

// ----- Tự luận / Nộp bằng file -----
// work: { text, files }
export function WrittenWork({ assignment, work, onChange, errors }) {
  const isEssay = assignment.type === 'essay'
  return (
    <div className="space-y-4">
      {isEssay && (
        <FormField label="Câu trả lời" htmlFor="answer" required error={errors.text}>
          <TextArea
            id="answer"
            rows={8}
            maxLength={ANSWER_MAX}
            value={work.text}
            onChange={(e) => onChange({ ...work, text: e.target.value })}
            error={errors.text}
            placeholder="Nhập bài làm của bạn"
          />
        </FormField>
      )}
      <div>
        <p className="mb-1.5 text-sm font-medium">
          {isEssay ? 'File đính kèm (không bắt buộc)' : 'File bài làm'}
          {!isEssay && <span className="ml-0.5 text-red-600">*</span>}
        </p>
        <FileAttachments
          files={work.files}
          onChange={(files) => onChange({ ...work, files })}
          forSubmission
          error={errors.files}
        />
      </div>
    </div>
  )
}
