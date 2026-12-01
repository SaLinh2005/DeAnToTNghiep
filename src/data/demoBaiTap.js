// =====================================================================
// DỮ LIỆU MẪU BÀI TẬP THEO NGHIỆP VỤ MỚI (24/10/2026, DATA_VERSION 33)
// - Menu "Bài tập" là KHO bài tập của gia sư: bài tạo ra CHƯA gắn lớp nào (classId = null, sessionId = null, status 'draft').
// - Giao bài CHỈ ở buổi học: chọn 1 bài trong kho -> tạo 1 bản ĐÃ GIAO của lớp, BẮT BUỘC gắn buổi học (sourceId = bài trong kho).
// Hàm này chạy SAU các hàm demo khác (storage.js getInitialData) để sửa dữ liệu mẫu cũ cho đúng nghiệp vụ:
//   1. Bài đã giao chưa gắn buổi -> gắn vào buổi gần nhất của lớp (buổi trước / đúng ngày giao, không có thì buổi sau đó).
//   2. Bài nháp cũ của lớp -> chuyển vào kho.
//   3. Mỗi bài đã giao (cùng gia sư, cùng tiêu đề tính là 1) -> có 1 bài tương ứng trong kho.
//   4. (27/10/2026) Gắn tài liệu mẫu (menu Tài liệu) vào các buổi đã học gần đây của mỗi lớp – withSessionDocuments.
// =====================================================================
import { listClassSessions, materialize } from '../utils/sessions'
import { addDays, nowLocal } from '../utils/dates'
import { todayISO } from '../utils/format'
import { normalizeText } from '../utils/format'

// Tìm buổi học để gắn bài: buổi chưa hủy gần nhất trước / đúng ngày giao; không có thì buổi đầu tiên sau đó
function findSessionFor(db, classItem, date) {
  const list = listClassSessions(db, classItem, classItem.startDate, addDays(date, 60)).filter((s) => s.status !== 'cancelled')
  const before = list.filter((s) => s.date <= date)
  return before.length > 0 ? before[before.length - 1] : list[0] || null
}

// Bài trong kho được tạo từ 1 bài đã giao (bỏ phần giao: lớp, buổi, hạn nộp, người nhận...)
function toBankItem(assignment, id) {
  return {
    ...assignment,
    id,
    classId: null,
    sessionId: null,
    status: 'draft',
    dueAt: null,
    assignTo: 'class',
    studentIds: [],
    timeLimit: null,
    maxAttempts: 1,
    assignedAt: null,
    sourceId: null,
  }
}

export function withAssignmentBank(data) {
  let db = data
  const bank = [] // bài trong kho
  const others = [] // bài đã giao của lớp

  db.assignments.forEach((a) => {
    // 2. Bài nháp cũ của lớp -> vào kho
    if (a.status === 'draft') {
      bank.push(toBankItem(a, a.id))
      return
    }
    let item = a
    // 1. Gắn buổi học nếu chưa có
    if (!item.sessionId) {
      const classItem = db.classes.find((c) => c.id === item.classId)
      const date = (item.assignedAt || item.createdAt).slice(0, 10)
      const session = classItem ? findSessionFor(db, classItem, date) : null
      if (session) {
        const saved = materialize(db, session)
        db = saved.db
        item = { ...item, sessionId: saved.session.id }
      }
    }
    others.push(item)
  })

  // 3. Mỗi bài đã giao có 1 bài trong kho (cùng gia sư + cùng tiêu đề dùng chung 1 bài)
  const linked = others.map((a) => {
    let source = bank.find((b) => b.tutorId === a.tutorId && b.title === a.title)
    if (!source) {
      source = toBankItem(a, `kb_${a.id}`)
      bank.push(source)
    }
    return { ...a, sourceId: source.id }
  })

  return withSessionDocuments(withFileSubmissions({ ...db, assignments: [...bank, ...EXTRA_BANK.map(makeBankItem), ...linked] }))
}

// ---------------------------------------------------------------------
// TÀI LIỆU MẪU GẮN VÀO BUỔI HỌC (27/10/2026): để học sinh / phụ huynh thấy tài liệu khi mở buổi học.
// Mỗi lớp: 4 buổi đã học gần nhất (chưa hủy, chưa có tài liệu) + buổi sắp tới gần nhất, mỗi buổi 1 tài liệu của gia sư lớp đó
// (lấy lần lượt trong menu Tài liệu của gia sư). Gia sư chưa có tài liệu nào thì bỏ qua.
// ---------------------------------------------------------------------
// 14/11/2026: chỉ gắn tài liệu ĐÚNG MÔN của lớp (trước đây lấy lần lượt mọi tài liệu của gia sư -> buổi Toán 7 có tài liệu Ngữ văn).
// Từ khóa có trong tên tệp của từng lớp; lớp không có trong danh sách thì dùng mọi tài liệu của gia sư như cũ.
const CLASS_DOC_KEYS = {
  c1: ['can-bac-hai', 'he-phuong-trinh', 'ham-so-bac-nhat'],
  c2: ['Toan-6'],
  c3: ['IELTS'],
  c4: ['Hoa-10'],
  c6: ['English-7'],
  c7: ['Toan-7'],
  c8: ['Ngu-van-9'],
  c9: ['Tieng-Anh-giao-tiep', 'School-life'],
  c10: ['Vat-ly-8'],
  c11: ['Hoa-11'],
  c12: ['Hoa-12'],
  c13: ['Hoa-9'],
}

function withSessionDocuments(data) {
  let db = data
  const today = todayISO()
  let count = 0
  db.classes.forEach((classItem) => {
    const keys = CLASS_DOC_KEYS[classItem.id]
    const docs = db.documents.filter(
      (d) => d.tutorId === classItem.tutorId && (!keys || keys.some((k) => d.name.includes(k)))
    )
    if (docs.length === 0) return
    const list = listClassSessions(db, classItem, addDays(today, -60), addDays(today, 14)).filter(
      (s) => s.status !== 'cancelled' && !db.sessionDocuments.some((d) => d.sessionId === s.id)
    )
    const past = list.filter((s) => s.date <= today).slice(-4)
    const next = list.filter((s) => s.date > today).slice(0, 1)
    ;[...past, ...next].forEach((session, i) => {
      const saved = materialize(db, session)
      db = saved.db
      count += 1
      const doc = docs[i % docs.length]
      db = {
        ...db,
        sessionDocuments: [...db.sessionDocuments, { id: `d_demo${count}`, sessionId: saved.session.id, documentId: doc.id, addedAt: session.date }],
      }
    })
  })
  return db
}

// ---------------------------------------------------------------------
// BÀI MẪU THÊM VÀO KHO (26/10/2026): bài soạn sẵn, CHƯA giao lần nào (kho của thầy Minh – IELTS, cô Lan – Tiếng Anh 7, thầy Nam – Hóa học)
// ---------------------------------------------------------------------
// Câu trắc nghiệm gọn: [nội dung, [đáp án...], vị trí đáp án đúng]
function q(id, text, options, correctIndex) {
  return { id, text, options, correctIndex }
}

function makeBankItem(item) {
  return {
    sessionId: null, classId: null, description: null, status: 'draft', dueAt: null, assignTo: 'class', studentIds: [],
    attachments: [], timeLimit: null, maxAttempts: 1, aiGenerated: false, aiSource: null, assignedAt: null, sourceId: null,
    ...item,
  }
}

const EXTRA_BANK = [
  // ----- Thầy Minh (u3) – IELTS -----
  {
    id: 'kb_x1', tutorId: 'u3', type: 'quiz', title: 'IELTS Vocabulary: Education', createdAt: '2026-09-10T20:00',
    description: 'Chọn từ phù hợp nhất cho mỗi câu.',
    content: { questions: [
      q('x1q1', 'Students who fail the exam may have to ___ the course.', ['retake', 'remake', 'replay', 'return'], 0),
      q('x1q2', 'A ___ is money given to a student to help pay for their studies.', ['salary', 'scholarship', 'fee', 'loan'], 1),
      q('x1q3', 'Online courses offer more ___ for working adults.', ['rigidity', 'flexibility', 'difficulty', 'pressure'], 1),
      q('x1q4', 'The ___ of a university course is the list of topics it covers.', ['syllabus', 'diploma', 'campus', 'lecture'], 0),
    ] },
  },
  {
    id: 'kb_x2', tutorId: 'u3', type: 'essay', title: 'Writing Task 1: Line graph – Internet users', createdAt: '2026-09-18T20:30',
    description: 'Viết ít nhất 150 từ, trong 20 phút.',
    content: { prompt: 'The line graph shows the percentage of people using the Internet in three countries from 2000 to 2020.\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.' },
  },
  {
    id: 'kb_x3', tutorId: 'u3', type: 'quiz', title: 'IELTS Grammar: Passive voice', createdAt: '2026-09-25T20:00',
    description: 'Chọn dạng bị động đúng.',
    content: { questions: [
      q('x3q1', 'The new library ___ last year.', ['built', 'was built', 'has built', 'is building'], 1),
      q('x3q2', 'English ___ in many countries around the world.', ['speaks', 'is spoken', 'spoken', 'is speaking'], 1),
      q('x3q3', 'The results ___ next week.', ['will announce', 'will be announced', 'announced', 'are announcing'], 1),
      q('x3q4', 'The essay must ___ before Friday.', ['submit', 'be submitted', 'submitted', 'submitting'], 1),
      q('x3q5', 'Many trees ___ by the storm yesterday.', ['were destroyed', 'destroyed', 'are destroyed', 'have destroyed'], 0),
    ] },
  },
  {
    id: 'kb_x4', tutorId: 'u3', type: 'essay', title: 'Speaking Part 2: Describe a book you enjoyed', createdAt: '2026-10-05T21:00',
    description: 'Ghi âm hoặc viết dàn ý trả lời trong 2 phút.',
    content: { prompt: 'Describe a book you enjoyed reading.\nYou should say:\n- what the book was\n- when you read it\n- what it was about\nand explain why you enjoyed it.' },
  },
  // ----- Cô Lan (u2) – Tiếng Anh 7 -----
  {
    id: 'kb_x5', tutorId: 'u2', type: 'quiz', title: 'English 7 – Unit 4: Music and Arts', createdAt: '2026-09-20T17:30',
    description: 'Chọn đáp án đúng.',
    content: { questions: [
      q('x5q1', 'My sister can play the ___ very well.', ['piano', 'painting', 'museum', 'gallery'], 0),
      q('x5q2', 'We went to the ___ to see a new exhibition.', ['stadium', 'art gallery', 'cinema', 'market'], 1),
      q('x5q3', 'He is interested ___ classical music.', ['on', 'at', 'in', 'with'], 2),
      q('x5q4', 'Mai sings as ___ as her mother.', ['good', 'well', 'better', 'best'], 1),
    ] },
  },
  {
    id: 'kb_x6', tutorId: 'u2', type: 'essay', title: 'English 7 – Viết đoạn văn về món ăn yêu thích', createdAt: '2026-10-02T17:30',
    description: 'Khoảng 60–80 từ.',
    content: { prompt: 'Write a paragraph (60–80 words) about your favourite food.\nWhat is it? How is it made? Why do you like it?' },
  },
  {
    id: 'kb_x7', tutorId: 'u2', type: 'quiz', title: 'English 7 – Past simple', createdAt: '2026-10-09T17:30',
    description: 'Chia động từ ở thì quá khứ đơn.',
    content: { questions: [
      q('x7q1', 'Yesterday I ___ to school by bike.', ['go', 'went', 'goes', 'going'], 1),
      q('x7q2', 'They ___ football last Sunday.', ['play', 'plays', 'played', 'playing'], 2),
      q('x7q3', '___ you watch TV last night?', ['Do', 'Did', 'Does', 'Were'], 1),
    ] },
  },
  // ----- Thầy Nam (u4) – Hóa học (01/11/2026: thêm 8 bài cho kho nhiều hơn) -----
  {
    id: 'kb_x8', tutorId: 'u4', type: 'quiz', title: 'Hóa 9 – Tính chất của axit', createdAt: '2026-09-08T21:00',
    description: 'Ôn tập tính chất hóa học chung của axit.',
    content: { questions: [
      q('x8q1', 'Dung dịch axit làm quỳ tím chuyển sang màu gì?', ['Xanh', 'Đỏ', 'Không đổi màu', 'Tím đậm'], 1),
      q('x8q2', 'Kim loại nào KHÔNG tác dụng với dung dịch HCl?', ['Fe', 'Zn', 'Cu', 'Mg'], 2),
      q('x8q3', 'Axit tác dụng với bazơ tạo thành', ['Muối và nước', 'Muối và khí H₂', 'Oxit và nước', 'Chỉ có muối'], 0),
      q('x8q4', 'Khí sinh ra khi cho Zn vào dung dịch H₂SO₄ loãng là', ['O₂', 'SO₂', 'H₂', 'CO₂'], 2),
      q('x8q5', 'Chất nào là axit mạnh?', ['H₂CO₃', 'H₂S', 'HCl', 'CH₃COOH'], 2),
    ] },
  },
  {
    id: 'kb_x9', tutorId: 'u4', type: 'quiz', title: 'Hóa 9 – Bazơ và muối', createdAt: '2026-09-14T21:00',
    description: 'Chọn đáp án đúng.',
    content: { questions: [
      q('x9q1', 'Bazơ nào tan được trong nước?', ['Cu(OH)₂', 'Fe(OH)₃', 'NaOH', 'Mg(OH)₂'], 2),
      q('x9q2', 'Dung dịch NaOH làm phenolphtalein chuyển sang màu', ['Đỏ', 'Xanh', 'Vàng', 'Không màu'], 0),
      q('x9q3', 'Cặp chất nào phản ứng tạo kết tủa trắng?', ['NaCl + KNO₃', 'BaCl₂ + Na₂SO₄', 'HCl + NaOH', 'KCl + NaNO₃'], 1),
      q('x9q4', 'Nhiệt phân Cu(OH)₂ thu được', ['Cu và H₂O', 'CuO và H₂O', 'Cu₂O và H₂', 'CuO và H₂'], 1),
    ] },
  },
  {
    id: 'kb_x10', tutorId: 'u4', type: 'essay', title: 'Hóa 9 – Bài toán dung dịch HCl', createdAt: '2026-09-21T21:00',
    description: 'Trình bày lời giải đầy đủ, ghi rõ phương trình.',
    content: { prompt: 'Cho 5,6 gam sắt tác dụng vừa đủ với dung dịch HCl 2M.\na) Viết phương trình hóa học.\nb) Tính thể tích khí H₂ sinh ra (đktc).\nc) Tính thể tích dung dịch HCl đã dùng.' },
  },
  {
    id: 'kb_x11', tutorId: 'u4', type: 'quiz', title: 'Hóa 11 – Cân bằng hóa học', createdAt: '2026-09-27T21:00',
    description: 'Nguyên lí chuyển dịch cân bằng Le Chatelier.',
    content: { questions: [
      q('x11q1', 'Với phản ứng N₂ + 3H₂ ⇌ 2NH₃ (tỏa nhiệt), tăng nhiệt độ thì cân bằng chuyển dịch theo chiều', ['Thuận', 'Nghịch', 'Không chuyển dịch', 'Không xác định'], 1),
      q('x11q2', 'Với phản ứng trên, tăng áp suất thì cân bằng chuyển dịch theo chiều', ['Thuận', 'Nghịch', 'Không chuyển dịch', 'Không xác định'], 0),
      q('x11q3', 'Chất xúc tác có tác dụng', ['Làm cân bằng chuyển dịch theo chiều thuận', 'Làm tăng hằng số cân bằng', 'Giúp phản ứng nhanh đạt cân bằng', 'Làm cân bằng chuyển dịch theo chiều nghịch'], 2),
      q('x11q4', 'Hằng số cân bằng Kc chỉ phụ thuộc vào', ['Nồng độ', 'Áp suất', 'Nhiệt độ', 'Chất xúc tác'], 2),
    ] },
  },
  {
    id: 'kb_x12', tutorId: 'u4', type: 'quiz', title: 'Hóa 11 – pH của dung dịch', createdAt: '2026-10-03T21:00',
    description: 'Tính nhanh pH, không dùng máy tính.',
    content: { questions: [
      q('x12q1', 'Dung dịch HCl 0,01M có pH bằng', ['1', '2', '12', '13'], 1),
      q('x12q2', 'Dung dịch NaOH 0,001M có pH bằng', ['3', '10', '11', '12'], 2),
      q('x12q3', 'Dung dịch có pH = 7 là dung dịch', ['Axit', 'Bazơ', 'Trung tính', 'Muối axit'], 2),
      q('x12q4', 'Pha loãng dung dịch HCl pH = 2 lên 10 lần thì pH bằng', ['1', '2', '3', '4'], 2),
      q('x12q5', 'Môi trường của dung dịch Na₂CO₃ là', ['Axit', 'Bazơ', 'Trung tính', 'Lưỡng tính'], 1),
    ] },
  },
  {
    id: 'kb_x13', tutorId: 'u4', type: 'essay', title: 'Hóa 11 – Nhận biết dung dịch', createdAt: '2026-10-10T21:00',
    description: 'Chỉ dùng thêm 1 thuốc thử.',
    content: { prompt: 'Có 4 lọ mất nhãn đựng các dung dịch: NaCl, Na₂SO₄, Na₂CO₃, NaNO₃.\nChỉ dùng thêm một thuốc thử, hãy trình bày cách nhận biết từng dung dịch và viết phương trình hóa học minh họa.' },
  },
  {
    id: 'kb_x14', tutorId: 'u4', type: 'quiz', title: 'Hóa 12 – Este và lipit', createdAt: '2026-10-17T21:00',
    description: 'Chọn đáp án đúng.',
    content: { questions: [
      q('x14q1', 'Công thức chung của este no, đơn chức, mạch hở là', ['CₙH₂ₙO', 'CₙH₂ₙO₂', 'CₙH₂ₙ₊₂O₂', 'CₙH₂ₙ₋₂O₂'], 1),
      q('x14q2', 'Thủy phân este trong môi trường kiềm gọi là phản ứng', ['Este hóa', 'Xà phòng hóa', 'Trùng hợp', 'Hiđro hóa'], 1),
      q('x14q3', 'Tên gọi của CH₃COOC₂H₅ là', ['Metyl axetat', 'Etyl axetat', 'Etyl fomat', 'Propyl axetat'], 1),
      q('x14q4', 'Chất béo là trieste của glixerol với', ['Axit axetic', 'Axit béo', 'Ancol etylic', 'Axit fomic'], 1),
    ] },
  },
  {
    id: 'kb_x15', tutorId: 'u4', type: 'essay', title: 'Hóa 12 – Bài toán xà phòng hóa', createdAt: '2026-10-24T21:00',
    description: 'Trình bày lời giải đầy đủ.',
    content: { prompt: 'Xà phòng hóa hoàn toàn 8,8 gam etyl axetat bằng 150 ml dung dịch NaOH 1M. Cô cạn dung dịch sau phản ứng.\na) Viết phương trình hóa học.\nb) Tính khối lượng chất rắn khan thu được.' },
  },
]

// ---------------------------------------------------------------------
// BÀI NỘP BẰNG FILE (25/10/2026): mỗi bài Tự luận đã giao, tối đa 2 học sinh chưa nộp -> thêm bài nộp là 1 tệp PDF
// (chờ chấm), để tab "Bài làm của học sinh" có bài nộp file, bấm "Tải bài làm" về chấm. Tối đa 6 bài nộp / gia sư.
// ---------------------------------------------------------------------

// Bỏ dấu tiếng Việt nhưng giữ chữ hoa / thường: 'Hồ Ngọc Hân' -> 'Ho Ngoc Han'
function noAccent(text) {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
}

// Tạo 1 tệp PDF 1 trang rất đơn giản (chữ không dấu vì font PDF có sẵn không có tiếng Việt). Trả về dataUrl.
function simplePdf(lines) {
  const text = lines
    .map((line, i) => `BT /F1 12 Tf 60 ${780 - i * 22} Td (${noAccent(line).replace(/[^\x20-\x7E]/g, '').replace(/[()\\]/g, '')}) Tj ET`)
    .join('\n')
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${text.length} >>\nstream\n${text}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ]
  let pdf = '%PDF-1.4\n'
  const offsets = []
  objects.forEach((body, i) => {
    offsets.push(pdf.length) // vị trí byte của từng đối tượng (chỉ có chữ ASCII nên 1 ký tự = 1 byte)
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`
  })
  const xref = pdf.length
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
  offsets.forEach((o) => (pdf += `${String(o).padStart(10, '0')} 00000 n \n`))
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`
  return { dataUrl: `data:application/pdf;base64,${btoa(pdf)}`, size: pdf.length }
}

function withFileSubmissions(db) {
  const now = nowLocal()
  const perTutor = {} // số bài nộp file đã thêm của từng gia sư
  const added = []
  db.assignments
    // Bỏ qua bài demo sắp hết hạn (as_demo_deadline – cố ý để học sinh chưa nộp)
    .filter((a) => a.classId && a.status === 'assigned' && a.type === 'essay' && a.assignedAt && a.assignedAt < now && a.id !== 'as_demo_deadline')
    .forEach((a) => {
      const waiting = a.studentIds.filter((sid) => !db.submissions.some((s) => s.assignmentId === a.id && s.studentId === sid))
      waiting.slice(0, 2).forEach((studentId, index) => {
        if ((perTutor[a.tutorId] || 0) >= 6) return
        const profile = db.studentProfiles.find((p) => p.id === studentId)
        if (!profile) return
        // Nộp sau lúc giao vài giờ, không sau bây giờ và không sau hạn nộp
        let submittedAt = a.assignedAt.slice(0, 11) + (index === 0 ? '20:15' : '21:40')
        if (submittedAt > now) submittedAt = now
        if (a.dueAt && submittedAt > a.dueAt) return
        const name = normalizeText(profile.fullName).replace(/\s+/g, '-')
        const file = simplePdf([
          `BAI LAM: ${a.title}`,
          `Hoc sinh: ${profile.fullName}`,
          '',
          'Bai 1: Trinh bay loi giai day du cac buoc.',
          'Bai 2: Ket qua cuoi cung va kiem tra lai.',
          '(Bai lam mau - du lieu demo)',
        ])
        perTutor[a.tutorId] = (perTutor[a.tutorId] || 0) + 1
        added.push({
          id: `b_file_${a.id}_${studentId}`, assignmentId: a.id, studentId, submittedAt, updatedAt: null,
          answers: null, // chỉ nộp file, không gõ câu trả lời
          files: [{ id: `f_${a.id}_${studentId}`, name: `Bai-lam-${name}.pdf`, size: file.size, mimeType: 'application/pdf', dataUrl: file.dataUrl, uploadedAt: submittedAt }],
          score: null, comment: null, gradedAt: null, // chờ gia sư chấm
        })
      })
    })
  return { ...db, submissions: [...db.submissions, ...added] }
}
