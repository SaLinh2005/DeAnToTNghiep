// Tạo / Sửa bài tập (UC9 – 9.1 Tạo, 9.4 Cập nhật)
// 24/10/2026: menu "Bài tập" là KHO bài tập của gia sư, bài tạo ra CHƯA gắn lớp nào.
//   /day-hoc/bai-tap/moi        tạo bài trong kho: tiêu đề, loại bài, mô tả, nội dung, "Tạo bằng AI"; "Lưu" -> Chi tiết bài tập
//   /day-hoc/bai-tap/:id/sua    - bài trong kho: sửa giống lúc tạo
//                               - bài ĐÃ GIAO ở buổi học: sửa thêm Buổi học (bắt buộc, trong lớp đó), Hạn nộp, (trắc nghiệm) số lần làm,
//                                 thời gian làm bài. Lớp và danh sách học sinh được giao (cả lớp, chốt lúc giao) không đổi được.
//   25/10/2026: BỎ giao riêng cho từng học sinh – bài luôn giao cho cả lớp.
//   Giao bài CHỈ ở Nội dung buổi học ("Giao bài" -> hộp Giao bài tập).
// - File: 17/11/2026 bỏ "File đề" – bài Tự luận chỉ gồm các câu hỏi nhập trực tiếp.
// - Lớp đã kết thúc: bài đã giao của lớp chỉ xem.
// - Bài đã có bài nộp (13/10/2026): vẫn sửa được nội dung đề (học sinh thấy đề mới; bài đã nộp giữ câu trả lời, điểm tự chấm
//   được CHẤM LẠI theo đề mới – assignments.js regradeSubmissions); chỉ khóa Loại bài, Giao cho.
// - Tiêu đề BẮT BUỘC (14/10/2026); câu hỏi / đáp án trống tự bỏ qua khi lưu. 2 loại bài: Trắc nghiệm, Tự luận
//   (Tự luận: NHIỀU CÂU HỎI – 17/11/2026 – ít nhất 1 câu, không còn file đề).
// - GĐ5e: nút "✨ Tạo bằng AI" ở phần nội dung (UC9 – 9.2) -> hộp thoại AiSuggestModal.
//   AI chỉ thêm câu hỏi / đề bài vào form, gia sư tự sửa rồi lưu (AI không tự giao bài).
// - Không hiện toast khi lưu (21/10/2026).
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, SearchX, Lock } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { wait } from '../../utils/auth'
import { todayISO } from '../../utils/format'
import { addDays, nowLocal } from '../../utils/dates'
import { listClassSessions, findSession, materialize } from '../../utils/sessions'
import {
  ASSIGNMENT_TYPES, TITLE_MAX, DESCRIPTION_MAX, emptyForm, formFromAssignment, validateAssignmentForm,
  contentFromForm, activeStudentIds, hasSubmissions, sessionLabel, newId, defaultDueAt,
  timeLimitFromForm, TIME_LIMIT_MAX, contentChanged, regradeSubmissions, isBankItem, withEqualPoints, correctOf,
} from '../../utils/assignments'
import { getLearningReference, suggestTitle } from '../../utils/ai'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import Button, { LinkButton } from '../../components/common/Button'
import FormField from '../../components/common/FormField'
import TextInput from '../../components/common/TextInput'
import TextArea from '../../components/common/TextArea'
import Select from '../../components/common/Select'
import EmptyState from '../../components/common/EmptyState'
import { QuizEditor, EssayEditor, PointsSummary } from './SoanNoiDungBaiTap'
import AiSuggestModal from './HopTaoBangAI'

// Câu hỏi còn trống hoàn toàn (vd câu mặc định chưa nhập gì) -> bỏ đi khi thêm câu từ AI
function isBlankQuestion(q) {
  return !q.text.trim() && q.options.every((o) => !o.trim()) && correctOf(q).length === 0
}
// 17/11/2026: BỎ "File đề" – không loại bài nào có file đề nữa (lưu lại bài thì attachments = [])
function hasFiles() {
  return false
}

export default function AssignmentFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { db, setDb } = useData()
  const { currentUser } = useAuth()
  const { showToast } = useToast()

  const editing = !!id
  const assignment = editing ? db.assignments.find((a) => a.id === id && a.tutorId === currentUser.id) : null
  // Bài trong kho (tạo mới hoặc sửa bài trong menu Bài tập): không có lớp, buổi, hạn nộp, người nhận
  const isBank = !assignment || isBankItem(assignment)

  // Giá trị ban đầu: bài đang sửa, hoặc form trống
  const [form, setForm] = useState(() => (assignment ? formFromAssignment(assignment) : emptyForm()))
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState('') // 'draft' | 'assign' | 'save' | ''
  const [aiOpen, setAiOpen] = useState(false)
  // Tài liệu AI đã phân tích: giữ lại cho lần bấm "Tạo bằng AI" sau (trong cùng 1 lần mở form)
  const [aiAnalysis, setAiAnalysis] = useState(null)

  // ----- Không tìm thấy / không được sửa -----
  if (editing && !assignment) {
    return (
      <EmptyState
        icon={SearchX}
        title="Không tìm thấy bài tập"
        description="Bài tập không tồn tại hoặc không phải của bạn."
        action={<LinkButton to="/day-hoc/bai-tap" variant="secondary">Về trang Bài tập</LinkButton>}
      />
    )
  }
  // Bài đã giao của lớp đã kết thúc: chỉ xem
  const originalClass = !isBank ? db.classes.find((c) => c.id === assignment.classId) : null
  if (originalClass && originalClass.status !== 'active') {
    return (
      <EmptyState
        icon={Lock}
        title="Lớp đã kết thúc nên bài tập chỉ xem được."
        action={<LinkButton to={`/day-hoc/bai-tap/${assignment.id}`} variant="secondary">Xem bài tập</LinkButton>}
      />
    )
  }
  const locked = editing && hasSubmissions(db, assignment.id) // đã có bài nộp -> khóa Loại bài, Giao cho
  const classItem = db.classes.find((c) => c.id === form.classId)

  // Buổi học của lớp đã chọn (bỏ buổi đã hủy), mới nhất lên trước; giữ buổi đang chọn nếu nằm ngoài khoảng
  let sessionOptions = classItem
    ? listClassSessions(db, classItem, classItem.startDate, addDays(todayISO(), 30))
        .filter((s) => s.status !== 'cancelled')
        .reverse()
    : []
  if (form.sessionId && !sessionOptions.some((s) => s.id === form.sessionId)) {
    const current = findSession(db, form.sessionId)
    if (current && current.classId === form.classId) sessionOptions = [current, ...sessionOptions]
  }

  function setField(name, value) {
    setForm((old) => ({ ...old, [name]: value }))
    setErrors((old) => ({ ...old, [name]: '' }))
  }

  // Đổi danh sách câu hỏi (field: 'questions' | 'essayQuestions') – 20/11/2026 điểm từng câu:
  // gia sư chưa tự sửa ô điểm nào -> tự chia đều 10 điểm cho các câu; vừa sửa ô điểm -> từ đó giữ điểm gia sư nhập
  function setQuestions(field, list, { pointsEdited = false } = {}) {
    setForm((old) => {
      const custom = old.customPoints || pointsEdited
      return { ...old, [field]: custom ? list : withEqualPoints(list), customPoints: custom }
    })
    setErrors((old) => ({ ...old, questions: '', essayQuestions: '', points: '', prompt: '', content: '' }))
  }

  // Nút "Chia đều 10 điểm": bỏ điểm gia sư tự đặt, quay lại tự chia đều
  function splitEvenly(field) {
    setForm((old) => ({ ...old, [field]: withEqualPoints(old[field]), customPoints: false }))
    setErrors((old) => ({ ...old, questions: '', essayQuestions: '', points: '' }))
  }

  // ----- Nhận đề xuất từ hộp thoại "Tạo bằng AI" -----
  function handleAiAdd(result) {
    const changes = { aiSource: result.aiSource }
    let message = ''
    // Câu AI chưa có điểm: chưa tự đặt điểm -> chia đều lại cả bài; đã tự đặt -> câu mới để trống ô điểm cho gia sư nhập
    const fixPoints = (list) => (form.customPoints ? list.map((q) => ({ ...q, points: q.points ?? '' })) : withEqualPoints(list))
    if (form.type === 'quiz') {
      changes.questions = fixPoints([...form.questions.filter((q) => !isBlankQuestion(q)), ...result.items])
      message = `Đã thêm ${result.items.length} câu hỏi do AI đề xuất.`
    } else {
      // Tự luận: thêm các câu AI đề xuất sau các câu đã có (bỏ câu còn trống)
      changes.essayQuestions = fixPoints([...form.essayQuestions.filter((q) => q.text.trim()), ...result.items.map((q) => ({ ...q, answers: [''] }))])
      message = `Đã thêm ${result.items.length} câu hỏi do AI đề xuất.`
    }
    // Tiêu đề đang trống -> điền sẵn "Luyện tập: <tên các phần> - <mức độ>"
    if (!form.title.trim()) changes.title = suggestTitle([result.aiSource.docTitle], result.level).slice(0, TITLE_MAX)
    setForm((old) => ({ ...old, ...changes }))
    setErrors((old) => ({ ...old, questions: '', content: '', prompt: '', title: '' }))
    setAiOpen(false)
    showToast(message)
  }

  // Form để lưu: bài không phải Tự luận thì không giữ file
  function fileForm() {
    return hasFiles(form.type) ? form : { ...form, attachments: [] }
  }

  // ----- Lưu bài trong kho (tạo mới / sửa): chưa gắn lớp nào (không toast – 21/10/2026) -----
  async function handleSaveBank() {
    const newErrors = validateAssignmentForm(form, { checkDue: false, limited: false })
    setErrors(newErrors)
    if (Object.values(newErrors).some(Boolean)) return
    setSaving('save')
    await wait(400)
    const saved = {
      id: assignment?.id || newId('as'),
      tutorId: currentUser.id,
      classId: null, // bài trong kho: chưa gắn lớp, buổi
      sessionId: null,
      title: form.title.trim(),
      description: form.description.trim() || null,
      type: form.type,
      dueAt: null, // đặt khi giao (hộp Giao bài tập ở buổi học)
      status: 'draft',
      assignTo: 'class',
      studentIds: [],
      attachments: fileForm().attachments,
      content: contentFromForm(form),
      timeLimit: null, // trắc nghiệm: đặt khi giao
      maxAttempts: 1,
      aiGenerated: !!form.aiSource,
      aiSource: form.aiSource,
      createdAt: assignment?.createdAt || nowLocal(),
      assignedAt: null,
      sourceId: null,
    }
    const exists = db.assignments.some((x) => x.id === saved.id)
    setDb({ ...db, assignments: exists ? db.assignments.map((x) => (x.id === saved.id ? saved : x)) : [...db.assignments, saved] })
    setSaving('')
    navigate(`/day-hoc/bai-tap/${saved.id}`, { replace: true })
  }

  // Tham khảo kết quả học tập cho AI: cả lớp
  function aiReference() {
    const inClass = activeStudentIds(db, form.classId)
    return { label: `Cả lớp (${inClass.length} học sinh)`, data: getLearningReference(db, form.classId, inClass) }
  }

  // ----- Lưu thay đổi bài ĐÃ GIAO ở buổi học -----
  async function handleSaveAssigned() {
    // Hạn nộp phải sau hiện tại khi đổi hạn nộp; bài đã giao phải có ít nhất 1 câu hỏi
    const checkDue = form.dueAt !== assignment.dueAt
    const newErrors = validateAssignmentForm(form, { checkDue, limited: false, requireContent: true })
    if (!form.sessionId) newErrors.sessionId = 'Vui lòng chọn buổi học.' // bài tập bắt buộc gắn buổi học
    setErrors(newErrors)
    if (Object.values(newErrors).some(Boolean)) return

    setSaving('save')
    await wait(400)
    let nextDb = db
    // Buổi học đang là buổi "ảo" (theo lịch cố định) -> lưu thành buổi thật để gắn bài tập
    const result = materialize(nextDb, findSession(db, form.sessionId))
    nextDb = result.db
    let saved = {
      ...assignment, // giữ lớp, sourceId, ngày tạo, thời điểm giao
      sessionId: result.session.id,
      title: form.title.trim(),
      description: form.description.trim() || null,
      type: form.type,
      dueAt: form.dueAt || defaultDueAt(),
      // Giao cho cả lớp: giữ danh sách học sinh đã chốt lúc giao
      attachments: hasFiles(form.type) ? form.attachments : [], // chỉ Tự luận có file đề
      content: contentFromForm(form),
      timeLimit: timeLimitFromForm(form), // số phút làm bài (trắc nghiệm và tự luận), null = không giới hạn
      maxAttempts: form.type === 'quiz' ? Number(form.maxAttempts.trim()) : 1, // trắc nghiệm: số lần được làm bài
      aiGenerated: !!form.aiSource,
      aiSource: form.aiSource,
    }
    if (locked) {
      // Đã có bài nộp: Loại bài giữ nguyên
      saved = { ...saved, type: assignment.type }
    }
    nextDb = { ...nextDb, assignments: nextDb.assignments.map((x) => (x.id === saved.id ? saved : x)) }
    if (locked && contentChanged(assignment, saved)) nextDb = regradeSubmissions(nextDb, saved) // đề đổi -> chấm lại bài đã nộp
    setDb(nextDb)
    setSaving('')
    navigate(`/day-hoc/bai-tap/${saved.id}`, { replace: true })
  }

  return (
    <>
      <button onClick={() => navigate(-1)} className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-ink">
        <ArrowLeft size={16} /> Quay lại
      </button>
      <PageHeader
        title={editing ? 'Sửa bài tập' : 'Tạo bài tập'}
      />

      <form onSubmit={(e) => e.preventDefault()} noValidate className="max-w-3xl space-y-4">
        {/* ----- Thông tin chung ----- */}
        <Card title="Thông tin bài tập">
          <div className="space-y-4">
            {/* Bài đã giao: lớp cố định, đổi được buổi học trong lớp đó (bắt buộc) */}
            {!isBank && (
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Lớp" htmlFor="className">
                  <TextInput id="className" value={classItem?.name || ''} disabled />
                </FormField>
                <FormField label="Buổi học" htmlFor="sessionId" required error={errors.sessionId}>
                  <Select id="sessionId" value={form.sessionId} onChange={(e) => setField('sessionId', e.target.value)} error={errors.sessionId}>
                    {sessionOptions.map((s) => (
                      <option key={s.id} value={s.id}>{sessionLabel(db, classItem, s)}</option>
                    ))}
                  </Select>
                </FormField>
              </div>
            )}

            <FormField label="Tiêu đề" htmlFor="title" required error={errors.title}>
              <TextInput
                id="title"
                maxLength={TITLE_MAX}
                value={form.title}
                onChange={(e) => setField('title', e.target.value)}
                error={errors.title}
                placeholder="vd: Trắc nghiệm hệ phương trình"
              />
            </FormField>

            <FormField label="Loại bài" htmlFor="type-quiz">
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(ASSIGNMENT_TYPES).map(([value, t]) => (
                  <label
                    key={value}
                    className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border px-3 py-2 text-center text-sm font-medium ${
                      form.type === value ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-slate-300 hover:bg-slate-50'
                    } ${locked ? 'cursor-not-allowed opacity-60' : ''}`}
                  >
                    <input
                      id={`type-${value}`}
                      type="radio"
                      name="type"
                      value={value}
                      checked={form.type === value}
                      onChange={() => setField('type', value)}
                      disabled={locked}
                      className="sr-only"
                    />
                    {t.label}
                    {/* Cách chấm của loại bài */}
                    <span className="mt-0.5 text-xs font-normal text-slate-500">{t.grading}</span>
                  </label>
                ))}
              </div>
            </FormField>

            <FormField label="Mô tả" htmlFor="description" hint="Không bắt buộc.">
              <TextArea
                id="description"
                rows={2}
                maxLength={DESCRIPTION_MAX}
                value={form.description}
                onChange={(e) => setField('description', e.target.value)}
                placeholder="vd: Làm trong 30 phút, không dùng máy tính."
              />
            </FormField>

            {/* Bài trong kho: chưa có hạn nộp (đặt khi giao ở buổi học) */}
            {isBank ? null : (
              <FormField label="Hạn nộp" htmlFor="dueAt" error={errors.dueAt} hint="Mặc định 7 ngày sau. Phải sau thời điểm hiện tại.">
                <TextInput
                  id="dueAt"
                  type="datetime-local"
                  value={form.dueAt}
                  min={nowLocal()}
                  onChange={(e) => setField('dueAt', e.target.value)}
                  error={errors.dueAt}
                  className="sm:max-w-xs"
                />
              </FormField>
            )}

          </div>
        </Card>

        {/* ----- Nội dung theo loại bài ----- */}
        <Card
          title={`Nội dung – ${ASSIGNMENT_TYPES[form.type].label}`}
          actions={
            <Button variant="secondary" className="px-3 py-1.5" onClick={() => setAiOpen(true)}>
              ✨ Tạo bằng AI
            </Button>
          }
        >
          {/* Bài đã giao: số lần làm bài (chỉ trắc nghiệm) + thời gian làm bài (mọi loại – 22/11/2026). Bài trong kho đặt lúc giao */}
          {!isBank && (
            <div className="mb-4 grid gap-4 sm:grid-cols-2">
              {form.type === 'quiz' && (
              <FormField
                label="Số lần làm bài"
                htmlFor="maxAttempts"
                required
                error={errors.maxAttempts}
                hint="Từ 1 đến 10. Lấy điểm lần làm mới nhất; học sinh xem được đáp án khi làm hết số lần hoặc hết hạn nộp."
              >
                <TextInput
                  id="maxAttempts"
                  inputMode="numeric"
                  maxLength={2}
                  value={form.maxAttempts}
                  onChange={(e) => setField('maxAttempts', e.target.value)}
                  error={errors.maxAttempts}
                  className="sm:max-w-24"
                />
              </FormField>
              )}
              <FormField
                label="Thời gian làm bài (phút)"
                htmlFor="timeLimit"
                error={errors.timeLimit}
                hint="Không bắt buộc, từ 1 đến 180 phút. Để trống = không giới hạn. Hết giờ hệ thống tự nộp bài."
              >
                <TextInput
                  id="timeLimit"
                  inputMode="numeric"
                  maxLength={String(TIME_LIMIT_MAX).length}
                  value={form.timeLimit}
                  onChange={(e) => setField('timeLimit', e.target.value)}
                  error={errors.timeLimit}
                  placeholder="vd: 15"
                  className="sm:max-w-40"
                />
              </FormField>
            </div>
          )}
          {form.type === 'quiz' && (
            <div className="space-y-4">
              <QuizEditor
                questions={form.questions}
                onChange={(questions, opts) => setQuestions('questions', questions, opts)}
                errors={errors.questions || {}}
              />
              <PointsSummary questions={form.questions} error={errors.points} onSplit={() => splitEvenly('questions')} />
            </div>
          )}
          {form.type === 'essay' && (
            <div className="space-y-4">
              {/* Chấm tự động (20/11/2026): gia sư nhập đáp án từng câu, hệ thống so với câu trả lời và chấm ngay khi học sinh nộp */}
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 p-3">
                <input
                  type="checkbox"
                  checked={form.autoGrade}
                  onChange={(e) => {
                    setField('autoGrade', e.target.checked)
                    setErrors((old) => ({ ...old, essayQuestions: '' }))
                  }}
                  className="h-4 w-4 accent-brand-600"
                />
                <span className="text-sm font-medium">Chấm tự động</span>
              </label>
              <p className="text-sm text-slate-500">
                Nhập ít nhất 1 câu hỏi.
              </p>
              <EssayEditor
                questions={form.essayQuestions}
                autoGrade={form.autoGrade}
                errors={errors.essayQuestions || {}}
                onChange={(essayQuestions, opts) => setQuestions('essayQuestions', essayQuestions, opts)}
              />
              <PointsSummary questions={form.essayQuestions} error={errors.points} onSplit={() => splitEvenly('essayQuestions')} />
              {errors.prompt && <p className="text-sm text-red-600">{errors.prompt}</p>}
            </div>
          )}
          {errors.content && <p className="mt-2 text-sm text-red-600">{errors.content}</p>}
        </Card>

        {/* ----- Giao cho: luôn cả lớp, danh sách chốt lúc giao (25/10/2026 – bỏ chọn từng học sinh) ----- */}
        {!isBank && (
          <Card title="Giao cho">
            <p className="text-sm text-slate-500">
              Cả lớp – {assignment.studentIds.length} học sinh đang trong lớp lúc giao bài. Học sinh vào lớp sau sẽ không có bài này.
            </p>
          </Card>
        )}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          {isBank ? (
            <Button onClick={handleSaveBank} loading={saving === 'save'} disabled={!!saving}>
              Lưu
            </Button>
          ) : (
            <Button onClick={handleSaveAssigned} loading={saving === 'save'} disabled={!!saving}>
              Lưu
            </Button>
          )}
        </div>
      </form>

      {aiOpen && (
        <AiSuggestModal
          type={form.type}
          classItem={classItem || null}
          reference={classItem ? aiReference().data : null}
          referenceLabel={classItem ? aiReference().label : ''}
          analysis={aiAnalysis}
          onAnalyzed={setAiAnalysis}
          onAdd={handleAiAdd}
          onClose={() => setAiOpen(false)}
        />
      )}
    </>
  )
}
