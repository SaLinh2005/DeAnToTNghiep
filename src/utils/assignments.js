// =====================================================================
// BÀI TẬP (GĐ5d – UC9 Quản lý bài tập, UC10 Làm bài tập)
//
// Bài tập: { id, tutorId, classId, sessionId, title, description, type, dueAt, status,
//            assignTo, studentIds, attachments, content, createdAt }
//   - type: 'quiz' (Trắc nghiệm) | 'essay' (Tự luận) | 'flashcard' | 'file' (Nộp bằng file)
//   - status: 'draft' (Nháp, học sinh chưa thấy) | 'assigned' (Đã giao)
//   - assignTo: 'class' (cả lớp) | 'students' (chọn từng học sinh)
//   - studentIds: hồ sơ được giao. Giao cả lớp -> lấy các học sinh đang trong lớp LÚC GIAO.
//   - dueAt, createdAt: 'YYYY-MM-DDTHH:mm' (giờ máy)
//   - aiGenerated: true nếu có dùng "Tạo bằng AI" (GĐ5e); aiSource: { fileName, docTitle, sectionTitles, level } hoặc null
//   - Câu hỏi / thẻ / đề bài thêm từ AI có thêm ai: true (hiện nhãn "AI" trong form – chỉ gia sư thấy)
//   - content theo loại:
//       quiz:      { questions: [{ id, text, options: [2-4 đáp án], correctIndex }] }
//       essay:     { prompt }
//       flashcard: { cards: [{ id, front, back }] }
//       file:      { instructions }
//
// Bài nộp: { id, assignmentId, studentId, submittedAt, updatedAt, answers, files, score,
//            comment, gradedAt, remembered }
//   - answers: trắc nghiệm { questionId: vị trí đáp án đã chọn }; tự luận: câu trả lời (chữ)
//   - remembered: flashcard – id các thẻ học sinh đánh dấu Đã thuộc
//   - Trắc nghiệm, Flashcard: hệ thống ghi nhận kết quả ngay khi nộp (gradedAt = lúc nộp)
// =====================================================================
import { nowLocal, formatDateTime, formatDayDate } from './dates'
import { getSessionNumbers, formatSessionTime } from './sessions'

// grading: cách chấm, hiện cạnh tên loại bài trong form (GĐ5e)
export const ASSIGNMENT_TYPES = {
  quiz: { label: 'Trắc nghiệm', color: 'blue', grading: 'Tự động chấm' },
  essay: { label: 'Tự luận', color: 'green', grading: 'Gia sư chấm' },
  flashcard: { label: 'Flashcard', color: 'yellow', grading: 'Không chấm điểm' },
  file: { label: 'Nộp bằng file', color: 'gray', grading: 'Gia sư chấm' },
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
export const PROMPT_MAX = 3000 // đề bài tự luận, hướng dẫn nộp file
export const QUESTION_MAX = 500
export const OPTION_MAX = 200
export const CARD_MAX = 200
export const ANSWER_MAX = 5000 // câu trả lời tự luận
export const COMMENT_MAX = 1000
export const MIN_OPTIONS = 2
export const MAX_OPTIONS = 4

let counter = 0
export function newId(prefix) {
  counter += 1
  return `${prefix}${Date.now()}_${counter}`
}

// ---------------------------------------------------------------------
// 1. HẠN NỘP, TRẠNG THÁI
// ---------------------------------------------------------------------
export function isExpired(assignment, now = nowLocal()) {
  return now > assignment.dueAt
}

// 'Thứ 3, 29/09/2026 21:00'
export function formatDue(assignment) {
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

// Học sinh sửa được bài đã nộp: chỉ Tự luận / Nộp file, chưa đến hạn và gia sư chưa chấm
export function canEditSubmission(assignment, submission) {
  return (
    !!submission &&
    (assignment.type === 'essay' || assignment.type === 'file') &&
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
    return `Thuộc ${submission.remembered.length}/${assignment.content.cards.length} thẻ`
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

// Form trống (có thể chọn sẵn lớp / buổi khi tạo từ trang lớp hoặc buổi học)
export function emptyForm(classId = '', sessionId = '') {
  return {
    classId,
    sessionId,
    title: '',
    description: '',
    type: 'quiz',
    dueAt: '',
    assignTo: 'class',
    studentIds: [],
    attachments: [],
    questions: [newQuestion()],
    prompt: '',
    cards: [newCard()],
    instructions: '',
    promptAi: false, // đề bài tự luận lấy từ AI
    instructionsAi: false, // hướng dẫn nộp file lấy từ AI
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
    dueAt: a.dueAt,
    assignTo: a.assignTo,
    studentIds: a.studentIds,
    attachments: a.attachments,
    questions: a.type === 'quiz' ? a.content.questions : [newQuestion()],
    prompt: a.type === 'essay' ? a.content.prompt : '',
    cards: a.type === 'flashcard' ? a.content.cards : [newCard()],
    instructions: a.type === 'file' ? a.content.instructions : '',
    promptAi: a.type === 'essay' && !!a.content.ai,
    instructionsAi: a.type === 'file' && !!a.content.ai,
    aiSource: a.aiSource || null,
  }
}

// Kiểm tra form. Trả về object lỗi (không có lỗi -> {}).
//   checkDue: kiểm tra hạn nộp phải sau hiện tại (bài mới, khi đổi hạn nộp, khi giao bài)
//   limited:  bài đã có bài nộp -> chỉ kiểm tra Tiêu đề, Mô tả, Hạn nộp
export function validateAssignmentForm(form, { checkDue, limited }) {
  const errors = {}
  const title = form.title.trim()
  if (!title) errors.title = 'Vui lòng nhập tiêu đề.'
  else if (title.length > TITLE_MAX) errors.title = `Tiêu đề tối đa ${TITLE_MAX} ký tự.`
  if (!form.dueAt) errors.dueAt = 'Vui lòng chọn hạn nộp.'
  else if (checkDue && form.dueAt <= nowLocal()) errors.dueAt = 'Hạn nộp phải sau thời điểm hiện tại.'
  if (limited) return errors

  if (!form.classId) errors.classId = 'Vui lòng chọn lớp.'
  if (form.assignTo === 'students' && form.studentIds.length === 0) {
    errors.studentIds = 'Vui lòng chọn ít nhất 1 học sinh.'
  }

  // Nội dung theo loại bài
  if (form.type === 'quiz') {
    if (form.questions.length === 0) errors.content = 'Vui lòng thêm ít nhất 1 câu hỏi.'
    const questionErrors = {}
    form.questions.forEach((q) => {
      if (!q.text.trim()) questionErrors[q.id] = 'Vui lòng nhập nội dung câu hỏi.'
      else if (q.options.some((o) => !o.trim())) questionErrors[q.id] = 'Vui lòng nhập đủ nội dung các đáp án.'
      else if (q.correctIndex === null) questionErrors[q.id] = 'Vui lòng chọn 1 đáp án đúng.'
    })
    if (Object.keys(questionErrors).length > 0) errors.questions = questionErrors
  }
  if (form.type === 'essay' && !form.prompt.trim()) errors.prompt = 'Vui lòng nhập đề bài.'
  if (form.type === 'flashcard') {
    if (form.cards.length === 0) errors.content = 'Vui lòng thêm ít nhất 1 thẻ.'
    const cardErrors = {}
    form.cards.forEach((c) => {
      if (!c.front.trim() || !c.back.trim()) cardErrors[c.id] = 'Vui lòng nhập đủ mặt trước và mặt sau.'
    })
    if (Object.keys(cardErrors).length > 0) errors.cards = cardErrors
  }
  if (form.type === 'file' && !form.instructions.trim()) errors.instructions = 'Vui lòng nhập hướng dẫn nộp bài.'
  return errors
}

// Nội dung theo loại bài (chỉ giữ phần đúng loại)
export function contentFromForm(form) {
  if (form.type === 'quiz') {
    return {
      questions: form.questions.map((q) => ({
        id: q.id,
        text: q.text.trim(),
        options: q.options.map((o) => o.trim()),
        correctIndex: q.correctIndex,
        ...(q.ai ? { ai: true } : {}), // câu lấy từ AI
      })),
    }
  }
  if (form.type === 'essay') return { prompt: form.prompt.trim(), ...(form.promptAi ? { ai: true } : {}) }
  if (form.type === 'flashcard') {
    return {
      cards: form.cards.map((c) => ({ id: c.id, front: c.front.trim(), back: c.back.trim(), ...(c.ai ? { ai: true } : {}) })),
    }
  }
  return { instructions: form.instructions.trim(), ...(form.instructionsAi ? { ai: true } : {}) }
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
  }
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
  return result.sort((a, b) => a.assignment.dueAt.localeCompare(b.assignment.dueAt))
}

// ---------------------------------------------------------------------
// 5. GỬI ZALO: giao bài, nhắc nộp
// ---------------------------------------------------------------------
// SĐT nhận nhắc nộp: SĐT học sinh (hồ sơ hoặc tài khoản đã liên kết),
// không có thì SĐT phụ huynh đã liên kết. Không có SĐT nào -> null.
export function findReminderPhone(db, profile) {
  const account = db.users.find((u) => u.id === profile.userId)
  const studentPhone = profile.phone || account?.phone
  if (studentPhone) return { phone: studentPhone, name: profile.fullName }
  const parentIds = db.parentLinks.filter((l) => l.studentId === profile.id).map((l) => l.parentUserId)
  const parent = db.users.find((u) => parentIds.includes(u.id) && u.phone)
  if (parent) return { phone: parent.phone, name: parent.fullName }
  return null
}

export function buildAssignedMessage(classItem, assignment) {
  return `[Sổ Gia Sư] Lớp "${classItem.name}" có bài tập mới: "${assignment.title}" (${ASSIGNMENT_TYPES[assignment.type].label}). Hạn nộp: ${formatDue(assignment)}. Vào mục "Bài tập của tôi" để làm bài.`
}

export function buildReminderMessage(classItem, assignment, profile) {
  return `[Sổ Gia Sư] Nhắc nộp bài: học sinh ${profile.fullName} chưa nộp bài tập "${assignment.title}" của lớp "${classItem.name}". Hạn nộp: ${formatDue(assignment)}.`
}
