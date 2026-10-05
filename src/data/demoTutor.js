// =====================================================================
// DỮ LIỆU DEMO TÀI KHOẢN 3 VAI TRÒ – cô Đặng Thu Trang (u13, đăng nhập: thutrang / matkhau123) – 02/10/2026
// 4 lớp c7-c10 dạy từ tháng 7/2026. Chạy SAU withFeeDemo (đã có buổi học + điểm danh tới hôm qua). Tự sinh theo ngày hôm nay:
//   - Bài tập: mỗi lớp vài bài trải đều các buổi đã học (Trắc nghiệm / Tự luận / Flashcard) + 1 bài còn hạn.
//   - Bài nộp: phần lớn học sinh nộp; vài em không nộp (Quá hạn); trắc nghiệm tự chấm; tự luận đã chấm, bài gần nhất chờ chấm.
//   - Nhận xét theo buổi (ý thức + nhận xét) cho học sinh có mặt; nhận xét giai đoạn tháng trước cho mỗi học sinh.
// Kết quả cố định theo ngày + mã (không ngẫu nhiên) nên mỗi lần đặt lại dữ liệu đều giống nhau.
// =====================================================================
import { todayISO } from '../utils/format'
import { addDays } from '../utils/dates'
import { currentMonth, shiftMonth } from '../utils/fee'

const DEMO_TUTOR = 'u13'

// Số cố định từ 1 chuỗi (thay cho số ngẫu nhiên)
function hashOf(text) {
  let hash = 7
  for (let i = 0; i < text.length; i += 1) hash = (hash * 31 + text.charCodeAt(i)) % 100000
  return hash
}

function quiz(title, questions) {
  return { type: 'quiz', title, content: { questions: questions.map(([text, options, correctIndex], i) => ({ id: `q${i + 1}`, text, options, correctIndex })) } }
}
function essay(title, prompt) {
  return { type: 'essay', title, content: { prompt } }
}
function flashcard(title, cards) {
  return { type: 'flashcard', title, content: { cards: cards.map(([front, back], i) => ({ id: `t${i + 1}`, front, back })) } }
}

// Bài tập mẫu theo lớp (lần lượt gắn vào các buổi đã học)
const BANK = {
  c7: [
    quiz('Trắc nghiệm số hữu tỉ', [
      ['Số nào là số hữu tỉ âm?', ['3/4', '-2/5', '0', '5'], 1],
      ['-1/2 + 1/4 bằng:', ['-1/4', '1/4', '-3/4', '0'], 0],
      ['Số đối của 2/3 là:', ['3/2', '-3/2', '-2/3', '2/3'], 2],
      ['0,5 viết dưới dạng phân số là:', ['1/5', '5/10', '1/2 và 5/10 đều đúng', '2/5'], 2],
    ]),
    essay('Tính giá trị biểu thức', 'Tính A = 3/4 - 1/2 + 5/8 và B = (-2/3) · 9/4. Trình bày các bước.'),
    flashcard('Thuật ngữ chương Số thực', [['Số hữu tỉ', 'Viết được dạng a/b, b ≠ 0'], ['Số vô tỉ', 'Số thập phân vô hạn không tuần hoàn'], ['Căn bậc hai số học', '√a ≥ 0 với a ≥ 0'], ['Giá trị tuyệt đối', 'Khoảng cách từ số đó tới 0']]),
    quiz('Trắc nghiệm tỉ lệ thức', [
      ['Từ a/b = c/d suy ra:', ['ad = bc', 'ac = bd', 'a + d = b + c', 'ab = cd'], 0],
      ['Tìm x biết x/4 = 3/6:', ['x = 2', 'x = 3', 'x = 1', 'x = 4'], 0],
      ['Hai đại lượng tỉ lệ thuận khi:', ['y = k/x', 'y = kx', 'y = x + k', 'xy = 1'], 1],
    ]),
    essay('Bài toán chia tỉ lệ', 'Ba bạn chia 90 cái kẹo theo tỉ lệ 2 : 3 : 4. Hỏi mỗi bạn được bao nhiêu cái kẹo?'),
    quiz('Trắc nghiệm góc và đường thẳng song song', [
      ['Hai góc đối đỉnh thì:', ['bù nhau', 'bằng nhau', 'phụ nhau', 'kề nhau'], 1],
      ['Tổng hai góc kề bù bằng:', ['90°', '180°', '360°', '120°'], 1],
      ['Hai đường thẳng cùng vuông góc với đường thẳng thứ ba thì:', ['cắt nhau', 'song song', 'trùng nhau', 'vuông góc'], 1],
    ]),
  ],
  c8: [
    essay('Phân tích khổ thơ đầu bài "Đồng chí"', 'Viết đoạn văn khoảng 150 chữ phân tích khổ thơ đầu bài "Đồng chí" của Chính Hữu.'),
    quiz('Trắc nghiệm biện pháp tu từ', [
      ['"Mặt trời xuống biển như hòn lửa" dùng biện pháp:', ['Ẩn dụ', 'So sánh', 'Hoán dụ', 'Nhân hóa'], 1],
      ['"Áo chàm đưa buổi phân li" – "áo chàm" là:', ['Hoán dụ', 'So sánh', 'Điệp ngữ', 'Nói quá'], 0],
      ['"Thuyền về có nhớ bến chăng" dùng biện pháp:', ['So sánh', 'Ẩn dụ', 'Liệt kê', 'Nói giảm'], 1],
    ]),
    flashcard('Tác giả – tác phẩm lớp 9', [['Chính Hữu', 'Đồng chí'], ['Phạm Tiến Duật', 'Bài thơ về tiểu đội xe không kính'], ['Huy Cận', 'Đoàn thuyền đánh cá'], ['Nguyễn Duy', 'Ánh trăng'], ['Kim Lân', 'Làng']]),
    essay('Nghị luận xã hội về lòng biết ơn', 'Viết bài văn nghị luận (khoảng 400 chữ) về lòng biết ơn trong cuộc sống.'),
    quiz('Trắc nghiệm truyện "Làng"', [
      ['Nhân vật chính của truyện "Làng" là:', ['Ông Hai', 'Ông Sáu', 'Anh thanh niên', 'Bé Thu'], 0],
      ['Tác giả truyện "Làng" là:', ['Nguyễn Thành Long', 'Kim Lân', 'Nguyễn Quang Sáng', 'Nam Cao'], 1],
      ['Tình huống truyện là ông Hai nghe tin:', ['con ốm', 'làng theo giặc', 'được về làng', 'nhà bị cháy'], 1],
    ]),
    essay('Cảm nhận về nhân vật anh thanh niên', 'Viết đoạn văn khoảng 200 chữ nêu cảm nhận về nhân vật anh thanh niên trong "Lặng lẽ Sa Pa".'),
  ],
  c9: [
    flashcard('Từ vựng: Giới thiệu bản thân', [['hometown', 'quê nhà'], ['hobby', 'sở thích'], ['major', 'chuyên ngành'], ['part-time job', 'việc làm thêm']]),
    essay('Viết đoạn giới thiệu bản thân', 'Write 80-100 words to introduce yourself: name, study, hobbies and your goal of learning English.'),
    quiz('Trắc nghiệm hỏi đường', [
      ['"Excuse me, how can I get to the bank?" – câu này dùng để:', ['chào hỏi', 'hỏi đường', 'gọi món', 'xin lỗi'], 1],
      ['"Turn left" nghĩa là:', ['rẽ phải', 'đi thẳng', 'rẽ trái', 'quay lại'], 2],
      ['"It\'s next to the post office" – "next to" nghĩa là:', ['đối diện', 'bên cạnh', 'phía sau', 'giữa'], 1],
    ]),
  ],
  c10: [
    quiz('Trắc nghiệm chuyển động cơ học', [
      ['Đơn vị vận tốc trong hệ SI là:', ['km/h', 'm/s', 'm/phút', 'cm/s'], 1],
      ['Công thức tính vận tốc:', ['v = s · t', 'v = s / t', 'v = t / s', 'v = s + t'], 1],
      ['36 km/h bằng:', ['10 m/s', '36 m/s', '3,6 m/s', '100 m/s'], 0],
    ]),
    essay('Bài toán vận tốc trung bình', 'Một người đi xe đạp 6 km trong 30 phút, rồi đi tiếp 4 km trong 20 phút. Tính vận tốc trung bình trên cả quãng đường.'),
    flashcard('Đại lượng và đơn vị Vật lý 8', [['Áp suất', 'Pa (N/m²)'], ['Lực', 'N'], ['Khối lượng riêng', 'kg/m³'], ['Công cơ học', 'J']]),
    quiz('Trắc nghiệm áp suất', [
      ['Công thức tính áp suất:', ['p = F · S', 'p = F / S', 'p = S / F', 'p = d · h · S'], 1],
      ['Áp suất chất lỏng tăng khi:', ['càng xuống sâu', 'càng lên cao', 'nhiệt độ giảm', 'thể tích giảm'], 0],
      ['Máy nén thủy lực dựa trên:', ['lực đẩy Ác-si-mét', 'nguyên lí Pa-xcan', 'định luật Ôm', 'sự nở vì nhiệt'], 1],
    ]),
  ],
}

const ESSAY_ANSWERS = [
  'Em đã làm đầy đủ các bước: đọc kỹ đề, nêu cách làm, trình bày lời giải và kết luận.',
  'Bài làm của em: em trình bày theo từng ý, có ví dụ minh họa và kết luận ở cuối.',
  'Em làm bài như sau: phân tích yêu cầu, viết dàn ý rồi viết bài hoàn chỉnh.',
]
const ESSAY_COMMENTS = ['Làm tốt, trình bày rõ ràng.', 'Đúng hướng, cần trình bày gọn hơn.', 'Còn thiếu bước kết luận, xem lại nhé.', 'Bài làm cẩn thận, tiếp tục phát huy.']
const SESSION_COMMENTS = {
  good: ['Hiểu bài nhanh, làm bài tập đầy đủ.', 'Tích cực phát biểu, làm bài chính xác.', 'Tiến bộ rõ, chủ động hỏi khi chưa hiểu.'],
  fair: ['Nắm được bài, cần luyện thêm bài tập vận dụng.', 'Làm bài khá, đôi lúc còn tính nhầm.'],
  average: ['Còn chậm, cần ôn lại kiến thức cũ.', 'Chưa tập trung, cần làm lại bài về nhà.'],
}

export function withTutorDemo(data) {
  const today = todayISO()
  const classes = data.classes.filter((c) => c.tutorId === DEMO_TUTOR)
  const assignments = []
  const submissions = []
  const sessionComments = []
  const periodComments = []

  classes.forEach((classItem) => {
    const members = data.classMembers.filter((m) => m.classId === classItem.id && m.status === 'active')
    // Buổi đã học (đã điểm danh), cũ -> mới
    const sessions = data.sessions
      .filter((s) => s.classId === classItem.id && s.status !== 'cancelled' && data.attendance.some((a) => a.sessionId === s.id))
      .sort((a, b) => a.date.localeCompare(b.date))
    if (sessions.length === 0) return
    const bank = BANK[classItem.id] || []

    // ----- Bài tập trải đều các buổi; bài cuối cùng gắn buổi gần nhất -> còn hạn -----
    bank.forEach((item, index) => {
      const session = sessions[Math.round(((index + 1) * (sessions.length - 1)) / bank.length)]
      const id = `as_${classItem.id}_${index + 1}`
      const isLast = index === bank.length - 1
      const createdAt = `${session.date}T${session.end}`
      const studentIds = members.filter((m) => m.joinedAt <= session.date).map((m) => m.studentId)
      // Bài cuối: hạn nộp 3 ngày sau hôm nay (còn hạn); các bài khác: hạn 5 ngày sau buổi học
      const dueAt = item.type === 'flashcard' ? null : isLast ? `${addDays(today, 3)}T21:00` : `${addDays(session.date, 5)}T21:00`
      assignments.push({
        sessionId: session.id, description: null, status: 'assigned', assignTo: 'class', attachments: [],
        aiGenerated: false, aiSource: null, timeLimit: null,
        id, tutorId: DEMO_TUTOR, classId: classItem.id, type: item.type, title: item.title, content: item.content,
        dueAt, studentIds, createdAt, assignedAt: createdAt,
      })

      // ----- Bài nộp -----
      studentIds.forEach((studentId) => {
        const h = hashOf(id + studentId)
        if (h % 6 === 0) return // không nộp -> Quá hạn (hoặc Chưa nộp nếu còn hạn)
        const submitDate = addDays(session.date, 1 + (h % 3))
        if (submitDate >= today) return // chưa tới ngày nộp
        if (dueAt && `${submitDate}T20:00` > dueAt) return
        const submittedAt = `${submitDate}T20:00`
        const base = { id: `b_${id}_${studentId}`, assignmentId: id, studentId, submittedAt, updatedAt: null, answers: null, files: [], score: null, comment: null, gradedAt: null, remembered: [] }
        if (item.type === 'quiz') {
          const answers = {}
          let correct = 0
          item.content.questions.forEach((q, qi) => {
            const wrong = (h >> qi) % 4 === 0
            answers[q.id] = wrong ? (q.correctIndex + 1) % q.options.length : q.correctIndex
            if (!wrong) correct += 1
          })
          const score = Math.round((correct / item.content.questions.length) * 100) / 10
          submissions.push({ ...base, answers, score, gradedAt: submittedAt })
        } else if (item.type === 'flashcard') {
          const cards = item.content.cards
          const remembered = cards.filter((c, ci) => (h >> ci) % 3 !== 0).map((c) => c.id)
          submissions.push({ ...base, remembered, gradedAt: submittedAt, attempts: 1 + (h % 2) })
        } else {
          // Tự luận: bài còn hạn chờ chấm; bài cũ đã chấm 6,0 - 9,5 điểm
          const gradeDate = addDays(submitDate, 1)
          const graded = !isLast && gradeDate < today
          submissions.push({
            ...base,
            answers: ESSAY_ANSWERS[h % ESSAY_ANSWERS.length],
            score: graded ? 6 + (h % 8) / 2 : null,
            comment: graded ? ESSAY_COMMENTS[h % ESSAY_COMMENTS.length] : null,
            gradedAt: graded ? `${gradeDate}T09:00` : null,
          })
        }
      })
    })

    // ----- Nhận xét theo buổi cho học sinh có mặt -----
    sessions.forEach((session) => {
      data.attendance
        .filter((a) => a.sessionId === session.id && a.status === 'present')
        .forEach((a) => {
          const h = hashOf(session.id + a.studentId)
          const attitude = h % 5 === 0 ? 'average' : h % 3 === 0 ? 'fair' : 'good'
          const pool = SESSION_COMMENTS[attitude]
          const stamp = `${session.date}T${session.end}`
          sessionComments.push({
            id: `n_${session.id}_${a.studentId}`, sessionId: session.id, studentId: a.studentId, attitude, note: null,
            content: pool[h % pool.length], createdAt: stamp, updatedAt: stamp,
          })
        })
    })

    // ----- Nhận xét giai đoạn tháng trước -----
    const lastMonth = shiftMonth(currentMonth(), -1)
    const fromDate = `${lastMonth}-01`
    const toDate = addDays(`${currentMonth()}-01`, -1)
    members
      .filter((m) => m.joinedAt <= toDate)
      .forEach((m) => {
        periodComments.push({
          id: `pc_${classItem.id}_${m.studentId}`, tutorId: DEMO_TUTOR, classId: classItem.id, studentId: m.studentId,
          fromDate: m.joinedAt > fromDate ? m.joinedAt : fromDate, toDate,
          content: 'Trong tháng em đi học đều, nắm được phần lớn kiến thức và làm bài tập tương đối đầy đủ.',
          strengths: 'Chăm chỉ, chịu khó hỏi bài.', improvements: 'Cần ôn bài cũ trước mỗi buổi và làm bài cẩn thận hơn.',
          createdAt: `${toDate}T21:00`, updatedAt: `${toDate}T21:00`,
        })
      })
  })

  return {
    ...data,
    assignments: [...data.assignments, ...assignments],
    submissions: [...data.submissions, ...submissions],
    sessionComments: [...data.sessionComments, ...sessionComments],
    periodComments: [...data.periodComments, ...periodComments],
  }
}
