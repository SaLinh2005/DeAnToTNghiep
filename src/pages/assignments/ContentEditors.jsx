// Phần nhập nội dung theo loại bài trong form Tạo / Sửa bài tập:
// - QuizEditor: câu hỏi trắc nghiệm, mỗi câu 2-4 đáp án, chọn đúng 1 đáp án đúng
// - FlashcardEditor: bộ thẻ mặt trước / mặt sau
// disabled = true: bài đã có bài nộp -> khóa, chỉ xem.
// Câu hỏi / đáp án / thẻ để trống tự bỏ qua khi lưu (xem cleanQuestions, cleanCards trong utils/assignments.js).
// Câu / thẻ lấy từ "Tạo bằng AI" (ai: true) có nhãn nhỏ "AI" – chỉ gia sư thấy trong form.
import { Plus, Trash2, X } from 'lucide-react'
import {
  newQuestion, newCard, MIN_OPTIONS, MAX_OPTIONS, QUESTION_MAX, OPTION_MAX, CARD_MAX,
} from '../../utils/assignments'
import Button from '../../components/common/Button'
import TextInput from '../../components/common/TextInput'
import TextArea from '../../components/common/TextArea'

const OPTION_LETTERS = ['A', 'B', 'C', 'D']

// Nhãn nhỏ "AI" cạnh câu hỏi / thẻ / đề bài do AI đề xuất
export function AiTag() {
  return (
    <span className="ml-1.5 inline-flex rounded bg-violet-100 px-1.5 py-0.5 text-[10px] leading-none font-semibold text-violet-700" title="Do AI đề xuất">
      AI
    </span>
  )
}

// ----- Trắc nghiệm -----
export function QuizEditor({ questions, onChange, errors = {}, disabled }) {
  // Sửa 1 câu hỏi
  function updateQuestion(id, changes) {
    onChange(questions.map((q) => (q.id === id ? { ...q, ...changes } : q)))
  }

  function updateOption(question, index, value) {
    const options = question.options.map((o, i) => (i === index ? value : o))
    updateQuestion(question.id, { options })
  }

  // Xóa 1 đáp án: đáp án đúng bị xóa -> bỏ chọn; đáp án đúng nằm sau -> lùi vị trí
  function removeOption(question, index) {
    const options = question.options.filter((_, i) => i !== index)
    let correctIndex = question.correctIndex
    if (correctIndex === index) correctIndex = null
    else if (correctIndex !== null && correctIndex > index) correctIndex -= 1
    updateQuestion(question.id, { options, correctIndex })
  }

  return (
    <div className="space-y-4">
      {!disabled && <p className="text-xs text-slate-500">Câu hỏi hoặc đáp án để trống sẽ tự bỏ qua khi lưu.</p>}
      {questions.map((q, qIndex) => (
        <div key={q.id} className={`rounded-lg border p-4 ${errors[q.id] ? 'border-red-300' : 'border-slate-200'}`}>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-semibold">
              Câu {qIndex + 1}
              {q.ai && <AiTag />}
            </p>
            {!disabled && (
              <button
                type="button"
                onClick={() => onChange(questions.filter((x) => x.id !== q.id))}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-sm text-red-600 hover:bg-red-50"
              >
                <Trash2 size={14} /> Xóa câu
              </button>
            )}
          </div>
          <TextArea
            rows={2}
            maxLength={QUESTION_MAX}
            value={q.text}
            onChange={(e) => updateQuestion(q.id, { text: e.target.value })}
            placeholder="Nội dung câu hỏi"
            aria-label={`Nội dung câu ${qIndex + 1}`}
            disabled={disabled}
          />
          <p className="mt-3 mb-1.5 text-xs text-slate-500">Đáp án (chọn nút tròn ở đáp án đúng)</p>
          <div className="space-y-2">
            {q.options.map((option, index) => (
              <div key={index} className="flex items-center gap-2">
                <input
                  type="radio"
                  name={`correct-${q.id}`}
                  checked={q.correctIndex === index}
                  onChange={() => updateQuestion(q.id, { correctIndex: index })}
                  disabled={disabled}
                  className="h-4 w-4 shrink-0 accent-brand-600"
                  aria-label={`Đáp án ${OPTION_LETTERS[index]} là đáp án đúng`}
                />
                <span className="w-4 shrink-0 text-sm font-medium text-slate-500">{OPTION_LETTERS[index]}</span>
                <TextInput
                  maxLength={OPTION_MAX}
                  value={option}
                  onChange={(e) => updateOption(q, index, e.target.value)}
                  placeholder={`Đáp án ${OPTION_LETTERS[index]}`}
                  disabled={disabled}
                />
                {!disabled && q.options.length > MIN_OPTIONS && (
                  <button
                    type="button"
                    onClick={() => removeOption(q, index)}
                    className="shrink-0 rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-red-600"
                    aria-label={`Xóa đáp án ${OPTION_LETTERS[index]}`}
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            ))}
          </div>
          {/* Nút thêm đáp án ẩn khi đã đủ 4 đáp án */}
          {!disabled && q.options.length < MAX_OPTIONS && (
            <button
              type="button"
              onClick={() => updateQuestion(q.id, { options: [...q.options, ''] })}
              className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:underline"
            >
              <Plus size={14} /> Thêm đáp án
            </button>
          )}
          {errors[q.id] && <p className="mt-2 text-sm text-red-600">{errors[q.id]}</p>}
        </div>
      ))}
      {!disabled && (
        <Button variant="secondary" onClick={() => onChange([...questions, newQuestion()])}>
          <Plus size={16} /> Thêm câu hỏi
        </Button>
      )}
    </div>
  )
}

// ----- Flashcard -----
export function FlashcardEditor({ cards, onChange, errors = {}, disabled }) {
  function updateCard(id, changes) {
    onChange(cards.map((c) => (c.id === id ? { ...c, ...changes } : c)))
  }

  return (
    <div className="space-y-3">
      {!disabled && <p className="text-xs text-slate-500">Thẻ để trống (hoặc thiếu 1 mặt) sẽ tự bỏ qua khi lưu.</p>}
      {cards.map((card, index) => (
        <div key={card.id} className={`rounded-lg border p-3 ${errors[card.id] ? 'border-red-300' : 'border-slate-200'}`}>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-semibold">
              Thẻ {index + 1}
              {card.ai && <AiTag />}
            </p>
            {!disabled && (
              <button
                type="button"
                onClick={() => onChange(cards.filter((c) => c.id !== card.id))}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-red-600"
                aria-label={`Xóa thẻ ${index + 1}`}
              >
                <X size={16} />
              </button>
            )}
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <TextInput
              maxLength={CARD_MAX}
              value={card.front}
              onChange={(e) => updateCard(card.id, { front: e.target.value })}
              placeholder="Mặt trước (vd: curriculum)"
              aria-label={`Mặt trước thẻ ${index + 1}`}
              disabled={disabled}
            />
            <TextInput
              maxLength={CARD_MAX}
              value={card.back}
              onChange={(e) => updateCard(card.id, { back: e.target.value })}
              placeholder="Mặt sau (vd: chương trình học)"
              aria-label={`Mặt sau thẻ ${index + 1}`}
              disabled={disabled}
            />
          </div>
          {errors[card.id] && <p className="mt-2 text-sm text-red-600">{errors[card.id]}</p>}
        </div>
      ))}
      {!disabled && (
        <Button variant="secondary" onClick={() => onChange([...cards, newCard()])}>
          <Plus size={16} /> Thêm thẻ
        </Button>
      )}
    </div>
  )
}
