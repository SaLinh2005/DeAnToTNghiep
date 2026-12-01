// =====================================================================
// BÀI TẬP (GĐ5d – UC9 Quản lý bài tập, UC10 Làm bài tập)
//
// Bài tập: { id, tutorId, classId, sessionId, title, description, type, dueAt, status,
//            assignTo, studentIds, attachments, content, createdAt, sourceId }
//   24/10/2026 – 2 loại bản ghi trong cùng bảng assignments:
//   - Bài trong menu "Bài tập" (KHO của gia sư): classId = null, sessionId = null, status 'draft' – chưa gắn lớp nào.
//   - Bài ĐÃ GIAO: tạo ra khi gia sư chọn bài trong kho ở Nội dung buổi học và giao (createAssignedCopy):
//     BẮT BUỘC thuộc 1 lớp + 1 buổi học, status 'assigned', sourceId = id bài trong kho.
//     1 bài trong kho giao được cho nhiều buổi / nhiều lớp, mỗi lần giao là 1 bản riêng (hạn nộp, người nhận, bài nộp riêng).
//   - type: 'quiz' (Trắc nghiệm) | 'essay' (Tự luận) (15/10/2026: bỏ loại Tổng hợp và Flashcard)
//     (loại 'file' Nộp bằng file đã gộp vào Tự luận: đề bài và/hoặc file đề, bài làm là chữ và/hoặc file)
//   - status: 'draft' (bài trong kho, học sinh không thấy) | 'assigned' (Đã giao)
//   - assignTo: luôn 'class' (cả lớp) – 25/10/2026 bỏ giao riêng cho từng học sinh ('students' không dùng nữa)
//   - studentIds: hồ sơ được giao. Giao cả lớp -> lấy các học sinh đang trong lớp LÚC GIAO.
//   - dueAt, createdAt: 'YYYY-MM-DDTHH:mm' (giờ máy)
//   - aiGenerated: true nếu có dùng "Tạo bằng AI" (GĐ5e); aiSource: { fileName, docTitle, sectionTitles, level } hoặc null
//   - timeLimit: thời gian làm bài (phút, 1-180) hoặc null = không giới hạn – trắc nghiệm và TỰ LUẬN (22/11/2026), đặt khi giao, không bắt buộc
//   - maxAttempts: trắc nghiệm – số lần học sinh được làm bài (1-10, mặc định 1; đặt khi GIAO bài – 13/10/2026).
//     Làm lại thì lưu kết quả LẦN MỚI NHẤT (submissions.attempts = số lần đã làm); học sinh chỉ xem được đáp án
//     khi đã làm hết số lần hoặc khi hết hạn nộp.
//   - Câu hỏi / thẻ / đề bài thêm từ AI có thêm ai: true (hiện nhãn "AI" trong form – chỉ gia sư thấy)
//   - content theo loại:
//       quiz:      { questions: [{ id, text, options: [2-8 đáp án], correctIndexes: [vị trí các đáp án đúng], points }] }
//                  21/11/2026: 1 câu có thể có NHIỀU đáp án đúng (correctIndexes, ≥ 1). Câu cũ chỉ có correctIndex (1 số)
//                  vẫn đọc được – luôn đọc qua correctOf(q).
//       essay:     { autoGrade, questions: [{ id, text, points, answers?: [các đáp án được chấp nhận], ai? }] }  (17/11/2026 – nhiều câu; dữ liệu cũ { prompt } = 1 câu)
//   - 20/11/2026 – ĐIỂM THEO TỪNG CÂU: mỗi câu có points (tổng các câu = 10); điểm bài = CỘNG điểm các câu.
//     Bài / câu cũ chưa có points -> chia đều 10 điểm (questionPoints).
//   - Tự luận autoGrade = true ("Chấm tự động"): mỗi câu có answers = 1–5 đáp án được chấp nhận (21/11/2026; câu cũ có 1 chuỗi answer
//     vẫn đọc được – luôn đọc qua acceptedAnswers(q)); câu trả lời giống 1 trong các đáp án
//     (bỏ qua hoa / thường, khoảng trắng thừa, dấu câu ở cuối) thì được đủ điểm câu đó, khác thì 0.
//
// Bài nộp: { id, assignmentId, studentId, submittedAt, updatedAt, answers, files, score,
//            comment, gradedAt }
//   - answers: trắc nghiệm { questionId: vị trí đáp án đã chọn (câu 1 đáp án đúng) | [các vị trí] (câu nhiều đáp án đúng) } – đọc qua chosenOf; tự luận: { questionId: câu trả lời } (17/11/2026; bài nộp cũ là 1 chuỗi – xem essayAnswers; có thể trống nếu nộp file)
//   - Trắc nghiệm: hệ thống tự chấm ngay khi nộp (gradedAt = lúc nộp); gia sư KHÔNG sửa điểm, KHÔNG nhận xét (15/10/2026)
//   - Tự luận: gia sư chấm TỪNG CÂU (questionScores = { questionId: điểm }) + nhận xét; score = tổng (20/11/2026).
//     Bài bật Chấm tự động: chấm ngay khi nộp (autoGraded = true), học sinh không sửa bài nộp; gia sư vẫn sửa điểm từng câu được.
//     Bài nộp cũ chỉ có score (chưa có questionScores) vẫn hiện như cũ.
// =====================================================================
import { nowLocal, formatDateTime, formatDayDate, addDays } from './dates'
import { todayISO } from './format'
import { getSessionNumbers, formatSessionTime } from './sessions'

// grading: cách chấm, hiện cạnh tên loại bài trong form (GĐ5e)
export const ASSIGNMENT_TYPES = {
  quiz: { label: 'Trắc nghiệm', color: 'blue', grading: 'Tự động chấm' },
  essay: { label: 'Tự luận', color: 'green', grading: 'Gia sư chấm hoặc chấm tự động' },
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
export const PROMPT_MAX = 10000 // đề bài tự luận
export const QUESTION_MAX = 500
export const OPTION_MAX = 200
export const ANSWER_MAX = 20000 // câu trả lời tự luận – 22/11/2026: 20.000 ký tự / câu (trước 5.000), gõ quá thì báo đỏ ngay, không cho nộp
export const ANSWER_TOO_LONG = 'Không được vượt quá 20.000 ký tự'

// Câu trả lời tự luận quá dài không (vượt ANSWER_MAX ký tự)
export function isAnswerTooLong(text) {
  return String(text || '').length > ANSWER_MAX
}
export const ESSAY_KEYS_MAX = 5 // tự luận chấm tự động: tối đa 5 đáp án được chấp nhận / câu (21/11/2026)
export const COMMENT_MAX = 1000
export const MIN_OPTIONS = 2
export const MAX_OPTIONS = 8 // mỗi câu trắc nghiệm 2-8 đáp án (13/10/2026)
export const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'] // chữ cái của từng đáp án
export const QUESTIONS_MAX = 100 // tối đa 100 câu hỏi / bài
export const TIME_LIMIT_MIN = 1 // thời gian làm bài trắc nghiệm (phút)
export const TIME_LIMIT_MAX = 180
export const MAX_ATTEMPTS_MAX = 10 // trắc nghiệm: số lần làm bài tối đa gia sư đặt được (mặc định 1)

let counter = 0
export function newId(prefix) {
  counter += 1
  return `${prefix}${Date.now()}_${counter}`
}

// ---------------------------------------------------------------------
// 1. HẠN NỘP, TRẠNG THÁI
// ---------------------------------------------------------------------
export function isExpired(assignment, now = nowLocal()) {
  if (!assignment.dueAt) return false // bài nháp chưa có hạn nộp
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

// Bài đã có bài nộp: không đổi được Lớp, Loại bài, Giao cho (nội dung đề vẫn sửa được – 13/10/2026)
export function hasSubmissions(db, assignmentId) {
  return db.submissions.some((s) => s.assignmentId === assignmentId)
}

// ----- KHO BÀI TẬP (menu "Bài tập" – 24/10/2026) -----
// Bài trong kho: chưa gắn lớp nào
export function isBankItem(assignment) {
  return !assignment.classId
}

// Bài trong kho của 1 gia sư, mới tạo lên trước
export function getBankAssignments(db, tutorId) {
  return db.assignments
    .filter((a) => a.tutorId === tutorId && isBankItem(a))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

// Các lần đã giao 1 bài trong kho (bản đã giao ở các buổi học)
export function getAssignedCopies(db, bankId) {
  return db.assignments.filter((a) => a.sourceId === bankId)
}

// Tạo bản ĐÃ GIAO từ 1 bài trong kho (giao ở buổi học). setup: { classId, sessionId, dueAt, assignTo, studentIds, maxAttempts, timeLimit }
export function createAssignedCopy(source, setup) {
  const now = nowLocal()
  return {
    ...source,
    ...setup,
    id: newId('as'),
    status: 'assigned',
    sourceId: source.id,
    createdAt: now,
    assignedAt: now,
  }
}

// ----- XÓA BÀI TẬP (15/10/2026) -----
// Bài đã có học sinh nộp vẫn xóa được, hộp xác nhận ghi rõ số bài nộp sẽ mất.
// Câu hỏi trong hộp xác nhận (dùng chung ở Chi tiết bài tập và Nội dung buổi học)
export function deleteConfirmMessage(db, assignment) {
  // Bài trong kho: các bài đã giao ở buổi học vẫn giữ nguyên
  if (isBankItem(assignment)) {
    const copies = getAssignedCopies(db, assignment.id).length
    const base = `Xóa bài tập "${assignment.title}" khỏi menu Bài tập?`
    return copies > 0 ? `${base} Bài đã giao ở ${copies} buổi học vẫn giữ nguyên.` : base
  }
  const count = getSubmissions(db, assignment.id).length
  const base = `Xóa bài tập "${assignment.title}"?`
  return count > 0 ? `${base} Đã có ${count} học sinh nộp bài, bài làm và điểm cũng bị xóa.` : base
}

// Xóa hẳn 1 bài tập kèm bài nộp và lần làm dở. Trả về db mới.
export function deleteAssignment(db, assignmentId) {
  return {
    ...db,
    assignments: db.assignments.filter((a) => a.id !== assignmentId),
    submissions: db.submissions.filter((s) => s.assignmentId !== assignmentId),
    quizAttempts: (db.quizAttempts || []).filter((q) => q.assignmentId !== assignmentId),
  }
}

// ----- SỬA ĐỀ SAU KHI ĐÃ CÓ BÀI NỘP (13/10/2026) -----
// Gia sư sửa câu hỏi / đáp án đúng / thẻ: học sinh thấy đề MỚI; bài đã nộp GIỮ câu trả lời học sinh đã chọn,
// còn ĐIỂM phần tự chấm được hệ thống CHẤM LẠI theo đề mới (vd sửa đáp án đúng bị nhập nhầm thì điểm đổi theo).
// Đề có đổi nội dung không (so câu hỏi / thẻ / đề bài / file đề)
export function contentChanged(oldAssignment, newAssignment) {
  const pick = (a) => JSON.stringify([a.content, a.attachments.map((f) => f.id)])
  return pick(oldAssignment) !== pick(newAssignment)
}

// Chấm lại các bài đã nộp của 1 bài tập theo đề mới. Trả về db mới.
//   Trắc nghiệm: cộng điểm các câu đúng theo đề mới (câu mới thêm coi như chưa làm, câu đã xóa bỏ qua).
//   Tự luận chấm tự động (bài nộp chưa được gia sư sửa điểm): chấm tự động lại theo đáp án mới.
//   Tự luận gia sư đã chấm từng câu: giữ điểm từng câu, chỉ cộng lại (câu bị xóa bỏ qua, vượt điểm câu mới thì lấy điểm câu).
export function regradeSubmissions(db, assignment) {
  const submissions = db.submissions.map((s) => {
    if (s.assignmentId !== assignment.id) return s
    if (assignment.type === 'quiz') return { ...s, score: quizScore(assignment, s.answers || {}) }
    if (isAutoEssay(assignment) && (s.autoGraded || !s.gradedAt)) return autoGradeEssay(assignment, s)
    if (s.questionScores) return { ...s, score: essayTotal(assignment, s.questionScores) }
    return s
  })
  return { ...db, submissions }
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

// ----- TRẮC NGHIỆM LÀM NHIỀU LẦN (13/10/2026) -----
export function maxAttemptsOf(assignment) {
  return assignment.type === 'quiz' ? assignment.maxAttempts || 1 : 1
}

// Số lần học sinh đã làm (bài nộp cũ chưa có attempts = 1 lần)
export function attemptsUsed(submission) {
  return submission ? submission.attempts || 1 : 0
}

// Học sinh còn được làm lại không: trắc nghiệm, còn lượt, chưa hết hạn
export function canRetake(assignment, submission) {
  return assignment.type === 'quiz' && !!submission && attemptsUsed(submission) < maxAttemptsOf(assignment) && !isExpired(assignment)
}

// Học sinh được xem đáp án đúng / bài làm chi tiết chưa: đã làm hết số lần, hoặc đã hết hạn nộp
export function canSeeAnswers(assignment, submission) {
  if (assignment.type !== 'quiz') return true
  return attemptsUsed(submission) >= maxAttemptsOf(assignment) || isExpired(assignment)
}

// Làm lại trắc nghiệm: ghi đè kết quả lần trước bằng lần mới nhất, tăng số lần làm (nhận xét của gia sư giữ nguyên)
export function retakeSubmission(assignment, submission, answers) {
  const now = nowLocal()
  return { ...submission, answers, score: quizScore(assignment, answers), updatedAt: now, gradedAt: now, attempts: attemptsUsed(submission) + 1 }
}

// Kiểm tra ô "Số lần làm bài". Trả về câu lỗi hoặc ''.
export function validateMaxAttempts(value) {
  const text = String(value).trim()
  if (!/^\d+$/.test(text) || Number(text) < 1 || Number(text) > MAX_ATTEMPTS_MAX) return `Số lần làm bài phải là số nguyên từ 1 đến ${MAX_ATTEMPTS_MAX}.`
  return ''
}

// Kiểm tra ô "Thời gian làm bài (phút)" (để trống = không giới hạn). Trả về câu lỗi hoặc ''.
export function validateTimeLimit(value) {
  const text = String(value).trim()
  if (text && (!/^\d+$/.test(text) || Number(text) < TIME_LIMIT_MIN || Number(text) > TIME_LIMIT_MAX)) {
    return `Thời gian làm bài phải là số nguyên từ ${TIME_LIMIT_MIN} đến ${TIME_LIMIT_MAX} phút.`
  }
  return ''
}

// Học sinh sửa được bài đã nộp: chỉ Tự luận gia sư chấm (không bật Chấm tự động), KHÔNG giới hạn thời gian (22/11/2026 – bài có giờ
// là bài làm trong thời gian cho phép, nộp rồi không sửa), chưa đến hạn và gia sư chưa chấm
export function canEditSubmission(assignment, submission) {
  return (
    !!submission &&
    assignment.type === 'essay' &&
    !isAutoEssay(assignment) &&
    !assignment.timeLimit &&
    !isExpired(assignment) &&
    !submission.gradedAt
  )
}

// ----- ĐIỂM THEO TỪNG CÂU (20/11/2026) -----
export const TOTAL_POINTS = 10 // tổng điểm các câu của 1 bài

// Làm tròn 2 chữ số thập phân (tránh lỗi cộng số thực, vd 3.33 + 3.33 + 3.34)
export function round2(value) {
  return Math.round(value * 100) / 100
}

// Chia đều 10 điểm cho n câu: [3.33, 3.33, 3.34] – câu cuối nhận phần dư để tổng đúng 10
export function splitPoints(n) {
  if (n <= 0) return []
  const base = Math.floor((TOTAL_POINTS / n) * 100) / 100
  const list = Array(n).fill(base)
  list[n - 1] = round2(TOTAL_POINTS - base * (n - 1))
  return list
}

// Điểm của từng câu { questionId: điểm }; câu chưa có points (dữ liệu cũ) -> chia đều 10 điểm
export function questionPoints(questions) {
  const equal = splitPoints(questions.length)
  const allSet = questions.every((q) => typeof q.points === 'number')
  const result = {}
  questions.forEach((q, index) => {
    result[q.id] = allSet ? q.points : equal[index]
  })
  return result
}

// Hiện điểm gọn: 2.5 -> '2,5'; 3 -> '3'
export function formatPoints(value) {
  return String(round2(value)).replace('.', ',')
}

// ----- TRẮC NGHIỆM NHIỀU ĐÁP ÁN ĐÚNG (21/11/2026) -----
// Các vị trí đáp án đúng của 1 câu (câu cũ chỉ có correctIndex -> [correctIndex]), xếp tăng dần
export function correctOf(question) {
  if (Array.isArray(question.correctIndexes)) return [...question.correctIndexes].sort((a, b) => a - b)
  return typeof question.correctIndex === 'number' ? [question.correctIndex] : []
}

// Câu có nhiều đáp án đúng không (học sinh chọn bằng ô tick)
export function isMultiAnswer(question) {
  return correctOf(question).length > 1
}

// Các vị trí học sinh đã chọn ở 1 câu (số -> [số], chưa chọn -> [])
export function chosenOf(answer) {
  if (Array.isArray(answer)) return [...answer].sort((a, b) => a - b)
  return typeof answer === 'number' ? [answer] : []
}

// Câu làm đúng: chọn ĐỦ mọi đáp án đúng và KHÔNG chọn đáp án sai nào (thiếu hoặc thừa đều 0 điểm)
export function isQuizCorrect(question, answer) {
  const correct = correctOf(question)
  const chosen = chosenOf(answer)
  return correct.length > 0 && chosen.length === correct.length && chosen.every((x, i) => x === correct[i])
}

// Chữ cái các đáp án đúng: 'A, C'
export function correctLetters(question) {
  return correctOf(question).map((i) => OPTION_LETTERS[i]).join(', ')
}

// Điểm trắc nghiệm: CỘNG điểm các câu làm đúng (20/11/2026 – trước là số câu đúng / tổng câu × 10)
export function quizScore(assignment, answers) {
  const questions = assignment.content.questions
  if (questions.length === 0) return 0 // bài chưa có câu hỏi
  const points = questionPoints(questions)
  return round2(questions.filter((q) => isQuizCorrect(q, answers[q.id])).reduce((sum, q) => sum + points[q.id], 0))
}

// ----- TỰ LUẬN MÁY CHẤM (20/11/2026) -----
// Bài tự luận có bật "Chấm tự động" không
export function isAutoEssay(assignment) {
  return assignment.type === 'essay' && !!assignment.content?.autoGrade
}

// Chuẩn hóa câu trả lời để so: chữ thường, gộp khoảng trắng, bỏ dấu câu ở cuối ('Hà  Nội.' -> 'hà nội')
export function normalizeAnswer(text) {
  return String(text || '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.,;:!?]+$/, '')
    .trim()
}

// Các đáp án được chấp nhận của 1 câu tự luận (đọc được câu cũ chỉ có 1 chuỗi answer)
export function acceptedAnswers(question) {
  const list = Array.isArray(question?.answers) ? question.answers : question?.answer ? [question.answer] : []
  return list.map((x) => String(x).trim()).filter(Boolean)
}

// Câu trả lời có giống 1 trong các đáp án gia sư nhập không (expected: 1 chuỗi hoặc mảng chuỗi)
export function isAnswerMatch(answer, expected) {
  const a = normalizeAnswer(answer)
  const keys = Array.isArray(expected) ? expected : [expected]
  return a !== '' && keys.some((key) => a === normalizeAnswer(key))
}

// Tổng điểm tự luận từ điểm từng câu (chỉ tính câu còn trong đề, không vượt điểm của câu)
export function essayTotal(assignment, questionScores) {
  const questions = essayQuestions(assignment)
  const points = questionPoints(questions)
  return round2(questions.reduce((sum, q) => sum + Math.min(Number(questionScores?.[q.id]) || 0, points[q.id]), 0))
}

// Chấm tự động 1 bài nộp tự luận: đúng đáp án -> đủ điểm câu, sai / bỏ trống -> 0. Trả về bài nộp mới.
export function autoGradeEssay(assignment, submission) {
  const questions = essayQuestions(assignment)
  const points = questionPoints(questions)
  const answers = essayAnswers(assignment, submission)
  const questionScores = {}
  questions.forEach((q) => {
    questionScores[q.id] = isAnswerMatch(answers[q.id], acceptedAnswers(q)) ? points[q.id] : 0
  })
  return {
    ...submission,
    questionScores,
    score: essayTotal(assignment, questionScores),
    gradedAt: submission.gradedAt || nowLocal(),
    autoGraded: true,
  }
}

// Học sinh xem được đáp án của bài tự luận chấm tự động chưa: chỉ khi đã hết hạn nộp (tránh chép đáp án cho bạn)
export function canSeeEssayKey(assignment) {
  return isAutoEssay(assignment) && isExpired(assignment)
}

// Kiểm tra ô điểm 1 câu khi gia sư chấm: số từ 0 đến điểm của câu, tối đa 2 chữ số thập phân
export function validateQuestionScore(value, max) {
  const text = String(value).trim().replace(',', '.')
  if (!text) return 'Vui lòng nhập điểm'
  if (!/^\d+(\.\d{1,2})?$/.test(text) || Number(text) > max) {
    return `Điểm phải từ 0 đến ${formatPoints(max)}, tối đa 2 chữ số thập phân.`
  }
  return ''
}

// Đáp án trắc nghiệm của bài nộp
export function quizChoices(assignment, submission) {
  return submission?.answers
}

// Số câu đúng (hiện "3/4 câu đúng")
export function countCorrect(assignment, answers) {
  return assignment.content.questions.filter((q) => isQuizCorrect(q, answers?.[q.id])).length
}

// Kết quả hiển thị ở cột Điểm: '8.5/10' | ''
export function resultText(assignment, submission) {
  if (!submission) return ''
  if (submission.score === null) return ''
  // Trắc nghiệm cho làm nhiều lần: ghi thêm số lần đã làm
  const tries = maxAttemptsOf(assignment) > 1 ? ` · lần ${attemptsUsed(submission)}/${maxAttemptsOf(assignment)}` : ''
  return `${formatPoints(submission.score)}/10${tries}`
}

// ---------------------------------------------------------------------
// 2. FORM TẠO / SỬA BÀI TẬP
// ---------------------------------------------------------------------
export function newQuestion() {
  return { id: newId('q'), text: '', options: ['', ''], correctIndexes: [], points: '' }
}

// ----- TỰ LUẬN NHIỀU CÂU (17/11/2026) -----
// Bài tự luận lưu content = { questions: [{ id, text, ai? }] }; học sinh trả lời từng câu: answers = { questionId: chữ }.
// 20/11/2026: gia sư chấm TỪNG CÂU (điểm câu cộng dồn) – xem HopChamBai.jsx. File đề / file bài làm (dữ liệu cũ) chung cho cả bài.
// Dữ liệu cũ: content = { prompt } -> coi là 1 câu; bài nộp cũ answers = chuỗi -> câu trả lời của câu đầu tiên.
export const NO_QUESTION_ID = '_' // bài chỉ có file đề, chưa có câu hỏi -> học sinh trả lời ở 1 ô chung

export function newEssayQuestion() {
  return { id: newId('e'), text: '', points: '', answers: [''] }
}

// Các câu hỏi tự luận của 1 bài (đọc được cả dữ liệu cũ { prompt })
export function essayQuestions(assignment) {
  const content = assignment.content || {}
  if (Array.isArray(content.questions)) return content.questions
  if (content.prompt) return [{ id: 'e1', text: content.prompt, ...(content.ai ? { ai: true } : {}) }]
  return []
}

// Các ô trả lời của học sinh: mỗi câu 1 ô; bài chỉ có file đề -> 1 ô chung (không có chữ đề)
export function essaySlots(assignment) {
  const questions = essayQuestions(assignment)
  return questions.length > 0 ? questions : [{ id: NO_QUESTION_ID, text: '' }]
}

// Câu trả lời tự luận của bài nộp dạng { questionId: chữ } (bài nộp cũ là 1 chuỗi -> gán cho ô đầu tiên)
export function essayAnswers(assignment, submission) {
  const answers = submission?.answers
  if (!answers) return {}
  if (typeof answers === 'string') return { [essaySlots(assignment)[0].id]: answers }
  return answers
}

// Bỏ câu trả lời trống trước khi lưu bài nộp
export function cleanEssayAnswers(answers) {
  const result = {}
  Object.entries(answers).forEach(([id, text]) => {
    // Hết giờ tự nộp mà câu đang quá dài: chỉ giữ ANSWER_MAX ký tự đầu (nộp tay thì đã bị chặn trước)
    if (text.trim()) result[id] = text.trim().slice(0, ANSWER_MAX)
  })
  return result
}

// Câu hỏi tự luận để lưu: bỏ câu trống; giữ điểm (chữ trong ô điểm) và các đáp án (khi bật Chấm tự động – bỏ ô trống, bỏ đáp án trùng)
export function cleanEssayQuestions(questions, autoGrade = false) {
  return questions
    .filter((q) => q.text.trim())
    .map((q) => ({
      id: q.id,
      text: q.text.trim(),
      points: q.points,
      ...(autoGrade
        ? { answers: acceptedAnswers(q).filter((x, i, all) => all.findIndex((y) => normalizeAnswer(y) === normalizeAnswer(x)) === i) }
        : {}),
      ...(q.ai ? { ai: true } : {}),
    }))
}

// ----- Điểm từng câu trong form (20/11/2026) -----
// form.customPoints = false: hệ thống tự chia đều 10 điểm mỗi khi thêm / xóa câu;
// gia sư sửa ô điểm 1 câu -> customPoints = true, từ đó giữ nguyên điểm gia sư nhập (có nút "Chia đều 10 điểm").
export function withEqualPoints(questions) {
  const list = splitPoints(questions.length)
  return questions.map((q, index) => ({ ...q, points: formatPoints(list[index]) }))
}

// Đổi chữ trong ô điểm thành số ('2,5' -> 2.5); không hợp lệ -> NaN
export function parsePoints(text) {
  const value = String(text ?? '').trim().replace(',', '.')
  return /^\d+(\.\d{1,2})?$/.test(value) ? Number(value) : NaN
}

// Tổng điểm đang nhập trong form
export function formPointsTotal(questions) {
  return round2(questions.reduce((sum, q) => sum + (parsePoints(q.points) || 0), 0))
}

// Gán điểm khi lưu: chưa tự sửa điểm -> chia đều cho các câu CÒN LẠI (đã bỏ câu trống); đã sửa -> lấy số gia sư nhập
function applyPoints(questions, customPoints) {
  const list = customPoints ? questions : withEqualPoints(questions)
  return list.map((q) => ({ ...q, points: parsePoints(q.points) }))
}

// Kiểm tra điểm các câu (chỉ khi gia sư tự sửa điểm): mỗi câu > 0, tối đa 2 chữ số thập phân, tổng = 10
function pointsErrors(cleaned, customPoints) {
  if (!customPoints || cleaned.length === 0) return { perQuestion: {}, total: '' }
  const perQuestion = {}
  cleaned.forEach((q) => {
    const value = parsePoints(q.points)
    if (Number.isNaN(value) || value <= 0 || value > TOTAL_POINTS) {
      perQuestion[q.id] = 'Điểm của câu từ 0,01 đến 10, tối đa 2 chữ số thập phân'
    }
  })
  const total = formPointsTotal(cleaned)
  return {
    perQuestion,
    total: total !== TOTAL_POINTS ? `Tổng điểm các câu phải bằng 10 (hiện là ${formatPoints(total)}).` : '',
  }
}

// Hạn nộp mặc định: 7 ngày sau, 21:00
export function defaultDueAt() {
  return `${addDays(todayISO(), 7)}T21:00`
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
    questions: withEqualPoints([newQuestion()]),
    essayQuestions: withEqualPoints([newEssayQuestion()]), // tự luận: nhiều câu hỏi (17/11/2026)
    autoGrade: false, // tự luận: bật "Chấm tự động" (20/11/2026)
    customPoints: false, // gia sư đã tự sửa điểm từng câu chưa (chưa -> tự chia đều 10 điểm)
    timeLimit: '', // thời gian làm bài trắc nghiệm (phút), trống = không giới hạn
    maxAttempts: '1', // trắc nghiệm: số lần được làm bài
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
    dueAt: a.dueAt || defaultDueAt(),
    assignTo: a.assignTo,
    studentIds: a.studentIds,
    attachments: a.attachments,
    questions: a.type === 'quiz' ? withSavedPoints(a.content.questions) : [newQuestion()],
    essayQuestions: a.type === 'essay' && essayQuestions(a).length > 0
      ? withSavedPoints(essayQuestions(a)).map(({ answer, ...q }) => {
          const keys = acceptedAnswers({ ...q, answer })
          return { ...q, answers: keys.length > 0 ? keys : [''] }
        })
      : [newEssayQuestion()],
    autoGrade: isAutoEssay(a),
    customPoints: hasCustomPoints(a.type === 'quiz' ? a.content.questions : essayQuestions(a)),
    timeLimit: a.timeLimit ? String(a.timeLimit) : '',
    maxAttempts: String(a.maxAttempts || 1),
    aiSource: a.aiSource || null,
  }
}

// Điểm đã lưu -> chữ trong ô điểm (bài cũ chưa có điểm -> chia đều)
function withSavedPoints(questions) {
  const points = questionPoints(questions)
  return questions.map((q) => ({ ...q, points: formatPoints(points[q.id]) }))
}

// Điểm đã lưu có khác chia đều không (khác -> coi như gia sư đã tự đặt điểm)
function hasCustomPoints(questions) {
  if (!questions.every((q) => typeof q.points === 'number')) return false
  const equal = splitPoints(questions.length)
  return questions.some((q, index) => q.points !== equal[index])
}

// Câu hỏi trắc nghiệm hợp lệ để lưu: bỏ đáp án trống, bỏ câu không có nội dung hoặc còn dưới 2 đáp án.
// Đáp án đúng được tính lại theo vị trí mới (đáp án đúng bị bỏ vì trống -> bỏ khỏi danh sách đáp án đúng).
export function cleanQuestions(questions) {
  const result = []
  questions.forEach((q) => {
    const text = q.text.trim()
    const kept = [] // [{ option, oldIndex }]
    q.options.forEach((o, index) => {
      if (o.trim()) kept.push({ option: o.trim(), oldIndex: index })
    })
    if (!text || kept.length < MIN_OPTIONS) return
    const oldCorrect = correctOf(q)
    const newCorrect = kept.map((k, index) => (oldCorrect.includes(k.oldIndex) ? index : -1)).filter((i) => i !== -1)
    result.push({
      id: q.id,
      text,
      options: kept.map((k) => k.option),
      correctIndexes: newCorrect,
      points: q.points, // chữ trong ô điểm – đổi thành số ở contentFromForm
      ...(q.ai ? { ai: true } : {}), // câu lấy từ AI
    })
  })
  return result
}

// Kiểm tra form. Trả về object lỗi (không có lỗi -> {}).
// Chỉ báo các lỗi cần thiết; ô trống dùng giá trị mặc định (tiêu đề, hạn nộp), câu / thẻ trống tự bỏ qua.
//   checkDue: kiểm tra hạn nộp phải sau hiện tại (bài mới, khi đổi hạn nộp, khi giao bài)
//   requireContent: bài GIAO cho học sinh (bấm Giao bài / bài đã giao) phải có ít nhất 1 câu hỏi;
//                   lúc tạo, lưu nháp thì KHÔNG bắt buộc (13/10/2026)
//   limited:  bài đã có bài nộp -> chỉ kiểm tra Tiêu đề, Hạn nộp
export function validateAssignmentForm(form, { checkDue, limited, requireContent = false }) {
  const errors = {}
  // Tiêu đề BẮT BUỘC (14/10/2026 – không còn tự đặt "Bài tập ngày dd/mm")
  if (!form.title.trim()) errors.title = 'Vui lòng nhập tiêu đề'
  else if (form.title.trim().length > TITLE_MAX) errors.title = `Tiêu đề tối đa ${TITLE_MAX} ký tự`
  if (checkDue && form.dueAt && form.dueAt <= nowLocal()) {
    errors.dueAt = 'Hạn nộp phải sau thời điểm hiện tại.'
  }
  if (limited) return errors

  // Nội dung theo loại bài
  if (form.type === 'quiz') {
    const questions = cleanQuestions(form.questions)
    if (requireContent && questions.length === 0) errors.content = 'Vui lòng thêm ít nhất 1 câu hỏi.'
    if (questions.length > QUESTIONS_MAX) errors.content = `Không được vượt quá ${QUESTIONS_MAX} câu`
    const questionErrors = {}
    form.questions.forEach((q) => {
      if (!q.text.trim()) return // câu chưa có nội dung: tự bỏ qua khi lưu
      const filled = q.options.filter((o) => o.trim()).length // số đáp án đã nhập
      if (filled < MIN_OPTIONS || filled > MAX_OPTIONS) {
        questionErrors[q.id] = `Mỗi câu có từ ${MIN_OPTIONS} đến ${MAX_OPTIONS} đáp án`
        return
      }
      const cleaned = questions.find((x) => x.id === q.id)
      if (cleaned && cleaned.correctIndexes.length === 0) questionErrors[q.id] = 'Vui lòng chọn ít nhất 1 đáp án đúng'
    })
    const pe = pointsErrors(questions, form.customPoints)
    Object.entries(pe.perQuestion).forEach(([id, message]) => {
      if (!questionErrors[id]) questionErrors[id] = message
    })
    if (pe.total) errors.points = pe.total
    if (Object.keys(questionErrors).length > 0) errors.questions = questionErrors
    if (validateTimeLimit(form.timeLimit)) errors.timeLimit = validateTimeLimit(form.timeLimit)
    if (form.type === 'quiz' && validateMaxAttempts(form.maxAttempts)) errors.maxAttempts = validateMaxAttempts(form.maxAttempts)
  }
  if (form.type === 'essay') {
    // Ít nhất 1 câu hỏi (17/11/2026: bỏ file đề); mỗi câu tối đa PROMPT_MAX ký tự (ô nhập đã chặn), tối đa 100 câu
    const questions = cleanEssayQuestions(form.essayQuestions, form.autoGrade)
    if (questions.length === 0) errors.prompt = 'Vui lòng nhập ít nhất 1 câu hỏi'
    else if (questions.length > QUESTIONS_MAX) errors.prompt = `Không được vượt quá ${QUESTIONS_MAX} câu`
    // Lỗi từng câu: điểm sai, thiếu đáp án khi bật Chấm tự động
    const pe = pointsErrors(questions, form.customPoints)
    const questionErrors = { ...pe.perQuestion }
    if (form.autoGrade) {
      questions.forEach((q) => {
        if (q.answers.length === 0 && !questionErrors[q.id]) questionErrors[q.id] = 'Vui lòng nhập ít nhất 1 đáp án (bài bật Chấm tự động)'
      })
    }
    if (pe.total) errors.points = pe.total
    if (Object.keys(questionErrors).length > 0) errors.essayQuestions = questionErrors
    if (validateTimeLimit(form.timeLimit)) errors.timeLimit = validateTimeLimit(form.timeLimit)
  }
  return errors
}

// Nội dung theo loại bài (chỉ giữ phần đúng loại, đã bỏ câu / thẻ trống)
export function contentFromForm(form) {
  if (form.type === 'quiz') return { questions: applyPoints(cleanQuestions(form.questions), form.customPoints) }
  return {
    autoGrade: !!form.autoGrade,
    questions: applyPoints(cleanEssayQuestions(form.essayQuestions, form.autoGrade), form.customPoints),
  }
}

// Bài trắc nghiệm chưa có câu hỏi nào (được tạo và lưu, nhưng chưa giao cho học sinh được)
export function isEmptyContent(assignment) {
  if (assignment.type === 'quiz') return assignment.content.questions.length === 0
  return false
}

// Hồ sơ học sinh đang trong lớp
export function activeStudentIds(db, classId) {
  return db.classMembers.filter((m) => m.classId === classId && m.status === 'active').map((m) => m.studentId)
}

// Tên buổi học để chọn trong form: 'Buổi 5 · Thứ 3, 29/09/2026 · 18:00-19:30'
export function sessionLabel(db, classItem, session) {
  const number = getSessionNumbers(db, classItem, session.date)[session.id]
  return `${number ? `Buổi ${number} · ` : ''}${formatSessionTime(session)}`
}

// ---------------------------------------------------------------------
// 3. NỘP BÀI, CHẤM BÀI
// ---------------------------------------------------------------------
// data: { answers, files } tùy loại bài
export function createSubmission(assignment, profileId, data) {
  const now = nowLocal()
  const isAuto = assignment.type === 'quiz'
  const base = {
    id: newId('b'),
    assignmentId: assignment.id,
    studentId: profileId,
    submittedAt: now,
    updatedAt: null,
    answers: data.answers ?? null,
    files: data.files || [],
    score: assignment.type === 'quiz' ? quizScore(assignment, data.answers) : null,
    comment: null,
    gradedAt: isAuto ? now : null, // trắc nghiệm: có kết quả ngay khi nộp
  }
  // Tự luận bật Chấm tự động: chấm ngay khi nộp (20/11/2026)
  return isAutoEssay(assignment) ? autoGradeEssay(assignment, base) : base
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
// Đáp án được lưu theo từng lần chọn nên rời trang vẫn giữ.
// 26/10/2026: HẾT GIỜ làm bài thì tự nộp; còn TỚI HẠN NỘP mà chưa nộp thì KHÔNG nộp – tính là không làm (Quá hạn).
// ---------------------------------------------------------------------
export function timeLimitFromForm(form) {
  return form.timeLimit.trim() ? Number(form.timeLimit.trim()) : null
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

// Thời điểm kết thúc 1 lượt làm: hết giờ hoặc tới hạn nộp, lấy cái đến trước
export function attemptEndMs(assignment, attempt) {
  return Math.min(attempt.startedMs + assignment.timeLimit * 60000, dueMs(assignment))
}

// Lượt làm kết thúc vì HẾT GIỜ (true -> tự nộp) hay vì TỚI HẠN NỘP trước (false -> không nộp, tính là không làm)
export function attemptEndsByTimeLimit(assignment, attempt) {
  return attempt.startedMs + assignment.timeLimit * 60000 <= dueMs(assignment)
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
