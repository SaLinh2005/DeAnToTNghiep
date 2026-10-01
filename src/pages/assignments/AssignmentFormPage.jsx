// Tạo / Sửa bài tập (UC9 – 9.1 Tạo, 9.4 Cập nhật, 9.3 Giao bài tập)
//   /day-hoc/bai-tap/moi?lop=<id lớp>&buoi=<id buổi>  (lớp, buổi chọn sẵn khi tạo từ trang lớp / buổi học)
//   /day-hoc/bai-tap/:id/sua
// - Chỉ chọn lớp đang dạy. Lớp đã kết thúc: không tạo bài mới, bài cũ chỉ xem.
// - Bài nháp / bài mới: 2 nút "Lưu nháp" và "Giao bài". Bài đã giao: nút "Lưu thay đổi".
// - Bài đã có bài nộp: chỉ sửa Tiêu đề, Mô tả, Hạn nộp; khóa các phần còn lại.
// - Giảm bắt buộc: lớp chọn sẵn, tiêu đề trống -> "Bài tập ngày dd/mm", hạn nộp mặc định 7 ngày sau,
//   câu hỏi / đáp án / thẻ trống tự bỏ qua khi lưu. 3 loại bài: Trắc nghiệm, Flashcard, Tự luận
//   (Tự luận: đề bài và/hoặc file đề, ít nhất 1 trong 2).
// - GĐ5e: nút "✨ Tạo bằng AI" ở phần nội dung (UC9 – 9.2) -> hộp thoại AiSuggestModal.
//   AI chỉ thêm câu / thẻ / đề bài vào form, gia sư tự sửa rồi Lưu nháp / Giao bài (AI không tự giao bài).
// - Giao bài (bài mới hoặc bài nháp): ô "Tự động gửi thông báo qua Zalo" đang tick (mặc định) -> tự gửi tên bài,
//   lớp, hạn nộp cho học sinh được giao + phụ huynh (UC16, mẫu Giao bài tập). Lưu assignedAt = lúc giao.
import { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, SearchX, School, Lock } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { wait } from '../../utils/auth'
import { todayISO } from '../../utils/format'
import { addDays, nowLocal } from '../../utils/dates'
import { listClassSessions, findSession, materialize } from '../../utils/sessions'
import {
  ASSIGNMENT_TYPES, TITLE_MAX, DESCRIPTION_MAX, PROMPT_MAX, emptyForm, formFromAssignment, validateAssignmentForm,
  contentFromForm, studentIdsFromForm, activeStudentIds, hasSubmissions, sessionLabel, newId, defaultTitle, defaultDueAt,
  timeLimitFromForm, TIME_LIMIT_MAX,
} from '../../utils/assignments'
import { getLearningReference, suggestTitle } from '../../utils/ai'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import Button, { LinkButton } from '../../components/common/Button'
import FormField from '../../components/common/FormField'
import TextInput from '../../components/common/TextInput'
import TextArea from '../../components/common/TextArea'
import Select from '../../components/common/Select'
import Alert from '../../components/common/Alert'
import EmptyState from '../../components/common/EmptyState'
import FileAttachments from './FileAttachments'
import { QuizEditor, FlashcardEditor, AiTag } from './ContentEditors'
import AiSuggestModal from './AiSuggestModal'
import AutoZaloCheckbox from '../../components/common/AutoZaloCheckbox'
import { autoSendZalo, withZaloSummary } from '../../utils/zalo'

// Câu hỏi / thẻ còn trống hoàn toàn (vd câu mặc định chưa nhập gì) -> bỏ đi khi thêm câu từ AI
function isBlankQuestion(q) {
  return !q.text.trim() && q.options.every((o) => !o.trim()) && q.correctIndex === null
}
function isBlankCard(c) {
  return !c.front.trim() && !c.back.trim()
}

export default function AssignmentFormPage() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { db, setDb } = useData()
  const { currentUser } = useAuth()
  const { showToast } = useToast()

  const editing = !!id
  const assignment = editing ? db.assignments.find((a) => a.id === id && a.tutorId === currentUser.id) : null
  const activeClasses = db.classes.filter((c) => c.tutorId === currentUser.id && c.status === 'active')

  // Giá trị ban đầu: bài đang sửa, hoặc form trống (chọn sẵn lớp / buổi từ đường dẫn nếu hợp lệ,
  // không có thì chọn sẵn lớp đang dạy đầu tiên)
  const [form, setForm] = useState(() => {
    if (assignment) return formFromAssignment(assignment)
    const presetClass = activeClasses.find((c) => c.id === searchParams.get('lop'))
    if (presetClass) return emptyForm(presetClass.id, searchParams.get('buoi') || '')
    return emptyForm(activeClasses[0]?.id || '')
  })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState('') // 'draft' | 'assign' | 'save' | ''
  const [autoZalo, setAutoZalo] = useState(true) // Giao bài: tự động gửi Zalo
  const [aiOpen, setAiOpen] = useState(false)
  // Tài liệu AI đã phân tích: giữ lại cho lần bấm "Tạo bằng AI" sau (trong cùng 1 lần mở form)
  const [aiAnalysis, setAiAnalysis] = useState(null)

  // ----- Không tìm thấy / không được sửa -----
  if (editing && !assignment) {
    return (
      <EmptyState
        icon={SearchX}
        title="Không tìm thấy bài tập"
        description="Bài tập không tồn tại hoặc không thuộc lớp của bạn."
        action={<LinkButton to="/day-hoc/bai-tap" variant="secondary">Về danh sách bài tập</LinkButton>}
      />
    )
  }
  const originalClass = assignment && db.classes.find((c) => c.id === assignment.classId)
  if (editing && originalClass?.status !== 'active') {
    return (
      <EmptyState
        icon={Lock}
        title="Lớp đã kết thúc nên bài tập chỉ xem được."
        action={<LinkButton to={`/day-hoc/bai-tap/${assignment.id}`} variant="secondary">Xem bài tập</LinkButton>}
      />
    )
  }
  if (!editing && activeClasses.length === 0) {
    return (
      <EmptyState
        icon={School}
        title="Bạn chưa có lớp đang dạy nào"
        description="Lớp đã kết thúc không tạo được bài tập mới. Hãy tạo lớp hoặc mở lại lớp trước."
        action={<LinkButton to="/day-hoc/lop" variant="secondary">Về danh sách lớp</LinkButton>}
      />
    )
  }

  const isDraft = !assignment || assignment.status === 'draft'
  const locked = editing && hasSubmissions(db, assignment.id) // đã có bài nộp -> chỉ sửa Tiêu đề, Mô tả, Hạn nộp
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

  // Học sinh đang trong lớp (để chọn khi giao từng học sinh)
  const classStudents = classItem
    ? db.studentProfiles.filter((p) => activeStudentIds(db, classItem.id).includes(p.id))
    : []

  function setField(name, value) {
    setForm((old) => ({ ...old, [name]: value }))
    setErrors((old) => ({ ...old, [name]: '' }))
  }

  // Đổi lớp -> bỏ chọn buổi học và học sinh
  function changeClass(value) {
    setForm((old) => ({ ...old, classId: value, sessionId: '', studentIds: [] }))
    setErrors((old) => ({ ...old, studentIds: '' }))
  }

  function toggleStudent(profileId) {
    const ids = form.studentIds.includes(profileId)
      ? form.studentIds.filter((x) => x !== profileId)
      : [...form.studentIds, profileId]
    setField('studentIds', ids)
  }

  // ----- Nhận đề xuất từ hộp thoại "Tạo bằng AI" -----
  function handleAiAdd(result) {
    const changes = { aiSource: result.aiSource }
    let message = ''
    if (form.type === 'quiz') {
      changes.questions = [...form.questions.filter((q) => !isBlankQuestion(q)), ...result.items]
      message = `Đã thêm ${result.items.length} câu hỏi do AI đề xuất.`
    } else if (form.type === 'flashcard') {
      changes.cards = [...form.cards.filter((c) => !isBlankCard(c)), ...result.items]
      message = `Đã thêm ${result.items.length} thẻ do AI đề xuất.`
    } else {
      changes.prompt = result.text
      changes.promptAi = true
      message = 'Đã điền đề bài do AI đề xuất.'
    }
    // Tiêu đề đang trống -> điền sẵn "Luyện tập: <tên các phần> - <mức độ>"
    if (!form.title.trim()) changes.title = suggestTitle(result.aiSource.sectionTitles, result.level).slice(0, TITLE_MAX)
    setForm((old) => ({ ...old, ...changes }))
    setErrors((old) => ({ ...old, questions: '', cards: '', content: '', prompt: '', title: '' }))
    setAiOpen(false)
    showToast(message)
  }

  // Tham khảo kết quả học tập cho AI: 1 học sinh (nếu chỉ giao 1 em) hoặc cả lớp
  function aiReference() {
    const inClass = activeStudentIds(db, form.classId)
    if (form.assignTo === 'students' && form.studentIds.length === 1) {
      const profile = db.studentProfiles.find((p) => p.id === form.studentIds[0])
      return { label: `Học sinh ${profile.fullName}`, data: getLearningReference(db, form.classId, [profile.id]) }
    }
    return { label: `Cả lớp (${inClass.length} học sinh)`, data: getLearningReference(db, form.classId, inClass) }
  }

  // action: 'draft' (Lưu nháp) | 'assign' (Giao bài) | 'save' (Lưu thay đổi bài đã giao)
  async function handleSubmit(action) {
    // Hạn nộp phải sau hiện tại khi: tạo mới, đổi hạn nộp, hoặc giao bài
    const checkDue = !editing || form.dueAt !== assignment.dueAt || action === 'assign'
    const newErrors = validateAssignmentForm(form, { checkDue, limited: locked })
    const studentIds = studentIdsFromForm(db, form)
    setErrors(newErrors)
    if (Object.values(newErrors).some(Boolean)) return

    setSaving(action)
    await wait(400)

    // Ô để trống -> dùng giá trị mặc định
    const title = form.title.trim() || defaultTitle()
    // Flashcard không có hạn nộp (học lại không giới hạn)
    const type = locked ? assignment.type : form.type
    const dueAt = type === 'flashcard' ? null : form.dueAt || defaultDueAt()

    let nextDb = db
    let saved
    if (locked) {
      // Đã có bài nộp: chỉ cập nhật Tiêu đề, Mô tả, Hạn nộp
      saved = { ...assignment, title, description: form.description.trim() || null, dueAt }
    } else {
      // Buổi học đang là buổi "ảo" (theo lịch cố định) -> lưu thành buổi thật để gắn bài tập
      let sessionId = null
      const session = form.sessionId ? findSession(db, form.sessionId) : null
      if (session) {
        const result = materialize(nextDb, session)
        nextDb = result.db
        sessionId = result.session.id
      }
      saved = {
        id: assignment?.id || newId('as'),
        tutorId: currentUser.id,
        classId: form.classId,
        sessionId,
        title,
        description: form.description.trim() || null,
        type: form.type,
        dueAt,
        status: action === 'draft' ? 'draft' : 'assigned',
        assignTo: form.assignTo,
        // Nháp: chưa chốt danh sách; khi giao: cả lớp = học sinh đang trong lớp lúc giao
        studentIds: action === 'draft' ? (form.assignTo === 'students' ? form.studentIds : []) : studentIds,
        attachments: form.attachments,
        content: contentFromForm(form),
        timeLimit: timeLimitFromForm(form), // trắc nghiệm: số phút làm bài, null = không giới hạn
        aiGenerated: !!form.aiSource, // có dùng "Tạo bằng AI"
        aiSource: form.aiSource,
        createdAt: assignment?.createdAt || nowLocal(),
        assignedAt: action === 'draft' ? null : assignment?.assignedAt || nowLocal(), // thời điểm giao
      }
    }

    const exists = nextDb.assignments.some((a) => a.id === saved.id)
    nextDb = {
      ...nextDb,
      assignments: exists ? nextDb.assignments.map((a) => (a.id === saved.id ? saved : a)) : [...nextDb.assignments, saved],
    }
    // Giao bài -> tự động gửi Zalo cho học sinh được giao + phụ huynh
    let sendResult = null
    if (action === 'assign' && autoZalo) {
      sendResult = autoSendZalo(nextDb, {
        classItem: nextDb.classes.find((c) => c.id === saved.classId),
        template: 'assignment',
        target: { assignment: saved },
        profiles: nextDb.studentProfiles.filter((p) => saved.studentIds.includes(p.id)),
      })
      nextDb = sendResult.db
    }
    setDb(nextDb)
    setSaving('')
    showToast(withZaloSummary(action === 'draft' ? 'Đã lưu nháp' : action === 'assign' ? 'Đã giao bài tập' : 'Đã lưu thay đổi', sendResult))
    navigate(`/day-hoc/bai-tap/${saved.id}`, { replace: true })
  }

  return (
    <>
      <button onClick={() => navigate(-1)} className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-ink">
        <ArrowLeft size={16} /> Quay lại
      </button>
      <PageHeader title={editing ? 'Sửa bài tập' : 'Tạo bài tập'} />

      {locked && (
        <Alert type="warning" className="mb-4">
          Bài tập đã có học sinh nộp bài nên chỉ sửa được Tiêu đề, Mô tả và Hạn nộp.
        </Alert>
      )}

      <form onSubmit={(e) => e.preventDefault()} noValidate className="max-w-3xl space-y-4">
        {/* ----- Thông tin chung ----- */}
        <Card title="Thông tin bài tập">
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Lớp" htmlFor="classId">
                <Select id="classId" value={form.classId} onChange={(e) => changeClass(e.target.value)} disabled={locked}>
                  {activeClasses.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </Select>
              </FormField>
              <FormField label="Buổi học" htmlFor="sessionId" hint="Không bắt buộc. Bài tập sẽ hiện trong chi tiết buổi học.">
                <Select id="sessionId" value={form.sessionId} onChange={(e) => setField('sessionId', e.target.value)} disabled={locked || !classItem}>
                  <option value="">-- Không gắn buổi học --</option>
                  {sessionOptions.map((s) => (
                    <option key={s.id} value={s.id}>{sessionLabel(db, classItem, s)}</option>
                  ))}
                </Select>
              </FormField>
            </div>

            <FormField label="Tiêu đề" htmlFor="title" error={errors.title} hint={`Để trống sẽ tự đặt "${defaultTitle()}".`}>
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
              <div className="grid grid-cols-3 gap-2">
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

            {form.type === 'flashcard' ? (
              <p className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600">
                Flashcard không có hạn nộp: học sinh học lại bao nhiêu lần cũng được, hệ thống lưu kết quả lần mới nhất.
              </p>
            ) : (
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

            {/* Tự luận: file đề nằm ở phần Nội dung */}
            {form.type !== 'essay' && (
              <FormField label="File đính kèm" htmlFor="attachments" hint={locked ? undefined : 'Không bắt buộc.'}>
                <FileAttachments
                  files={form.attachments}
                  onChange={locked ? undefined : (files) => setField('attachments', files)}
                  emptyText="Không có file đính kèm."
                />
              </FormField>
            )}
          </div>
        </Card>

        {/* ----- Nội dung theo loại bài ----- */}
        <Card
          title={`Nội dung – ${ASSIGNMENT_TYPES[form.type].label}`}
          actions={
            // Chỉ hiện khi đã chọn lớp; ẩn khi bài đã có bài nộp (nội dung đang bị khóa)
            classItem &&
            !locked && (
              <Button variant="secondary" className="px-3 py-1.5" onClick={() => setAiOpen(true)}>
                ✨ Tạo bằng AI
              </Button>
            )
          }
        >
          {form.type === 'quiz' && (
            <div className="mb-4">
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
                disabled={locked}
                placeholder="vd: 15"
                className="sm:max-w-40"
              />
            </FormField>
            </div>
          )}
          {form.type === 'quiz' && (
            <QuizEditor
              questions={form.questions}
              onChange={(questions) => setField('questions', questions)}
              errors={errors.questions || {}}
              disabled={locked}
            />
          )}
          {form.type === 'flashcard' && (
            <FlashcardEditor
              cards={form.cards}
              onChange={(cards) => setField('cards', cards)}
              errors={errors.cards || {}}
              disabled={locked}
            />
          )}
          {form.type === 'essay' && (
            <div className="space-y-4">
              <p className="text-sm text-slate-500">Nhập đề bài và/hoặc tải file đề (ít nhất 1 trong 2).</p>
              <FormField label={<>Đề bài{form.promptAi && <AiTag />}</>} htmlFor="prompt" error={errors.prompt}>
                <TextArea
                  id="prompt"
                  rows={5}
                  maxLength={PROMPT_MAX}
                  value={form.prompt}
                  onChange={(e) => setField('prompt', e.target.value)}
                  error={errors.prompt}
                  disabled={locked}
                />
              </FormField>
              <FormField label="File đề" htmlFor="attachments">
                <FileAttachments
                  files={form.attachments}
                  onChange={
                    locked
                      ? undefined
                      : (files) => {
                          setField('attachments', files)
                          setErrors((old) => ({ ...old, prompt: '' }))
                        }
                  }
                  emptyText="Không có file đề."
                  uploadText="Tải file đề"
                />
              </FormField>
            </div>
          )}
          {errors.content && <p className="mt-2 text-sm text-red-600">{errors.content}</p>}
        </Card>

        {/* ----- Giao cho ----- */}
        <Card title="Giao cho">
          <div className="space-y-3">
            <div className="flex flex-wrap gap-4">
              {[
                { value: 'class', label: 'Cả lớp' },
                { value: 'students', label: 'Chọn học sinh' },
              ].map((option) => (
                <label key={option.value} className="flex items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name="assignTo"
                    checked={form.assignTo === option.value}
                    onChange={() => setField('assignTo', option.value)}
                    disabled={locked}
                    className="h-4 w-4 accent-brand-600"
                  />
                  {option.label}
                </label>
              ))}
            </div>

            {!classItem ? (
              <p className="text-sm text-slate-500">Chọn lớp để xem danh sách học sinh.</p>
            ) : form.assignTo === 'class' ? (
              <p className="text-sm text-slate-500">
                Giao cho {classStudents.length} học sinh đang trong lớp lúc giao bài. Học sinh vào lớp sau sẽ không có bài này.
              </p>
            ) : classStudents.length === 0 ? (
              <p className="text-sm text-slate-500">Lớp chưa có học sinh.</p>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                {classStudents.map((p) => (
                  <label key={p.id} className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm">
                    <input
                      type="checkbox"
                      checked={form.studentIds.includes(p.id)}
                      onChange={() => toggleStudent(p.id)}
                      disabled={locked}
                      className="h-4 w-4 accent-brand-600"
                    />
                    {p.fullName}
                  </label>
                ))}
              </div>
            )}
            {errors.studentIds && <p className="text-sm text-red-600">{errors.studentIds}</p>}
          </div>
        </Card>

        {/* Bài mới / bài nháp: khi bấm "Giao bài" thì tự gửi Zalo */}
        {isDraft && (
          <AutoZaloCheckbox
            checked={autoZalo}
            onChange={setAutoZalo}
            hint="Khi bấm “Giao bài”: gửi tên bài, lớp, hạn nộp cho học sinh được giao và phụ huynh."
          />
        )}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => navigate(-1)} disabled={!!saving}>Hủy</Button>
          {isDraft ? (
            <>
              <Button variant="secondary" onClick={() => handleSubmit('draft')} loading={saving === 'draft'} disabled={!!saving}>
                Lưu nháp
              </Button>
              <Button onClick={() => handleSubmit('assign')} loading={saving === 'assign'} disabled={!!saving}>
                Giao bài
              </Button>
            </>
          ) : (
            <Button onClick={() => handleSubmit('save')} loading={saving === 'save'} disabled={!!saving}>
              Lưu thay đổi
            </Button>
          )}
        </div>
      </form>

      {aiOpen && classItem && (
        <AiSuggestModal
          type={form.type}
          classItem={classItem}
          reference={aiReference().data}
          referenceLabel={aiReference().label}
          analysis={aiAnalysis}
          onAnalyzed={setAiAnalysis}
          currentText={form.prompt}
          onAdd={handleAiAdd}
          onClose={() => setAiOpen(false)}
        />
      )}
    </>
  )
}
