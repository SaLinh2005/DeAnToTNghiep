// Phần nhập nội dung theo loại bài trong form Tạo / Sửa bài tập:
// - QuizEditor: câu hỏi trắc nghiệm, mỗi câu 2-8 đáp án, tick ≥ 1 đáp án đúng (21/11/2026: được nhiều đáp án đúng)
// - EssayEditor: câu hỏi tự luận; bật "Chấm tự động" thì mỗi câu có thêm ô Đáp án
// - PointsSummary: tổng điểm các câu + nút "Chia đều 10 điểm"
// 20/11/2026: MỖI CÂU CÓ Ô ĐIỂM (tổng các câu = 10). Gia sư chưa sửa ô điểm nào -> hệ thống tự chia đều khi thêm / xóa câu.
// onChange(list, { pointsEdited }) – pointsEdited = true khi gia sư vừa sửa ô điểm (form cha thôi tự chia đều).
// disabled = true: khóa, chỉ xem.
// Câu hỏi / đáp án để trống tự bỏ qua khi lưu (xem cleanQuestions trong utils/assignments.js).
// Câu hỏi lấy từ "Tạo bằng AI" (ai: true) có nhãn nhỏ "AI" – chỉ gia sư thấy trong form.
import { Plus, Trash2, X } from 'lucide-react'
import {
  newQuestion, MIN_OPTIONS, MAX_OPTIONS, QUESTION_MAX, OPTION_MAX, OPTION_LETTERS, QUESTIONS_MAX,
  newEssayQuestion, PROMPT_MAX, ANSWER_MAX, ESSAY_KEYS_MAX, formPointsTotal, formatPoints, TOTAL_POINTS, correctOf,
} from '../../utils/assignments'
import Button from '../../components/common/Button'
import TextInput from '../../components/common/TextInput'
import TextArea from '../../components/common/TextArea'


// Nhãn nhỏ "AI" cạnh câu hỏi / thẻ / đề bài do AI đề xuất
export function AiTag() {
  return (
    <span className="ml-1.5 inline-flex rounded bg-violet-100 px-1.5 py-0.5 text-[10px] leading-none font-semibold text-violet-700" title="Do AI đề xuất">
      AI
    </span>
  )
}

// Ô điểm của 1 câu (cạnh tiêu đề "Câu n")
function PointsInput({ value, onChange, disabled, index }) {
  return (
    <label className="flex items-center gap-1.5 text-sm text-slate-500">
      Điểm
      <TextInput
        inputMode="decimal"
        maxLength={5}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="w-20 py-1 text-right"
        aria-label={`Điểm câu ${index + 1}`}
      />
    </label>
  )
}

// Tổng điểm các câu + nút "Chia đều 10 điểm" (đặt dưới danh sách câu hỏi)
export function PointsSummary({ questions, error, onSplit, disabled }) {
  const total = formPointsTotal(questions)
  const ok = total === TOTAL_POINTS
  return (
    <div className={`flex flex-wrap items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm ${ok ? 'bg-slate-50' : 'bg-red-50'}`}>
      <span className={ok ? 'text-slate-600' : 'text-red-700'}>
        Tổng điểm: <strong>{formatPoints(total)}</strong>/10{!ok && ' – tổng điểm các câu phải bằng 10'}
      </span>
      {!disabled && (
        <button type="button" onClick={onSplit} className="text-sm font-medium text-brand-700 hover:underline">
          Chia đều 10 điểm
        </button>
      )}
      {error && <p className="w-full text-sm text-red-600">{error}</p>}
    </div>
  )
}

// ----- Tự luận nhiều câu (17/11/2026) -----
// Mỗi câu 1 ô nhập đề + ô điểm; bật Chấm tự động (autoGrade) thì thêm các ô Đáp án (1–5 đáp án được chấp nhận – 21/11/2026).
// Câu để trống tự bỏ qua khi lưu. Tối đa 100 câu.
export function EssayEditor({ questions, onChange, autoGrade, errors = {} }) {
  function update(id, changes, pointsEdited = false) {
    onChange(questions.map((q) => (q.id === id ? { ...q, ...changes } : q)), { pointsEdited })
  }

  return (
    <div className="space-y-4">
      {questions.map((q, index) => (
        <div key={q.id} className={`rounded-lg border p-4 ${errors[q.id] ? 'border-red-300' : 'border-slate-200'}`}>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold">
              Câu {index + 1}
              {q.ai && <AiTag />}
            </p>
            <div className="flex items-center gap-2">
              <PointsInput index={index} value={q.points} onChange={(points) => update(q.id, { points }, true)} />
              {/* Còn 1 câu thì không xóa (để trống là được) */}
              {questions.length > 1 && (
                <button
                  type="button"
                  onClick={() => onChange(questions.filter((x) => x.id !== q.id))}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-sm text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={14} /> Xóa câu
                </button>
              )}
            </div>
          </div>
          <TextArea
            rows={3}
            maxLength={PROMPT_MAX}
            value={q.text}
            onChange={(e) => update(q.id, { text: e.target.value })}
            placeholder="Nội dung câu hỏi"
            aria-label={`Nội dung câu ${index + 1}`}
          />
          {/* Chấm tự động: đáp án để so với câu trả lời của học sinh */}
          {autoGrade && (
            <EssayKeys
              keys={q.answers?.length ? q.answers : ['']}
              index={index}
              onChange={(answers) => update(q.id, { answers })}
            />
          )}
          {errors[q.id] && <p className="mt-2 text-sm text-red-600">{errors[q.id]}</p>}
        </div>
      ))}
      {questions.length < QUESTIONS_MAX ? (
        <Button variant="secondary" onClick={() => onChange([...questions, newEssayQuestion()])}>
          <Plus size={16} /> Thêm câu hỏi
        </Button>
      ) : (
        <p className="text-xs text-slate-500">Đã đủ {QUESTIONS_MAX} câu hỏi (tối đa).</p>
      )}
    </div>
  )
}

// Các ô đáp án của 1 câu tự luận chấm tự động: học sinh trả lời giống 1 trong các đáp án là đúng.
// "Thêm đáp án" (tối đa ESSAY_KEYS_MAX), nút X xóa ô (còn 1 ô thì không xóa); ô trống tự bỏ khi lưu.
function EssayKeys({ keys, index, onChange }) {
  return (
    <div className="mt-3">
      <p className="mb-1.5 text-xs text-slate-500">
        Đáp án – câu trả lời giống 1 trong các đáp án (không phân biệt chữ hoa / thường, khoảng trắng thừa, dấu câu ở cuối) được đủ điểm câu
      </p>
      <div className="space-y-2">
        {keys.map((key, k) => (
          <div key={k} className="flex items-center gap-2">
            <TextInput
              maxLength={ANSWER_MAX}
              value={key}
              onChange={(e) => onChange(keys.map((x, i) => (i === k ? e.target.value : x)))}
              placeholder={k === 0 ? 'vd: Hà Nội' : 'Cách viết khác, vd: Ha Noi'}
              aria-label={`Đáp án ${k + 1} của câu ${index + 1}`}
            />
            {keys.length > 1 && (
              <button
                type="button"
                onClick={() => onChange(keys.filter((_, i) => i !== k))}
                className="shrink-0 rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
                aria-label={`Xóa đáp án ${k + 1}`}
              >
                <X size={16} />
              </button>
            )}
          </div>
        ))}
      </div>
      {keys.length < ESSAY_KEYS_MAX && (
        <button
          type="button"
          onClick={() => onChange([...keys, ''])}
          className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:underline"
        >
          <Plus size={14} /> Thêm đáp án
        </button>
      )}
    </div>
  )
}

// ----- Trắc nghiệm -----
export function QuizEditor({ questions, onChange, errors = {}, disabled }) {
  // Sửa 1 câu hỏi
  function updateQuestion(id, changes, pointsEdited = false) {
    onChange(questions.map((q) => (q.id === id ? { ...q, ...changes } : q)), { pointsEdited })
  }

  function updateOption(question, index, value) {
    const options = question.options.map((o, i) => (i === index ? value : o))
    updateQuestion(question.id, { options })
  }

  // Tick / bỏ tick 1 đáp án đúng (lưu correctIndexes; câu cũ correctIndex được đổi sang luôn)
  function toggleCorrect(question, index) {
    const current = correctOf(question)
    const correctIndexes = current.includes(index) ? current.filter((i) => i !== index) : [...current, index].sort((a, b) => a - b)
    updateQuestion(question.id, { correctIndexes, correctIndex: undefined })
  }

  // Xóa 1 đáp án: đáp án đúng bị xóa -> bỏ khỏi danh sách đúng; đáp án đúng nằm sau -> lùi vị trí
  function removeOption(question, index) {
    const options = question.options.filter((_, i) => i !== index)
    const correctIndexes = correctOf(question)
      .filter((i) => i !== index)
      .map((i) => (i > index ? i - 1 : i))
    updateQuestion(question.id, { options, correctIndexes, correctIndex: undefined })
  }

  return (
    <div className="space-y-4">
      {questions.map((q, qIndex) => (
        <div key={q.id} className={`rounded-lg border p-4 ${errors[q.id] ? 'border-red-300' : 'border-slate-200'}`}>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold">
              Câu {qIndex + 1}
              {q.ai && <AiTag />}
            </p>
            <div className="flex items-center gap-2">
              <PointsInput index={qIndex} value={q.points} disabled={disabled} onChange={(points) => updateQuestion(q.id, { points }, true)} />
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
          <p className="mt-3 mb-1.5 text-xs text-slate-500">Đáp án (tick ô ở các đáp án đúng – được tick nhiều)</p>
          <div className="space-y-2">
            {q.options.map((option, index) => (
              <div key={index} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={correctOf(q).includes(index)}
                  onChange={() => toggleCorrect(q, index)}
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
          {/* Nút thêm đáp án ẩn khi đã đủ 8 đáp án */}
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
      {/* Tối đa 100 câu hỏi */}
      {!disabled && questions.length < QUESTIONS_MAX && (
        <Button variant="secondary" onClick={() => onChange([...questions, newQuestion()])}>
          <Plus size={16} /> Thêm câu hỏi
        </Button>
      )}
      {questions.length >= QUESTIONS_MAX && <p className="text-xs text-slate-500">Đã đủ {QUESTIONS_MAX} câu hỏi (tối đa).</p>}
    </div>
  )
}
