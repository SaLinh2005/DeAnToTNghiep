// =====================================================================
// BÀI TẬP (GĐ5d – UC9 Quản lý bài tập, UC10 Làm bài tập)
//
// Bài tập: { id, tutorId, classId, sessionId, title, description, type, dueAt, status,
//            assignTo, studentIds, attachments, content, createdAt }
//   - type: 'quiz' (Trắc nghiệm) | 'essay' (Tự luận) | 'flashcard'
//     (loại 'file' Nộp bằng file đã gộp vào Tự luận: đề bài và/hoặc file đề, bài làm là chữ và/hoặc file)
//   - status: 'draft' (Nháp, học sinh chưa thấy) | 'assigned' (Đã giao)
//   - assignTo: 'class' (cả lớp) | 'students' (chọn từng học sinh)
//   - studentIds: hồ sơ được giao. Giao cả lớp -> lấy các học sinh đang trong lớp LÚC GIAO.
//   - dueAt, createdAt: 'YYYY-MM-DDTHH:mm' (giờ máy). Flashcard KHÔNG có hạn nộp: dueAt = null (học lại không giới hạn)
//   - aiGenerated: true nếu có dùng "Tạo bằng AI" (GĐ5e); aiSource: { fileName, docTitle, sectionTitles, level } hoặc null
//   - timeLimit: thời gian làm bài trắc nghiệm (phút, 1-180) hoặc null = không giới hạn
//   - Câu hỏi / thẻ / đề bài thêm từ AI có thêm ai: true (hiện nhãn "AI" trong form – chỉ gia sư thấy)
//   - content theo loại:
//       quiz:      { questions: [{ id, text, options: [2-4 đáp án], correctIndex }] }
//       essay:     { prompt }  (file đề nằm trong attachments)
//       flashcard: { cards: [{ id, front, back }] }
//
// Bài nộp: { id, assignmentId, studentId, submittedAt, updatedAt, answers, files, score,
//            comment, gradedAt, remembered }
//   - answers: trắc nghiệm { questionId: vị trí đáp án đã chọn }; tự luận: câu trả lời (chữ, có thể trống nếu nộp file)
//   - remembered: flashcard – id các thẻ học sinh đánh dấu Đã thuộc (lần học mới nhất)
//   - attempts: flashcard – số lần đã học (bấm "Học lại" thì tăng, ghi đè kết quả lần trước)
//   - Trắc nghiệm, Flashcard: hệ thống ghi nhận kết quả ngay khi nộp (gradedAt = lúc nộp)
// =====================================================================
import { nowLocal, formatDateTime, formatDayDate, addDays } from './dates'
import { todayISO } from './format'
import { getSessionNumbers, formatSessionTime } from './sessions'

// grading: cách chấm, hiện cạnh tên loại bài trong form (GĐ5e)
export const ASSIGNMENT_TYPES = {
  quiz: { label: 'Trắc nghiệm', color: 'blue', grading: 'Tự động chấm' },
  essay: { label: 'Tự luận', color: 'green', grading: 'Gia sư chấm' },
  flashcard: { label: 'Flashcard', color: 'yellow', grading: 'Không chấm điểm' },
}

// Trạng thái bài làm của 1 học sinh
export const STUDENT_STATUS = {
  todo: { label: 'Chưa nộp', color: 'yellow' },
  submitted: { label: 'Đã nộp (chờ chấm)', color: 'blue' },
  graded: { label: 'Đã chấm', color: 'green' },
  overdue: { label: 'Quá hạn', color: 'red' },
}

// Giới hạn độ dài
export const TITLE_MAX = 150
export const DESCRIPTION_MAX = 1000
export const PROMPT_MAX = 3000 // đề bài tự luận
export const QUESTION_MAX = 500
export const OPTION_MAX = 200
export const CARD_MAX = 200
export const ANSWER_MAX = 5000 // câu trả lời tự luận
export const COMMENT_MAX = 1000
export const MIN_OPTIONS = 2
export const MAX_OPTIONS = 4
export const TIME_LIMIT_MIN = 1 // thời gian làm bài trắc nghiệm (phút)
export const TIME_LIMIT_MAX = 180

let counter = 0
export function newId(prefix) {
  counter += 1
  return `${prefix}${Date.now()}_${counter}`
}

// ---------------------------------------------------------------------
// 1. HẠN NỘP, TRẠNG THÁI
// ---------------------------------------------------------------------
export function isExpired(assignment, now = nowLocal()) {
  if (!assignment.dueAt) return false // flashcard: không có hạn nộp
  return now > assignment.dueAt
}

// Ngày dùng để xếp bài vào tháng / khoảng thời gian (báo cáo, tóm tắt): hạn nộp, không có thì ngày tạo
export function refDate(assignment) {
  return assignment.dueAt || assignment.createdAt
}

// 'Thứ 3, 29/09/2026 21:00'
export function formatDue(assignment) {
  if (!assignment.dueAt) return 'Không giới hạn'
  const [date, time] = assignment.dueAt.split('T')
  return `${formatDayDate(date)} ${time}`
}

export { formatDateTime }

export function getSubmission(db, assignmentId, profileId) {
  return db.submissions.find((s) => s.assignmentId === assignmentId && s.studentId === profileId) || null
}

export function getSubmissions(db, assignmentId) {
  return db.submissions.filter((s) => s.assignmentId === assignmentId)
}

// Bài đã có bài nộp: không xóa được, chỉ sửa Tiêu đề, Mô tả, Hạn nộp
export function hasSubmissions(db, assignmentId) {
  return db.submissions.some((s) => s.assignmentId === assignmentId)
}

// Trạng thái bài làm của 1 học sinh: 'todo' | 'submitted' | 'graded' | 'overdue'
export function studentStatus(assignment, submission) {
  if (submission?.gradedAt) return 'graded'
  if (submission) return 'submitted'
  if (isExpired(assignment)) return 'overdue'
  return 'todo'
}

// Hồ sơ học sinh được giao bài
export function getAssignedProfiles(db, assignment) {
  return db.studentProfiles.filter((p) => assignment.studentIds.includes(p.id))
}

// Số liệu cho danh sách của gia sư: được giao, đã nộp, chờ chấm
export function countSubmissions(db, assignment) {
  const list = getSubmissions(db, assignment.id).filter((s) => assignment.studentIds.includes(s.studentId))
  return {
    assigned: assignment.studentIds.length,
    submitted: list.length,
    pending: list.filter((s) => !s.gradedAt).length,
  }
}

// Học sinh sửa được bài đã nộp: chỉ Tự luận, chưa đến hạn và gia sư chưa chấm
export function canEditSubmission(assignment, submission) {
  return (
    !!submission &&
    assignment.type === 'essay' &&
    !isExpired(assignment) &&
    !submission.gradedAt
  )
}

// Điểm trắc nghiệm: số câu đúng / tổng câu × 10, làm tròn 1 chữ số thập phân
export function quizScore(assignment, answers) {
  const questions = assignment.content.questions
  const correct = questions.filter((q) => answers[q.id] === q.correctIndex).length
  return Math.round((correct / questions.length) * 100) / 10
}

// Số câu đúng (hiện "3/4 câu đúng")
export function countCorrect(assignment, answers) {
  return assignment.content.questions.filter((q) => answers?.[q.id] === q.correctIndex).length
}

// Kết quả hiển thị ở cột Điểm: '8.5' | 'Thuộc 5/6 thẻ' | ''
export function resultText(assignment, submission) {
  if (!submission) return ''
  if (assignment.type === 'flashcard') {
    const times = submission.attempts > 1 ? ` · ${submission.attempts} lần` : ''
    return `Thuộc ${submission.remembered.length}/${assignment.content.cards.length} thẻ${times}`
  }
  return submission.score !== null ? `${submission.score}/10` : ''
}

// ---------------------------------------------------------------------
// 2. FORM TẠO / SỬA BÀI TẬP
// ---------------------------------------------------------------------
export function newQuestion() {
  return { id: newId('q'), text: '', options: ['', ''], correctIndex: null }
}

export function newCard() {
  return { id: newId('t'), front: '', back: '' }
}

// Hạn nộp mặc định: 7 ngày sau, 21:00
export function defaultDueAt() {
  return `${addDays(todayISO(), 7)}T21:00`
}

// Tiêu đề mặc định khi để trống: 'Bài tập ngày 30/09'
export function defaultTitle() {
  const [, month, day] = todayISO().split('-')
  return `Bài tập ngày ${day}/${month}`
}

// Form trống: chọn sẵn lớp (lớp đang dạy đầu tiên hoặc lớp / buổi đang mở), hạn nộp 7 ngày sau, giao cả lớp
export function emptyForm(classId = '', sessionId = '') {
  return {
    classId,
    sessionId,
    title: '',
    description: '',
    type: 'quiz',
    dueAt: defaultDueAt(),
    assignTo: 'class',
    studentIds: [],
    attachments: [],
    questions: [newQuestion()],
    prompt: '',
    cards: [newCard()],
    promptAi: false, // đề bài tự luận lấy từ AI
    timeLimit: '', // thời gian làm bài trắc nghiệm (phút), trống = không giới hạn
    aiSource: null, // nguồn AI lần dùng gần nhất (null = chưa dùng AI)
  }
}

// Bài tập đã lưu -> form sửa
export function formFromAssignment(a) {
  return {
    ...emptyForm(a.classId, a.sessionId || ''),
    title: a.title,
    description: a.description || '',
    type: a.type,
    dueAt: a.dueAt || defaultDueAt(), // flashcard không có hạn: để sẵn mặc định nếu đổi sang loại khác
    assignTo: a.assignTo,
    studentIds: a.studentIds,
    attachments: a.attachments,
    questions: a.type === 'quiz' ? a.content.questions : [newQuestion()],
    prompt: a.type === 'essay' ? a.content.prompt : '',
    cards: a.type === 'flashcard' ? a.content.cards : [newCard()],
    promptAi: a.type === 'essay' && !!a.content.ai,
    timeLimit: a.timeLimit ? String(a.timeLimit) : '',
    aiSource: a.aiSource || null,
  }
}

// Câu hỏi trắc nghiệm hợp lệ để lưu: bỏ đáp án trống, bỏ câu không có nội dung hoặc còn dưới 2 đáp án.
// Đáp án đúng được tính lại theo vị trí mới (đáp án đúng bị bỏ vì trống -> coi như chưa chọn).
export function cleanQuestions(questions) {
  const result = []
  questions.forEach((q) => {
    const text = q.text.trim()
    const kept = [] // [{ option, oldIndex }]
    q.options.forEach((o, index) => {
      if (o.trim()) kept.push({ option: o.trim(), oldIndex: index })
    })
    if (!text || kept.length < MIN_OPTIONS) return
    const newCorrect = kept.findIndex((k) => k.oldIndex === q.correctIndex)
    result.push({
      id: q.id,
      text,
      options: kept.map((k) => k.option),
      correctIndex: newCorrect === -1 ? null : newCorrect,
      ...(q.ai ? { ai: true } : {}), // câu lấy từ AI
    })
  })
  return result
}

// Thẻ flashcard hợp lệ để lưu: đủ mặt trước và mặt sau (thẻ trống / thiếu 1 mặt tự bỏ qua)
export function cleanCards(cards) {
  return cards
    .filter((c) => c.front.trim() && c.back.trim())
    .map((c) => ({ id: c.id, front: c.front.trim(), back: c.back.trim(), ...(c.ai ? { ai: true } : {}) }))
}

// Kiểm tra form. Trả về object lỗi (không có lỗi -> {}).
// Chỉ báo các lỗi cần thiết; ô trống dùng giá trị mặc định (tiêu đề, hạn nộp), câu / thẻ trống tự bỏ qua.
//   checkDue: kiểm tra hạn nộp phải sau hiện tại (bài mới, khi đổi hạn nộp, khi giao bài)
//   limited:  bài đã có bài nộp -> chỉ kiểm tra Tiêu đề, Hạn nộp
export function validateAssignmentForm(form, { checkDue, limited }) {
  const errors = {}
  if (form.title.trim().length > TITLE_MAX) errors.title = `Tiêu đề tối đa ${TITLE_MAX} ký tự.`
  if (form.type !== 'flashcard' && checkDue && form.dueAt && form.dueAt <= nowLocal()) {
    errors.dueAt = 'Hạn nộp phải sau thời điểm hiện tại.'
  }
  if (limited) return errors

  if (form.assignTo === 'students' && form.studentIds.length === 0) {
    errors.studentIds = 'Vui lòng chọn ít nhất 1 học sinh.'
  }

  // Nội dung theo loại bài
  if (form.type === 'quiz') {
    const questions = cleanQuestions(form.questions)
    if (questions.length === 0) errors.content = 'Vui lòng thêm ít nhất 1 câu hỏi.'
    const questionErrors = {}
    questions.forEach((q) => {
      if (q.correctIndex === null) questionErrors[q.id] = 'Vui lòng chọn đáp án đúng.'
    })
    if (Object.keys(questionErrors).length > 0) errors.questions = questionErrors
    const limit = form.timeLimit.trim()
    if (limit && (!/^\d+$/.test(limit) || Number(limit) < TIME_LIMIT_MIN || Number(limit) > TIME_LIMIT_MAX)) {
      errors.timeLimit = `Thời gian làm bài phải là số nguyên từ ${TIME_LIMIT_MIN} đến ${TIME_LIMIT_MAX} phút.`
    }
  }
  if (form.type === 'flashcard' && cleanCards(form.cards).length === 0) errors.content = 'Vui lòng thêm ít nhất 1 thẻ.'
  if (form.type === 'essay' && !form.prompt.trim() && form.attachments.length === 0) {
    errors.prompt = 'Vui lòng nhập đề bài hoặc tải file đề.'
  }
  return errors
}

// Nội dung theo loại bài (chỉ giữ phần đúng loại, đã bỏ câu / thẻ trống)
export function contentFromForm(form) {
  if (form.type === 'quiz') return { questions: cleanQuestions(form.questions) }
  if (form.type === 'flashcard') return { cards: cleanCards(form.cards) }
  return { prompt: form.prompt.trim(), ...(form.promptAi ? { ai: true } : {}) }
}

// Hồ sơ học sinh đang trong lớp
export function activeStudentIds(db, classId) {
  return db.classMembers.filter((m) => m.classId === classId && m.status === 'active').map((m) => m.studentId)
}

// Danh sách học sinh được giao: cả lớp -> học sinh đang trong lớp lúc lưu; chọn -> các học sinh đã chọn
export function studentIdsFromForm(db, form) {
  const inClass = activeStudentIds(db, form.classId)
  return form.assignTo === 'class' ? inClass : form.studentIds.filter((id) => inClass.includes(id))
}

// Tên buổi học để chọn trong form: 'Buổi 5 · Thứ 3, 29/09/2026 · 18:00-19:30'
export function sessionLabel(db, classItem, session) {
  const number = getSessionNumbers(db, classItem, session.date)[session.id]
  return `${number ? `Buổi ${number} · ` : ''}${formatSessionTime(session)}`
}

// ---------------------------------------------------------------------
// 3. NỘP BÀI, CHẤM BÀI
// ---------------------------------------------------------------------
// data: { answers, files, remembered } tùy loại bài
export function createSubmission(assignment, profileId, data) {
  const now = nowLocal()
  const isAuto = assignment.type === 'quiz' || assignment.type === 'flashcard'
  return {
    id: newId('b'),
    assignmentId: assignment.id,
    studentId: profileId,
    submittedAt: now,
    updatedAt: null,
    answers: data.answers ?? null,
    files: data.files || [],
    score: assignment.type === 'quiz' ? quizScore(assignment, data.answers) : null,
    comment: null,
    gradedAt: isAuto ? now : null, // trắc nghiệm / flashcard: có kết quả ngay khi nộp
    remembered: data.remembered || [],
    ...(assignment.type === 'flashcard' ? { attempts: 1 } : {}),
  }
}

// Flashcard: học lại -> ghi đè kết quả lần trước, tăng số lần học (nhận xét của gia sư giữ nguyên)
export function relearnSubmission(submission, remembered) {
  const now = nowLocal()
  return { ...submission, remembered, updatedAt: now, gradedAt: now, attempts: (submission.attempts || 1) + 1 }
}

// Điểm: số từ 0 đến 10, tối đa 1 chữ số thập phân (vd 8 hoặc 8.5; nhận cả dấu phẩy 8,5)
export function validateScore(value) {
  const text = String(value).trim().replace(',', '.')
  if (!text) return 'Vui lòng nhập điểm.'
  if (!/^\d+(\.\d)?$/.test(text) || Number(text) > 10) return 'Điểm phải từ 0 đến 10, tối đa 1 chữ số thập phân.'
  return ''
}

// ---------------------------------------------------------------------
// 4. BÀI TẬP CỦA HỌC SINH / CỦA CON
// memberships: [{ classItem, profile }] (xem utils/relations.js)
// Chỉ bài ĐÃ GIAO cho chính hồ sơ đó. Kết quả: [{ assignment, classItem, profile, submission, status }]
// ---------------------------------------------------------------------
export function getStudentAssignments(db, memberships) {
  const result = []
  memberships.forEach(({ classItem, profile }) => {
    db.assignments
      .filter((a) => a.classId === classItem.id && a.status === 'assigned' && a.studentIds.includes(profile.id))
      .forEach((assignment) => {
        const submission = getSubmission(db, assignment.id, profile.id)
        result.push({ assignment, classItem, profile, submission, status: studentStatus(assignment, submission) })
      })
  })
  // Hạn nộp gần nhất lên trước
  return result.sort((a, b) => (a.assignment.dueAt || '9999').localeCompare(b.assignment.dueAt || '9999'))
}

// ---------------------------------------------------------------------
// 5. TRẮC NGHIỆM CÓ THỜI GIAN LÀM BÀI (BR-BT-34)
// Học sinh bấm "Bắt đầu làm bài" -> tạo 1 lượt làm (bảng quizAttempts) ghi giờ bắt đầu.
// Đáp án được lưu theo từng lần chọn nên rời trang vẫn giữ; hết giờ (hoặc tới hạn nộp) thì tự nộp.
// ---------------------------------------------------------------------
export function timeLimitFromForm(form) {
  return form.type === 'quiz' && form.timeLimit.trim() ? Number(form.timeLimit.trim()) : null
}

export function getAttempt(db, assignmentId, profileId) {
  return (db.quizAttempts || []).find((a) => a.assignmentId === assignmentId && a.studentId === profileId) || null
}

export function createAttempt(assignment, profileId) {
  return { id: newId('la'), assignmentId: assignment.id, studentId: profileId, startedAt: nowLocal(), startedMs: Date.now(), answers: {} }
}

// Hạn nộp dạng mili giây ('YYYY-MM-DDTHH:mm' là giờ máy)
export function dueMs(assignment) {
  return new Date(assignment.dueAt).getTime()
}

// Thời điểm phải nộp của 1 lượt làm: hết giờ hoặc tới hạn nộp, lấy cái đến trước
export function attemptEndMs(assignment, attempt) {
  return Math.min(attempt.startedMs + assignment.timeLimit * 60000, dueMs(assignment))
}

// Số phút còn tới hạn nộp (làm tròn xuống) – dùng cho cảnh báo trước khi bắt đầu
export function minutesToDue(assignment, now = Date.now()) {
  return Math.max(0, Math.floor((dueMs(assignment) - now) / 60000))
}

// 125 giây -> '02:05'
export function formatCountdown(ms) {
  const total = Math.max(0, Math.ceil(ms / 1000))
  const minutes = String(Math.floor(total / 60)).padStart(2, '0')
  const seconds = String(total % 60).padStart(2, '0')
  return `${minutes}:${seconds}`
}
