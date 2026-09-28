// Hộp thoại "Tạo bằng AI" trong form Tạo / Sửa bài tập (UC9 – 9.2 Đề xuất bằng AI) – MÔ PHỎNG.
// Bước 1: tải tài liệu (PDF, DOCX, TXT, ≤ 20 MB) -> "Phân tích tài liệu"
// Bước 2: chọn phần nội dung (ít nhất 1), bấm tên phần để xem trước
// Bước 3: chọn mức độ, số câu / số thẻ (trắc nghiệm, flashcard); tham khảo kết quả học tập -> "Đề xuất"
// Kết quả: tick câu muốn lấy -> "Thêm vào bài" / "Tạo lại" / "Quay lại" / "Bỏ qua".
// AI KHÔNG tự giao bài: câu được thêm vào form, gia sư tự sửa rồi Lưu nháp / Giao bài.
// Props:
//   type          : loại bài đang chọn trong form
//   classItem     : lớp đang chọn (lấy môn học để "phân tích" tài liệu)
//   reference     : kết quả getLearningReference (tham khảo kết quả học tập); referenceLabel: 'Cả lớp (3 học sinh)'...
//   analysis      : tài liệu đã phân tích lần trước trong cùng form { subject, fileName, doc } (có thể null)
//   onAnalyzed    : lưu lại tài liệu vừa phân tích cho lần mở sau
//   currentText   : đề bài / hướng dẫn đang có trong form (Tự luận, Nộp file)
//   onAdd(result) : thêm đề xuất vào form; onClose: đóng hộp thoại
import { useRef, useState } from 'react'
import { Upload, FileText, ChevronDown, ChevronUp, Check, Sparkles } from 'lucide-react'
import { wait } from '../../utils/auth'
import { formatFileSize } from '../../utils/sessions'
import { ASSIGNMENT_TYPES } from '../../utils/assignments'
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

const STEPS = ['Tải tài liệu', 'Chọn phần', 'Yêu cầu']
const OPTION_LETTERS = ['A', 'B', 'C', 'D']

// Thanh tiến trình 3 bước
function StepBar({ current }) {
  return (
    <ol className="mb-5 grid grid-cols-3 gap-2">
      {STEPS.map((label, index) => {
        const stepNumber = index + 1
        return (
          <li key={label}>
            <div className={`h-1.5 rounded-full ${stepNumber <= current ? 'bg-brand-600' : 'bg-slate-200'}`} />
            <p className={`mt-1.5 text-xs ${stepNumber === current ? 'font-medium text-brand-700' : 'text-slate-400'}`}>
              {stepNumber}. {label}
            </p>
          </li>
        )
      })}
    </ol>
  )
}

export default function AiSuggestModal({
  type, classItem, reference, referenceLabel, analysis: savedAnalysis, onAnalyzed, currentText, onAdd, onClose,
}) {
  const inputRef = useRef(null)
  const isList = type === 'quiz' || type === 'flashcard' // loại bài có danh sách câu / thẻ
  const unit = type === 'quiz' ? 'câu' : 'thẻ'

  // Tài liệu đã phân tích lần trước (cùng môn) -> vào thẳng bước 2
  const reuse = savedAnalysis && savedAnalysis.subject === classItem.subject ? savedAnalysis : null
  const [analysis, setAnalysis] = useState(reuse)
  const [step, setStep] = useState(reuse ? 2 : 1) // 1 | 2 | 3 | 'result'

  // Bước 1
  const [file, setFile] = useState(null)
  const [fileError, setFileError] = useState('')
  const [analyzing, setAnalyzing] = useState(false)

  // Bước 2
  const [selectedIds, setSelectedIds] = useState([])
  const [previewId, setPreviewId] = useState(null)
  const [sectionError, setSectionError] = useState('')

  // Bước 3
  const [level, setLevel] = useState('')
  const [count, setCount] = useState(String(AI_COUNT_DEFAULT))
  const [errors, setErrors] = useState({})
  const [generating, setGenerating] = useState(false)

  // Kết quả
  const [result, setResult] = useState(null) // { items, note }
  const [checked, setChecked] = useState([]) // bankId các câu đang tick
  const [addError, setAddError] = useState('')
  const [confirm, setConfirm] = useState(null) // 'skip' | 'replace' | null

  const sections = analysis ? analysis.doc.sections.filter((s) => selectedIds.includes(s.id)) : []

  // ----- Bước 1: chọn tệp, phân tích -----
  function handleFileChange(e) {
    const picked = e.target.files[0]
    e.target.value = ''
    if (!picked) return
    const message = checkAiDocument(picked)
    setFileError(message)
    setFile(message ? null : picked)
  }

  async function handleAnalyze() {
    if (!file) {
      setFileError('Vui lòng chọn tài liệu.')
      return
    }
    setAnalyzing(true)
    await wait(2000)
    setAnalyzing(false)
    const doc = analyzeDocument(classItem.subject)
    if (!doc) {
      setFileError('Chưa hỗ trợ phân tích tài liệu cho môn này.')
      return
    }
    const newAnalysis = { subject: classItem.subject, fileName: file.name, doc }
    setAnalysis(newAnalysis)
    onAnalyzed(newAnalysis)
    setSelectedIds([])
    setStep(2)
  }

  // Đổi tài liệu: quay về bước 1
  function changeDocument() {
    setFile(null)
    setFileError('')
    setStep(1)
  }

  // ----- Bước 2: chọn phần -----
  function toggleSection(id) {
    setSelectedIds(selectedIds.includes(id) ? selectedIds.filter((x) => x !== id) : [...selectedIds, id])
    setSectionError('')
  }

  function goToStep3() {
    if (selectedIds.length === 0) {
      setSectionError('Vui lòng chọn ít nhất 1 phần.')
      return
    }
    setStep(3)
  }

  // ----- Bước 3: đề xuất -----
  function validateRequest() {
    const newErrors = {}
    if (!level) newErrors.level = 'Vui lòng chọn mức độ.'
    const number = Number(count)
    if (isList && (!/^\d+$/.test(count.trim()) || number < AI_COUNT_MIN || number > AI_COUNT_MAX)) {
      newErrors.count = `Số ${unit} phải từ ${AI_COUNT_MIN} đến ${AI_COUNT_MAX}.`
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // exclude: bankId của lần đề xuất vừa rồi ("Tạo lại" tránh trùng)
  async function suggest(exclude = []) {
    setGenerating(true)
    await wait(2500)
    const generated = generateSuggestions({ type, sections, level, count: Number(count), exclude })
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
      items: isList ? picked.map((x) => toFormItem(type, x)) : [],
      text: isList ? '' : result.items[0].data,
      level,
      aiSource: {
        fileName: analysis.fileName,
        docTitle: analysis.doc.title,
        sectionTitles: sections.map((s) => s.title),
        level,
      },
    })
  }

  function handleAdd() {
    if (isList && checked.length === 0) {
      setAddError(`Vui lòng chọn ít nhất 1 ${unit}.`)
      return
    }
    // Tự luận / Nộp file: ô đề bài đang có chữ -> hỏi trước khi thay
    if (!isList && currentText.trim()) {
      setConfirm('replace')
      return
    }
    addToForm()
  }

  // Bỏ qua: đã có kết quả thì hỏi lại
  function handleSkip() {
    if (step === 'result' && result) setConfirm('skip')
    else onClose()
  }

  // ----- Nút ở chân hộp thoại theo từng bước -----
  const busy = analyzing || generating
  let footer
  if (step === 1) {
    footer = (
      <>
        <Button variant="secondary" onClick={handleSkip} disabled={busy}>Bỏ qua</Button>
        <Button onClick={handleAnalyze} loading={analyzing}>Phân tích tài liệu</Button>
      </>
    )
  } else if (step === 2) {
    footer = (
      <>
        <Button variant="secondary" onClick={handleSkip}>Bỏ qua</Button>
        <Button variant="secondary" onClick={changeDocument}>Quay lại</Button>
        <Button onClick={goToStep3}>Tiếp tục</Button>
      </>
    )
  } else if (step === 3) {
    footer = (
      <>
        <Button variant="secondary" onClick={handleSkip} disabled={busy}>Bỏ qua</Button>
        <Button variant="secondary" onClick={() => setStep(2)} disabled={busy}>Quay lại</Button>
        <Button onClick={handleSuggest} loading={generating}>
          <Sparkles size={16} /> Đề xuất
        </Button>
      </>
    )
  } else {
    footer = (
      <>
        <Button variant="secondary" onClick={handleSkip} disabled={busy}>Bỏ qua</Button>
        <Button variant="secondary" onClick={() => setStep(3)} disabled={busy}>Quay lại</Button>
        <Button variant="secondary" onClick={() => suggest(result.items.map((x) => x.bankId))} loading={generating}>
          Tạo lại
        </Button>
        <Button onClick={handleAdd} disabled={busy}>Thêm vào bài</Button>
      </>
    )
  }

  return (
    <>
      <Modal open size="lg" fullScreenMobile title="✨ Tạo bằng AI" onClose={busy ? () => {} : handleSkip} footer={footer}>
        <StepBar current={step === 'result' ? 3 : step} />
        <p className="mb-4 text-sm text-slate-500">
          Loại bài: <strong className="text-ink">{ASSIGNMENT_TYPES[type].label}</strong> · Lớp {classItem.name} ({classItem.subject})
        </p>

        {/* Tài liệu đang dùng (từ bước 2 trở đi) */}
        {analysis && step !== 1 && !busy && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm">
            <span className="min-w-0 break-words">
              Tài liệu: <strong>{analysis.fileName}</strong> – {analysis.doc.title}
            </span>
            <button type="button" onClick={changeDocument} className="font-medium text-brand-700 hover:underline">
              Đổi tài liệu
            </button>
          </div>
        )}

        {analyzing && <Loading text="Đang phân tích tài liệu..." />}
        {generating && <Loading text="AI đang tạo câu hỏi từ tài liệu..." />}

        {/* ----- BƯỚC 1 ----- */}
        {step === 1 && !analyzing && (
          <div className="space-y-3">
            <p className="text-sm text-slate-600">Tải lên tài liệu bài giảng để AI đọc và đề xuất câu hỏi theo từng phần.</p>
            <input ref={inputRef} type="file" accept={AI_DOC_ACCEPT} className="hidden" onChange={handleFileChange} />
            {file ? (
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
                className="flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed border-slate-300 px-4 py-8 text-sm text-slate-500 hover:border-brand-500 hover:bg-brand-50"
              >
                <Upload size={24} />
                <span className="font-medium text-ink">Chọn tài liệu</span>
                <span className="text-xs">PDF, DOCX, TXT, tối đa 20 MB.</span>
              </button>
            )}
            {fileError && <Alert type="error">{fileError}</Alert>}
          </div>
        )}

        {/* ----- BƯỚC 2 ----- */}
        {step === 2 && analysis && (
          <div className="space-y-2">
            <p className="text-sm text-slate-600">Chọn các phần nội dung muốn ra bài (bấm tên phần để xem trước).</p>
            {analysis.doc.sections.map((s) => (
              <div key={s.id} className="rounded-lg border border-slate-200">
                <div className="flex items-center gap-3 px-3 py-2">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(s.id)}
                    onChange={() => toggleSection(s.id)}
                    className="h-4 w-4 shrink-0 accent-brand-600"
                    aria-label={`Chọn phần ${s.title}`}
                  />
                  <button
                    type="button"
                    onClick={() => setPreviewId(previewId === s.id ? null : s.id)}
                    className="flex flex-1 items-center justify-between gap-2 text-left text-sm font-medium hover:text-brand-700"
                  >
                    {s.title}
                    {previewId === s.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                </div>
                {previewId === s.id && (
                  <p className="border-t border-slate-100 bg-slate-50 px-3 py-2 text-sm whitespace-pre-line text-slate-700">{s.content}</p>
                )}
              </div>
            ))}
            {sectionError && <p className="text-sm text-red-600">{sectionError}</p>}
          </div>
        )}

        {/* ----- BƯỚC 3 ----- */}
        {step === 3 && !generating && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              Phần đã chọn: <strong className="text-ink">{sections.map((s) => s.title).join(', ')}</strong>
            </p>

            <FormField label="Mức độ" htmlFor="ai-level-easy" required error={errors.level}>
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

            {isList && (
              <FormField label={type === 'quiz' ? 'Số câu' : 'Số thẻ'} htmlFor="ai-count" required error={errors.count} hint={`Từ ${AI_COUNT_MIN} đến ${AI_COUNT_MAX}.`}>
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
            )}

            {/* Tham khảo kết quả học tập để chọn mức độ */}
            <div className="rounded-lg border border-sky-200 bg-sky-50 p-3 text-sm text-sky-900">
              <p className="font-medium">Tham khảo kết quả học tập – {referenceLabel}</p>
              {reference.average === null ? (
                <p className="mt-1">Chưa đủ dữ liệu (chưa có bài nào được chấm điểm).</p>
              ) : (
                <>
                  <p className="mt-1">
                    Điểm trung bình {reference.items.length} bài gần nhất: <strong>{reference.average}/10</strong>
                  </p>
                  <ul className="mt-1 list-disc pl-5">
                    {reference.items.map((item) => (
                      <li key={item.id}>{item.title}: {item.average}/10</li>
                    ))}
                  </ul>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span>Gợi ý mức độ: <strong>{AI_LEVELS[reference.suggestion]}</strong></span>
                    <Button
                      variant="secondary"
                      className="px-2.5 py-1"
                      onClick={() => {
                        setLevel(reference.suggestion)
                        setErrors({ ...errors, level: '' })
                      }}
                    >
                      Dùng gợi ý
                    </Button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* ----- KẾT QUẢ ----- */}
        {step === 'result' && result && !generating && (
          <div className="space-y-3">
            {result.note && <Alert type="warning">{result.note}</Alert>}
            <p className="text-sm text-slate-600">
              Mức độ: <strong className="text-ink">{AI_LEVELS[level]}</strong>
              {isList && <> · Đã chọn {checked.length}/{result.items.length} {unit}</>}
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
                        <li key={i} className={i === item.data.correctIndex ? 'font-medium text-brand-700' : 'text-slate-600'}>
                          {OPTION_LETTERS[i]}. {option} {i === item.data.correctIndex && <Check size={14} className="inline" />}
                        </li>
                      ))}
                    </ul>
                    <SuggestionTags item={item} level={level} />
                  </div>
                </label>
              ))}

            {/* Flashcard */}
            {type === 'flashcard' &&
              result.items.map((item) => (
                <label key={item.bankId} className={`flex cursor-pointer gap-3 rounded-lg border p-3 ${checked.includes(item.bankId) ? 'border-brand-300 bg-brand-50/40' : 'border-slate-200'}`}>
                  <input
                    type="checkbox"
                    checked={checked.includes(item.bankId)}
                    onChange={() => toggleChecked(item.bankId)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-brand-600"
                  />
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="font-medium break-words">{item.data.front}</p>
                    <p className="break-words text-slate-600">{item.data.back}</p>
                    <SuggestionTags item={item} level={level} />
                  </div>
                </label>
              ))}

            {/* Tự luận / Nộp file */}
            {!isList && result.items[0] && (
              <div className="rounded-lg border border-slate-200 p-3">
                <p className="mb-1 text-xs font-medium text-slate-500">{type === 'essay' ? 'Đề bài đề xuất' : 'Hướng dẫn đề xuất'}</p>
                <p className="text-sm whitespace-pre-line">{result.items[0].data}</p>
                <SuggestionTags item={result.items[0]} level={level} />
              </div>
            )}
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
      <ConfirmDialog
        open={confirm === 'replace'}
        title={type === 'essay' ? 'Thay đề bài' : 'Thay hướng dẫn'}
        message="Thay nội dung hiện tại bằng đề xuất của AI?"
        confirmText="Thay nội dung"
        onConfirm={() => {
          setConfirm(null)
          addToForm()
        }}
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
