// Hộp thoại "Tạo bằng AI" trong form bài tập (UC9 – 9.2 Đề xuất bài tập bằng AI) – MÔ PHỎNG.
// Rút gọn 13/10/2026 – chỉ còn 2 màn hình, bớt thao tác:
//   1. Yêu cầu: chọn tài liệu (PDF, DOCX, TXT, ≤ 20 MB) + mức độ (chọn sẵn) + số câu (trắc nghiệm) -> "Đề xuất".
//      Hệ thống tự phân tích tài liệu và ra câu hỏi trên TOÀN BỘ nội dung (không còn bước "Phân tích tài liệu" và "Chọn phần").
//   2. Kết quả: tick câu muốn lấy -> CHỈ 1 nút "Thêm vào bài" (26/10/2026 – bỏ "Quay lại", "Bỏ qua", "Tạo lại" / "Tiếp tục đề xuất";
//      muốn thoát thì bấm X, đã có kết quả thì hỏi lại). Muốn đề xuất thêm: bấm lại "Tạo bằng AI" (tài liệu đã chọn được nhớ).
// AI KHÔNG tự giao bài: câu được thêm vào form, gia sư tự sửa rồi lưu.
// Props:
//   type          : loại bài đang chọn trong form
//   classItem     : lớp đang chọn (lấy môn học để "phân tích" tài liệu)
//   reference     : kết quả getLearningReference (tham khảo kết quả học tập; null = không có lớp nên không hiện); referenceLabel: 'Cả lớp (3 học sinh)'...
//   analysis      : tài liệu đã phân tích lần trước trong cùng form { fileName, doc } (có thể null)
//   onAnalyzed    : lưu lại tài liệu vừa phân tích cho lần mở sau
//   onAdd(result) : thêm đề xuất vào form; onClose: đóng hộp thoại
// 17/11/2026: Tự luận cũng đề xuất NHIỀU CÂU như trắc nghiệm (tick câu muốn lấy -> thêm thành câu mới, không thay câu cũ).
import { useRef, useState } from 'react'
import { Upload, FileText, Check, Sparkles } from 'lucide-react'
import { wait } from '../../utils/auth'
import { formatFileSize } from '../../utils/sessions'
import { ASSIGNMENT_TYPES, OPTION_LETTERS, correctOf } from '../../utils/assignments'
import {
  AI_LEVELS, AI_COUNT_MIN, AI_COUNT_MAX, AI_COUNT_DEFAULT, AI_DOC_ACCEPT,
  checkAiDocument, analyzeDocument, generateSuggestions, toFormItem,
} from '../../utils/ai'
import Modal from '../../components/common/Modal'
import Button from '../../components/common/Button'
import Alert from '../../components/common/Alert'
import Badge from '../../components/common/Badge'
import Loading from '../../components/common/Loading'
import FormField from '../../components/common/FormField'
import TextInput from '../../components/common/TextInput'
import ConfirmDialog from '../../components/common/ConfirmDialog'


export default function AiSuggestModal({
  type, classItem, reference, referenceLabel, analysis: savedAnalysis, onAnalyzed, onAdd, onClose,
}) {
  const inputRef = useRef(null)
  const unit = 'câu'

  // Tài liệu đã phân tích lần trước trong cùng form -> dùng lại, không phải tải lại
  // (mô phỏng: hệ thống đoán môn từ tên tệp – utils/ai.js analyzeDocument)
  const [analysis, setAnalysis] = useState(savedAnalysis || null)
  const [step, setStep] = useState('form') // 'form' (chọn tài liệu + yêu cầu) | 'result'

  // Màn hình yêu cầu: tài liệu + mức độ + số câu, tất cả trên 1 màn hình
  const [file, setFile] = useState(null)
  // Mức độ chọn sẵn: theo gợi ý từ kết quả học tập nếu có, không thì Trung bình
  const [level, setLevel] = useState(reference?.suggestion || 'medium')
  const [count, setCount] = useState(String(AI_COUNT_DEFAULT))
  const [errors, setErrors] = useState({})
  const [generating, setGenerating] = useState(false)

  // Kết quả
  const [result, setResult] = useState(null) // { items, note }
  const [checked, setChecked] = useState([]) // bankId các câu đang tick
  const [addError, setAddError] = useState('')
  const [confirm, setConfirm] = useState(null) // 'skip' | null

  // ----- Chọn tài liệu -----
  function handleFileChange(e) {
    const picked = e.target.files[0]
    e.target.value = ''
    if (!picked) return
    const message = checkAiDocument(picked)
    setErrors({ ...errors, file: message })
    setFile(message ? null : picked)
    if (!message) setAnalysis(null) // chọn tài liệu mới -> phân tích lại khi bấm "Đề xuất"
  }

  // Đổi tài liệu: bỏ tài liệu đang dùng để chọn tệp khác
  function changeDocument() {
    setAnalysis(null)
    setFile(null)
    setErrors({ ...errors, file: '' })
  }

  function validateRequest() {
    const newErrors = {}
    if (!analysis && !file) newErrors.file = 'Vui lòng chọn tài liệu.'
    if (!level) newErrors.level = 'Vui lòng chọn mức độ.'
    const number = Number(count)
    if ((!/^\d+$/.test(count.trim()) || number < AI_COUNT_MIN || number > AI_COUNT_MAX)) {
      newErrors.count = `Số ${unit} phải từ ${AI_COUNT_MIN} đến ${AI_COUNT_MAX}.`
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // Phân tích tài liệu (nếu chưa) rồi đề xuất trên TOÀN BỘ nội dung tài liệu – 1 lần bấm.
  // exclude: bankId của lần đề xuất vừa rồi ("Tạo lại" tránh trùng)
  async function suggest(exclude = []) {
    setGenerating(true)
    await wait(2500)
    let current = analysis
    if (!current) {
      const doc = analyzeDocument(file.name)
      if (!doc) {
        setGenerating(false)
        setErrors({ file: 'Chưa hỗ trợ tài liệu này.' })
        setStep('form')
        return
      }
      current = { fileName: file.name, doc }
      setAnalysis(current)
      onAnalyzed(current)
    }
    const generated = generateSuggestions({ type, sections: current.doc.sections, level, count: Number(count), exclude })
    setGenerating(false)
    setResult(generated)
    setChecked(generated.items.map((x) => x.bankId))
    setAddError('')
    setStep('result')
  }

  function handleSuggest() {
    if (validateRequest()) suggest()
  }

  // ----- Kết quả -----
  function toggleChecked(bankId) {
    setChecked(checked.includes(bankId) ? checked.filter((x) => x !== bankId) : [...checked, bankId])
    setAddError('')
  }

  // Gửi đề xuất về form
  function addToForm() {
    const picked = result.items.filter((x) => checked.includes(x.bankId))
    onAdd({
      items: picked.map((x) => toFormItem(type, x)),
      level,
      aiSource: {
        fileName: analysis.fileName,
        docTitle: analysis.doc.title,
        sectionTitles: analysis.doc.sections.map((s) => s.title),
        level,
      },
    })
  }

  function handleAdd() {
    if (checked.length === 0) {
      setAddError(`Vui lòng chọn ít nhất 1 ${unit}.`)
      return
    }
    addToForm()
  }

  // Bỏ qua: đã có kết quả thì hỏi lại
  function handleSkip() {
    if (step === 'result' && result) setConfirm('skip')
    else onClose()
  }

  // ----- Nút ở chân hộp thoại -----
  const busy = generating
  const footer =
    step === 'form' ? (
      <Button onClick={handleSuggest} loading={generating}>
        <Sparkles size={16} /> Đề xuất
      </Button>
    ) : (
      <>
        <Button onClick={handleAdd} disabled={busy}>Thêm vào bài</Button>
      </>
    )

  return (
    <>
      <Modal open size="lg" fullScreenMobile title="✨ Tạo bằng AI" onClose={busy ? () => {} : handleSkip} footer={footer}>
        <p className="mb-4 text-sm text-slate-500">
          Loại bài: <strong className="text-ink">{ASSIGNMENT_TYPES[type].label}</strong>
          {classItem && <> · Lớp {classItem.name}</>}
        </p>

        {generating && <Loading text="AI đang đọc tài liệu và tạo câu hỏi..." />}

        {/* ----- CHỌN TÀI LIỆU + YÊU CẦU (1 màn hình) ----- */}
        {step === 'form' && !generating && (
          <div className="space-y-4">
            {/* Tài liệu */}
            <FormField label="Tài liệu bài giảng" htmlFor="ai-file" required error={errors.file}>
              <input id="ai-file" ref={inputRef} type="file" accept={AI_DOC_ACCEPT} className="hidden" onChange={handleFileChange} />
              {analysis ? (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm">
                  <span className="min-w-0 break-words">
                    <strong>{analysis.fileName}</strong> – {analysis.doc.title}
                  </span>
                  <button type="button" onClick={changeDocument} className="font-medium text-brand-700 hover:underline">
                    Đổi tài liệu
                  </button>
                </div>
              ) : file ? (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 px-3 py-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <FileText size={18} className="shrink-0 text-slate-400" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{file.name}</p>
                      <p className="text-xs text-slate-500">{formatFileSize(file.size)}</p>
                    </div>
                  </div>
                  <Button variant="ghost" className="px-2.5 py-1.5" onClick={() => inputRef.current.click()}>
                    Chọn file khác
                  </Button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => inputRef.current.click()}
                  className="flex w-full flex-col items-center gap-1.5 rounded-xl border-2 border-dashed border-slate-300 px-4 py-5 text-sm text-slate-500 hover:border-brand-500 hover:bg-brand-50"
                >
                  <Upload size={22} />
                  <span className="font-medium text-ink">Chọn tài liệu</span>
                  <span className="text-xs">PDF, DOCX, TXT, tối đa 20 MB.</span>
                </button>
              )}
            </FormField>

            <FormField label="Mức độ" htmlFor={`ai-level-${level}`} required error={errors.level}>
              <div className="grid grid-cols-3 gap-2">
                {Object.entries(AI_LEVELS).map(([value, label]) => (
                  <label
                    key={value}
                    className={`flex cursor-pointer items-center justify-center rounded-lg border px-3 py-2 text-sm font-medium ${
                      level === value ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      id={`ai-level-${value}`}
                      type="radio"
                      name="ai-level"
                      className="sr-only"
                      checked={level === value}
                      onChange={() => {
                        setLevel(value)
                        setErrors({ ...errors, level: '' })
                      }}
                    />
                    {label}
                  </label>
                ))}
              </div>
            </FormField>

            <FormField label="Số câu" htmlFor="ai-count" required error={errors.count} hint={`Từ ${AI_COUNT_MIN} đến ${AI_COUNT_MAX}.`}>
                <TextInput
                  id="ai-count"
                  type="number"
                  inputMode="numeric"
                  min={AI_COUNT_MIN}
                  max={AI_COUNT_MAX}
                  value={count}
                  onChange={(e) => {
                    setCount(e.target.value)
                    setErrors({ ...errors, count: '' })
                  }}
                  error={errors.count}
                  className="max-w-[8rem]"
                />
              </FormField>

            {/* Tham khảo kết quả học tập (chỉ khi bài thuộc 1 lớp): mức độ đã chọn sẵn theo gợi ý */}
            {reference && (
              <div className="rounded-lg border border-sky-200 bg-sky-50 p-3 text-sm text-sky-900">
                <p className="font-medium">Tham khảo kết quả học tập – {referenceLabel}</p>
                {reference.average === null ? (
                  <p className="mt-1">Chưa đủ dữ liệu (chưa có bài nào được chấm điểm).</p>
                ) : (
                  <p className="mt-1">
                    Điểm trung bình {reference.items.length} bài gần nhất: <strong>{reference.average}/10</strong> · Gợi ý mức độ:{' '}
                    <strong>{AI_LEVELS[reference.suggestion]}</strong> (đã chọn sẵn).
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* ----- KẾT QUẢ ----- */}
        {step === 'result' && result && !generating && (
          <div className="space-y-3">
            {result.note && <Alert type="warning">{result.note}</Alert>}
            <p className="text-sm text-slate-600">
              Tài liệu: <strong className="text-ink">{analysis.fileName}</strong> · Mức độ: <strong className="text-ink">{AI_LEVELS[level]}</strong>
 · Đã chọn {checked.length}/{result.items.length} {unit}
            </p>

            {result.items.length === 0 && <p className="text-sm text-slate-500">Không tìm được {unit} phù hợp.</p>}

            {/* Trắc nghiệm */}
            {type === 'quiz' &&
              result.items.map((item, index) => (
                <label key={item.bankId} className={`flex cursor-pointer gap-3 rounded-lg border p-3 ${checked.includes(item.bankId) ? 'border-brand-300 bg-brand-50/40' : 'border-slate-200'}`}>
                  <input
                    type="checkbox"
                    checked={checked.includes(item.bankId)}
                    onChange={() => toggleChecked(item.bankId)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-brand-600"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">Câu {index + 1}. {item.data.text}</p>
                    <ul className="mt-1 space-y-0.5 text-sm">
                      {item.data.options.map((option, i) => (
                        <li key={i} className={correctOf(item.data).includes(i) ? 'font-medium text-brand-700' : 'text-slate-600'}>
                          {OPTION_LETTERS[i]}. {option} {correctOf(item.data).includes(i) && <Check size={14} className="inline" />}
                        </li>
                      ))}
                    </ul>
                    <SuggestionTags item={item} level={level} />
                  </div>
                </label>
              ))}

            {/* Tự luận: nhiều câu, tick câu muốn lấy */}
            {type === 'essay' &&
              result.items.map((item, index) => (
                <label key={item.bankId} className={`flex cursor-pointer gap-3 rounded-lg border p-3 ${checked.includes(item.bankId) ? 'border-brand-300 bg-brand-50/40' : 'border-slate-200'}`}>
                  <input
                    type="checkbox"
                    checked={checked.includes(item.bankId)}
                    onChange={() => toggleChecked(item.bankId)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-brand-600"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm whitespace-pre-line"><span className="font-medium">Câu {index + 1}.</span> {item.data}</p>
                    <SuggestionTags item={item} level={level} />
                  </div>
                </label>
              ))}
            {addError && <p className="text-sm text-red-600">{addError}</p>}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={confirm === 'skip'}
        title="Bỏ qua đề xuất"
        message="Bỏ đề xuất này?"
        confirmText="Bỏ đề xuất"
        danger
        onConfirm={onClose}
        onCancel={() => setConfirm(null)}
      />
    </>
  )
}

// Nhãn phần và mức độ của 1 câu đề xuất (mức độ khác mức đã chọn -> tô vàng để gia sư biết)
function SuggestionTags({ item, level }) {
  return (
    <div className="mt-2 flex flex-wrap gap-1">
      <Badge color="gray">{item.sectionTitle}</Badge>
      <Badge color={item.level === level ? 'blue' : 'yellow'}>{AI_LEVELS[item.level]}</Badge>
    </div>
  )
}
