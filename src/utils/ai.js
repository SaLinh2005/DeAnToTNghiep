// =====================================================================
// AI ĐỀ XUẤT BÀI TẬP (GĐ5e – UC9 9.2) – CHỈ MÔ PHỎNG, không gọi API thật.
// - "Phân tích tài liệu": đoán môn từ tên tệp, lấy tài liệu mẫu của môn đó (data/aiSampleDocs.js).
// - "Đề xuất": lấy câu hỏi soạn sẵn theo phần + mức độ + loại bài (data/aiQuestionBank.js).
// - Tham khảo kết quả học tập: điểm các bài đã chấm gần đây để gợi ý mức độ.
// =====================================================================
import { aiQuestionBank } from '../data/aiQuestionBank'
import { findSampleDoc, aiSampleDocs } from '../data/aiSampleDocs'
import { newId } from './assignments'
import { normalizeText } from './format'

export const AI_LEVELS = {
  easy: 'Dễ',
  medium: 'Trung bình',
  hard: 'Khó',
}

// Mức gần nhất khi không đủ câu ở mức đã chọn
const NEAREST_LEVELS = {
  easy: ['medium', 'hard'],
  medium: ['easy', 'hard'],
  hard: ['medium', 'easy'],
}

export const AI_COUNT_MIN = 1
export const AI_COUNT_MAX = 20
export const AI_COUNT_DEFAULT = 5

// ---------------------------------------------------------------------
// 1. TẢI TÀI LIỆU: PDF, DOCX, TXT, tối đa 20 MB (tệp chỉ dùng để "phân tích", không lưu lại)
// ---------------------------------------------------------------------
const DOC_EXTENSIONS = ['pdf', 'docx', 'txt']
export const AI_DOC_ACCEPT = '.pdf,.docx,.txt'
const DOC_MAX_SIZE = 20 * 1024 * 1024

export function checkAiDocument(file) {
  const extension = file.name.includes('.') ? file.name.split('.').pop().toLowerCase() : ''
  if (!DOC_EXTENSIONS.includes(extension)) return 'Chỉ nhận tài liệu PDF, DOCX, TXT.'
  if (file.size > DOC_MAX_SIZE) return 'Tệp vượt quá 20 MB.'
  return ''
}

// "Phân tích" tài liệu (mô phỏng): đoán môn từ TÊN TỆP tài liệu (24/10/2026 – lớp không còn ô Môn học),
// rồi lấy tài liệu mẫu của môn đó. Không đoán được thì dùng tài liệu mẫu đầu tiên.
const SUBJECT_KEYWORDS = [
  { subject: 'Tiếng Anh', words: ['anh', 'english', 'ielts', 'toeic', 'writing', 'reading', 'grammar', 'vocab'] },
  { subject: 'Hóa học', words: ['hoa', 'chem'] },
  { subject: 'Toán', words: ['toan', 'math', 'dai so', 'hinh hoc', 'phuong trinh'] },
]

function guessSubject(fileName) {
  // 'De-on-tap_Hoa.pdf' -> 'de on tap hoa pdf' (bỏ dấu, chữ thường)
  const text = ` ${normalizeText(fileName).replace(/[^a-z0-9]+/g, ' ')} `
  const found = SUBJECT_KEYWORDS.find((item) => item.words.some((w) => text.includes(` ${w}`)))
  return found ? found.subject : null
}

export function analyzeDocument(fileName) {
  return findSampleDoc(guessSubject(fileName)) || aiSampleDocs[0]
}

// ---------------------------------------------------------------------
// 2. THAM KHẢO KẾT QUẢ HỌC TẬP -> gợi ý mức độ
// profileIds: học sinh cần xem (1 em hoặc cả lớp)
// Kết quả: { average, items: [{ id, title, average }], suggestion } (chưa có điểm -> average = null)
// ---------------------------------------------------------------------
function round1(value) {
  return Math.round(value * 10) / 10
}

export function suggestLevel(average) {
  if (average === null) return null
  if (average < 5) return 'easy'
  if (average < 8) return 'medium'
  return 'hard'
}

export function getLearningReference(db, classId, profileIds) {
  const classAssignments = db.assignments.filter((a) => a.classId === classId && a.status === 'assigned')
  // Bài làm đã chấm, có điểm của các học sinh cần xem
  const graded = db.submissions.filter(
    (s) => s.gradedAt && s.score !== null && profileIds.includes(s.studentId) && classAssignments.some((a) => a.id === s.assignmentId)
  )

  // Nhóm theo bài tập, lấy 3 bài được chấm gần nhất
  const groups = []
  graded.forEach((s) => {
    let group = groups.find((g) => g.id === s.assignmentId)
    if (!group) {
      group = { id: s.assignmentId, scores: [], lastGradedAt: '' }
      groups.push(group)
    }
    group.scores.push(s.score)
    if (s.gradedAt > group.lastGradedAt) group.lastGradedAt = s.gradedAt
  })
  const recent = groups.sort((a, b) => b.lastGradedAt.localeCompare(a.lastGradedAt)).slice(0, 3)
  if (recent.length === 0) return { average: null, items: [], suggestion: null }

  const allScores = recent.flatMap((g) => g.scores)
  const average = round1(allScores.reduce((sum, x) => sum + x, 0) / allScores.length)
  const items = recent.map((g) => ({
    id: g.id,
    title: classAssignments.find((a) => a.id === g.id).title,
    average: round1(g.scores.reduce((sum, x) => sum + x, 0) / g.scores.length),
  }))
  return { average, items, suggestion: suggestLevel(average) }
}

// ---------------------------------------------------------------------
// 3. ĐỀ XUẤT CÂU HỎI TỪ BỘ CÂU HỎI SOẠN SẴN
// ---------------------------------------------------------------------
// Tất cả câu hỏi / đề của 1 phần, 1 mức độ, 1 loại bài
// Kết quả: [{ bankId, sectionId, level, data }] (data: câu hỏi / chữ đề bài)
function bankItems(sectionId, level, type) {
  return aiQuestionBank
    .filter((e) => e.sectionId === sectionId && e.level === level && e.type === type)
    .flatMap((e) => {
      if (type === 'quiz') return e.questions.map((x) => ({ bankId: x.id, sectionId, level, data: x }))
      return [{ bankId: e.id, sectionId, level, data: e.prompt }]
    })
}

// Danh sách ứng viên của 1 phần theo thứ tự ưu tiên:
// đúng mức độ (câu chưa vừa đưa trước) -> mức gần nhất (câu chưa vừa đưa trước)
function candidates(sectionId, level, type, exclude) {
  return [level, ...NEAREST_LEVELS[level]].flatMap((lvl) => {
    const items = bankItems(sectionId, lvl, type)
    return [...items.filter((x) => !exclude.includes(x.bankId)), ...items.filter((x) => exclude.includes(x.bankId))]
  })
}

// Đề xuất câu hỏi / đề bài.
//   type: loại bài của form; sections: [{ id, title }]; level; count (chỉ trắc nghiệm)
//   exclude: bankId của lần đề xuất vừa rồi (bấm "Tạo lại" thì tránh trùng nếu còn câu khác)
// Kết quả: { items: [{ bankId, sectionTitle, level, data }], note }
export function generateSuggestions({ type, sections, level, count, exclude = [] }) {
  const titleOf = (sectionId) => sections.find((s) => s.id === sectionId).title
  const lists = sections.map((s) => candidates(s.id, level, type, exclude))

  // Trắc nghiệm và Tự luận (17/11/2026 – tự luận cũng đề xuất nhiều câu): chia đều số câu giữa các phần
  const chosen = []
  const used = lists.map(() => 0) // đã lấy bao nhiêu ứng viên của mỗi phần
  sections.forEach((_, i) => {
    const quota = Math.floor(count / sections.length) + (i < count % sections.length ? 1 : 0)
    const taken = lists[i].slice(0, quota)
    used[i] = taken.length
    chosen.push(...taken)
  })
  // Phần nào thiếu câu thì lấy bù từ các phần còn câu
  let added = true
  while (chosen.length < count && added) {
    added = false
    lists.forEach((list, i) => {
      if (chosen.length < count && used[i] < list.length) {
        chosen.push(list[used[i]])
        used[i] += 1
        added = true
      }
    })
  }

  const unit = 'câu'
  const exact = chosen.filter((x) => x.level === level).length
  const extra = chosen.length - exact
  let note = ''
  if (exact < count) {
    note = `Chỉ tìm được ${exact} ${unit} phù hợp.`
    if (extra > 0) note += ` Đã lấy thêm ${extra} ${unit} ở mức độ gần nhất.`
  }
  return { items: chosen.map((x) => ({ ...x, sectionTitle: titleOf(x.sectionId) })), note }
}

// Đổi 1 câu đề xuất thành câu hỏi của form (id mới, có nhãn AI)
export function toFormItem(type, suggestion) {
  if (type === 'essay') return { id: newId('e'), text: suggestion.data, ai: true } // tự luận: data là chữ đề của câu
  return { ...suggestion.data, id: newId('q'), ai: true }
}

// Tiêu đề gợi ý: 'Luyện tập: Hiện tại đơn, Quá khứ đơn - Dễ'
export function suggestTitle(sectionTitles, level) {
  return `Luyện tập: ${sectionTitles.join(', ')} - ${AI_LEVELS[level]}`
}
