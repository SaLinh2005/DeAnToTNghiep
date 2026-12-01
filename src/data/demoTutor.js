// =====================================================================
// DỮ LIỆU DEMO TÀI KHOẢN 3 VAI TRÒ – cô Đặng Thu Trang (u13, đăng nhập: thutrang / matkhau123) – 02/10/2026
// 15/10/2026: dùng chung cho 3 lớp thêm của thầy Nam (c11-c13, data/demoNam.js) – chỉ sinh cho lớp có trong BANK.
// 4 lớp c7-c10 dạy từ tháng 7/2026. Chạy SAU withFeeDemo (đã có buổi học + điểm danh tới hôm qua). Tự sinh theo ngày hôm nay:
//   - Bài tập: mỗi lớp vài bài trải đều các buổi đã học (Trắc nghiệm / Tự luận) + 1 bài còn hạn.
//   - Bài nộp: phần lớn học sinh nộp; vài em không nộp (Quá hạn); trắc nghiệm tự chấm; tự luận đã chấm, bài gần nhất chờ chấm.
//   - Nhận xét theo buổi (ý thức + nhận xét) cho học sinh có mặt; nhận xét tháng trước cho mỗi học sinh (monthComments).
// Kết quả cố định theo ngày + mã (không ngẫu nhiên) nên mỗi lần đặt lại dữ liệu đều giống nhau.
// =====================================================================
import { todayISO } from '../utils/format'
import { addDays } from '../utils/dates'
import { currentMonth, shiftMonth } from '../utils/fee'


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

// Bài tập mẫu theo lớp (lần lượt gắn vào các buổi đã học)
// 14/11/2026: thêm c1, c2, c3, c4, c6 (cô Lan, thầy Minh, thầy Nam) để lớp nào đang dạy cũng có bài tập, bài nộp, tổng kết tháng.
const BANK = {
  c1: [
    quiz('Trắc nghiệm căn bậc hai', [
      ['√49 bằng:', ['7', '-7', '±7', '49'], 0],
      ['Biểu thức √(x - 3) xác định khi:', ['x > 3', 'x ≥ 3', 'x < 3', 'x ≤ 3'], 1],
      ['√(a²) bằng:', ['a', '-a', '|a|', 'a²'], 2],
    ]),
    essay('Giải hệ phương trình', 'Giải hệ phương trình: 2x + y = 7 và x - y = 2. Trình bày bằng phương pháp thế và phương pháp cộng.'),
    quiz('Trắc nghiệm hàm số bậc nhất', [
      ['Hàm số y = -2x + 3 là hàm số:', ['đồng biến', 'nghịch biến', 'hằng', 'không xác định'], 1],
      ['Đồ thị y = 2x đi qua điểm:', ['(1; 2)', '(2; 1)', '(0; 2)', '(1; 0)'], 0],
      ['Hai đường thẳng y = 2x + 1 và y = 2x - 3:', ['cắt nhau', 'song song', 'trùng nhau', 'vuông góc'], 1],
    ]),
    essay('Bài toán lập phương trình', 'Một mảnh vườn hình chữ nhật có chu vi 56 m, chiều dài hơn chiều rộng 4 m. Tính diện tích mảnh vườn.'),
  ],
  c2: [
    quiz('Trắc nghiệm số nguyên', [
      ['(-5) + 8 bằng:', ['3', '-3', '13', '-13'], 0],
      ['Số đối của -7 là:', ['-7', '7', '0', '1/7'], 1],
      ['(-3) · (-4) bằng:', ['-12', '12', '-7', '7'], 1],
    ]),
    essay('Tìm ƯCLN và BCNN', 'Tìm ƯCLN và BCNN của 36 và 48. Trình bày bằng cách phân tích ra thừa số nguyên tố.'),
    quiz('Trắc nghiệm phân số', [
      ['Phân số bằng 2/3 là:', ['4/6', '3/2', '2/6', '4/3'], 0],
      ['1/2 + 1/3 bằng:', ['2/5', '5/6', '1/6', '2/6'], 1],
      ['Rút gọn 12/18 được:', ['6/9', '2/3', '4/6', '3/2'], 1],
    ]),
    essay('Bài toán hình chữ nhật', 'Một hình chữ nhật có chiều dài 12 cm, chiều rộng bằng 2/3 chiều dài. Tính chu vi và diện tích.'),
  ],
  c3: [
    essay('Writing Task 2 – Technology', 'Some people think technology makes life more complicated. To what extent do you agree or disagree? Write at least 250 words.'),
    quiz('Vocabulary – Environment', [
      ['"Deforestation" means:', ['planting trees', 'cutting down forests', 'saving water', 'recycling paper'], 1],
      ['Choose the synonym of "pollute":', ['clean', 'contaminate', 'protect', 'preserve'], 1],
      ['"Renewable energy" includes:', ['coal', 'oil', 'solar power', 'natural gas'], 2],
    ]),
    essay('Writing Task 1 – Line graph', 'Describe a line graph showing the number of tourists visiting three cities from 2010 to 2020. Write at least 150 words.'),
    quiz('Grammar – Conditionals', [
      ['If it rains, we ___ at home.', ['stay', 'will stay', 'stayed', 'would stay'], 1],
      ['If I ___ rich, I would travel the world.', ['am', 'was', 'were', 'be'], 2],
      ['If she had studied, she ___ the exam.', ['passes', 'will pass', 'would pass', 'would have passed'], 3],
    ]),
  ],
  c4: [
    quiz('Trắc nghiệm cấu tạo nguyên tử', [
      ['Hạt mang điện tích dương trong nguyên tử là:', ['electron', 'proton', 'neutron', 'ion'], 1],
      ['Số khối A bằng:', ['Z + N', 'Z - N', 'Z', 'N'], 0],
      ['Nguyên tử Na (Z = 11) có số electron là:', ['10', '11', '12', '23'], 1],
    ]),
    essay('Cấu hình electron', 'Viết cấu hình electron của các nguyên tử O (Z = 8), Mg (Z = 12), Cl (Z = 17) và xác định vị trí của chúng trong bảng tuần hoàn.'),
    quiz('Trắc nghiệm liên kết hóa học', [
      ['Liên kết trong phân tử NaCl là:', ['cộng hóa trị', 'ion', 'kim loại', 'hiđro'], 1],
      ['Phân tử H₂O có liên kết:', ['ion', 'cộng hóa trị phân cực', 'cộng hóa trị không phân cực', 'kim loại'], 1],
      ['Số oxi hóa của S trong H₂SO₄ là:', ['+4', '+6', '-2', '+2'], 1],
    ]),
    essay('Cân bằng phản ứng oxi hóa – khử', 'Cân bằng các phản ứng bằng phương pháp thăng bằng electron: Fe + HNO₃ → Fe(NO₃)₃ + NO + H₂O; Cu + H₂SO₄ (đặc) → CuSO₄ + SO₂ + H₂O.'),
  ],
  c6: [
    quiz('Vocabulary – Hobbies', [
      ['"Collecting stamps" is a:', ['sport', 'hobby', 'subject', 'job'], 1],
      ['She is good ___ drawing.', ['in', 'on', 'at', 'for'], 2],
      ['Which word is a hobby?', ['gardening', 'kitchen', 'teacher', 'Monday'], 0],
    ]),
    essay('Write about your favourite hobby', 'Write a paragraph (about 80 words) about your favourite hobby: what it is, when you started, why you like it.'),
    quiz('Grammar – Past simple', [
      ['Yesterday I ___ to school by bike.', ['go', 'goes', 'went', 'going'], 2],
      ['She ___ TV last night.', ['watch', 'watched', 'watches', 'watching'], 1],
      ['___ you visit your grandparents last week?', ['Do', 'Did', 'Does', 'Are'], 1],
    ]),
    essay('Write an email to a friend', 'Write an email (about 80 words) to tell your friend about your last weekend.'),
  ],
  c7: [
    quiz('Trắc nghiệm số hữu tỉ', [
      ['Số nào là số hữu tỉ âm?', ['3/4', '-2/5', '0', '5'], 1],
      ['-1/2 + 1/4 bằng:', ['-1/4', '1/4', '-3/4', '0'], 0],
      ['Số đối của 2/3 là:', ['3/2', '-3/2', '-2/3', '2/3'], 2],
      ['0,5 viết dưới dạng phân số là:', ['1/5', '5/10', '1/2 và 5/10 đều đúng', '2/5'], 2],
    ]),
    essay('Tính giá trị biểu thức', 'Tính A = 3/4 - 1/2 + 5/8 và B = (-2/3) · 9/4. Trình bày các bước.'),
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
    essay('Nghị luận xã hội về lòng biết ơn', 'Viết bài văn nghị luận (khoảng 400 chữ) về lòng biết ơn trong cuộc sống.'),
    quiz('Trắc nghiệm truyện "Làng"', [
      ['Nhân vật chính của truyện "Làng" là:', ['Ông Hai', 'Ông Sáu', 'Anh thanh niên', 'Bé Thu'], 0],
      ['Tác giả truyện "Làng" là:', ['Nguyễn Thành Long', 'Kim Lân', 'Nguyễn Quang Sáng', 'Nam Cao'], 1],
      ['Tình huống truyện là ông Hai nghe tin:', ['con ốm', 'làng theo giặc', 'được về làng', 'nhà bị cháy'], 1],
    ]),
    essay('Cảm nhận về nhân vật anh thanh niên', 'Viết đoạn văn khoảng 200 chữ nêu cảm nhận về nhân vật anh thanh niên trong "Lặng lẽ Sa Pa".'),
  ],
  c9: [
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
    quiz('Trắc nghiệm áp suất', [
      ['Công thức tính áp suất:', ['p = F · S', 'p = F / S', 'p = S / F', 'p = d · h · S'], 1],
      ['Áp suất chất lỏng tăng khi:', ['càng xuống sâu', 'càng lên cao', 'nhiệt độ giảm', 'thể tích giảm'], 0],
      ['Máy nén thủy lực dựa trên:', ['lực đẩy Ác-si-mét', 'nguyên lí Pa-xcan', 'định luật Ôm', 'sự nở vì nhiệt'], 1],
    ]),
  ],
  // Thầy Nam (u4) – 3 lớp thêm (data/demoNam.js)
  c11: [
    quiz('Trắc nghiệm sự điện li', [
      ['Chất nào là chất điện li mạnh?', ['HF', 'CH₃COOH', 'NaCl', 'H₂S'], 2],
      ['Dung dịch có pH = 3 là môi trường:', ['Axit', 'Bazơ', 'Trung tính', 'Lưỡng tính'], 0],
      ['Chất nào lưỡng tính?', ['NaOH', 'Al(OH)₃', 'HCl', 'KNO₃'], 1],
    ]),
    essay('Viết phương trình ion rút gọn', 'Viết phương trình phân tử và ion rút gọn: (a) NaOH + HCl; (b) BaCl₂ + Na₂SO₄; (c) CaCO₃ + HCl.'),
    quiz('Trắc nghiệm nitơ – photpho', [
      ['Khí nào chiếm khoảng 78% thể tích không khí?', ['O₂', 'N₂', 'CO₂', 'Ar'], 1],
      ['Phân đạm cung cấp nguyên tố nào cho cây?', ['P', 'K', 'N', 'Ca'], 2],
      ['HNO₃ đặc nguội KHÔNG tác dụng với kim loại nào?', ['Cu', 'Al', 'Ag', 'Zn'], 1],
    ]),
    essay('Bài toán HNO₃', 'Hòa tan 6,4 g Cu trong HNO₃ loãng dư thu được khí NO. Tính thể tích NO (đktc) và khối lượng muối thu được.'),
    quiz('Trắc nghiệm đại cương hữu cơ', [
      ['Hợp chất hữu cơ nhất thiết phải chứa nguyên tố:', ['O', 'H', 'C', 'N'], 2],
      ['CH₄ và C₂H₆ là hai chất:', ['đồng phân', 'đồng đẳng', 'đồng vị', 'thù hình'], 1],
      ['Công thức chung của ankan là:', ['CₙH₂ₙ', 'CₙH₂ₙ₊₂', 'CₙH₂ₙ₋₂', 'CₙHₙ'], 1],
    ]),
  ],
  c12: [
    quiz('Trắc nghiệm este', [
      ['Este CH₃COOC₂H₅ có tên là:', ['Metyl axetat', 'Etyl axetat', 'Etyl fomat', 'Metyl propionat'], 1],
      ['Thủy phân este trong môi trường kiềm gọi là:', ['Este hóa', 'Xà phòng hóa', 'Hiđro hóa', 'Trùng ngưng'], 1],
      ['Este no đơn chức mạch hở có công thức chung:', ['CₙH₂ₙO₂', 'CₙH₂ₙ₊₂O₂', 'CₙH₂ₙ₋₂O₂', 'CₙH₂ₙO'], 0],
    ]),
    essay('Bài toán thủy phân este', 'Thủy phân hoàn toàn 8,8 g etyl axetat bằng 150 ml dung dịch NaOH 1M. Cô cạn dung dịch sau phản ứng thu được bao nhiêu gam chất rắn?'),
    quiz('Trắc nghiệm cacbohiđrat', [
      ['Glucozơ có công thức phân tử:', ['C₁₂H₂₂O₁₁', 'C₆H₁₂O₆', '(C₆H₁₀O₅)ₙ', 'C₆H₁₀O₅'], 1],
      ['Chất có phản ứng tráng bạc là:', ['Saccarozơ', 'Tinh bột', 'Glucozơ', 'Xenlulozơ'], 2],
      ['Thủy phân tinh bột thu được:', ['Glucozơ', 'Fructozơ', 'Saccarozơ', 'Etanol'], 0],
    ]),
    quiz('Trắc nghiệm amin – amino axit', [
      ['Chất nào làm quỳ tím hóa xanh?', ['Anilin', 'Metylamin', 'Glyxin', 'Phenol'], 1],
      ['Glyxin có công thức:', ['H₂N-CH₂-COOH', 'CH₃-NH₂', 'C₆H₅NH₂', 'H₂N-CH(CH₃)-COOH'], 0],
      ['Liên kết peptit là liên kết giữa:', ['C và O', 'CO và NH', 'C và N trong vòng', 'N và H'], 1],
    ]),
    essay('Đề luyện tập tổng hợp số 1', 'Làm đề luyện tập 40 câu (gia sư phát trên lớp), ghi đáp án và lời giải ngắn cho 5 câu vận dụng cao.'),
    quiz('Trắc nghiệm polime', [
      ['PE được điều chế bằng phản ứng:', ['Trùng ngưng', 'Trùng hợp', 'Este hóa', 'Thủy phân'], 1],
      ['Tơ nilon-6,6 thuộc loại:', ['Tơ thiên nhiên', 'Tơ nhân tạo', 'Tơ tổng hợp', 'Tơ bán tổng hợp'], 2],
      ['Cao su buna được tạo từ:', ['Buta-1,3-đien', 'Etilen', 'Vinyl clorua', 'Stiren'], 0],
    ]),
  ],
  c13: [
    quiz('Trắc nghiệm tính chất của oxit', [
      ['Oxit nào tác dụng với nước tạo dung dịch bazơ?', ['CO₂', 'CaO', 'SO₂', 'P₂O₅'], 1],
      ['SO₂ là oxit:', ['Bazơ', 'Axit', 'Trung tính', 'Lưỡng tính'], 1],
      ['CuO tác dụng được với:', ['H₂O', 'NaOH', 'HCl', 'CO₂'], 2],
    ]),
    essay('Bài tập dãy chuyển hóa', 'Viết các phương trình hóa học thực hiện dãy chuyển hóa: Ca → CaO → Ca(OH)₂ → CaCO₃ → CaCl₂.'),
    quiz('Trắc nghiệm kim loại', [
      ['Kim loại dẫn điện tốt nhất là:', ['Cu', 'Al', 'Ag', 'Fe'], 2],
      ['Kim loại nào tác dụng với nước ở nhiệt độ thường?', ['Fe', 'Na', 'Cu', 'Ag'], 1],
      ['Sắt bị gỉ là do tác dụng với:', ['N₂', 'O₂ và hơi nước', 'CO₂', 'H₂'], 1],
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
  const classes = data.classes.filter((c) => BANK[c.id]) // lớp của cô Trang + 3 lớp thêm của thầy Nam
  const assignments = []
  const submissions = []
  const sessionComments = []
  const monthComments = []

  classes.forEach((classItem) => {
    const members = data.classMembers.filter((m) => m.classId === classItem.id && m.status === 'active')
    // Buổi đã học (đã điểm danh), cũ -> mới
    const sessions = data.sessions
      .filter((s) => s.classId === classItem.id && s.status !== 'cancelled' && data.attendance.some((a) => a.sessionId === s.id))
      .sort((a, b) => a.date.localeCompare(b.date))
    if (sessions.length === 0) return
    const bank = BANK[classItem.id] || []

    // ----- Bài tập trải đều các buổi GẦN ĐÂY (14/11/2026: khoảng 3 buổi / 1 bài ở cuối danh sách -> tháng này, tháng trước đều có BTVN);
    // bài cuối cùng gắn buổi gần nhất -> còn hạn -----
    const recent = sessions.slice(-Math.max(bank.length * 3, 1))
    bank.forEach((item, index) => {
      const session = recent[Math.round(((index + 1) * (recent.length - 1)) / bank.length)]
      const id = `as_${classItem.id}_${index + 1}`
      const isLast = index === bank.length - 1
      const createdAt = `${session.date}T${session.end}`
      const studentIds = members.filter((m) => m.joinedAt <= session.date).map((m) => m.studentId)
      // Bài cuối: hạn nộp 3 ngày sau hôm nay (còn hạn); các bài khác: hạn 5 ngày sau buổi học
      const dueAt = isLast ? `${addDays(today, 3)}T21:00` : `${addDays(session.date, 5)}T21:00`
      assignments.push({
        sessionId: session.id, description: null, status: 'assigned', assignTo: 'class', attachments: [],
        aiGenerated: false, aiSource: null, timeLimit: null,
        id, tutorId: classItem.tutorId, classId: classItem.id, type: item.type, title: item.title, content: item.content,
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
        const base = { id: `b_${id}_${studentId}`, assignmentId: id, studentId, submittedAt, updatedAt: null, answers: null, files: [], score: null, comment: null, gradedAt: null }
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
        // Lớp c1-c6 đã có nhận xét buổi sinh ở demoFee.js -> không tạo trùng
        .filter((a) => !data.sessionComments.some((c) => c.sessionId === session.id && c.studentId === a.studentId))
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

    // ----- Tổng kết tháng trước (24/10/2026) -----
    const lastMonth = shiftMonth(currentMonth(), -1)
    const toDate = addDays(`${currentMonth()}-01`, -1)
    members
      .filter((m) => m.joinedAt <= toDate)
      .filter((m) => !data.monthComments.some((c) => c.classId === classItem.id && c.studentId === m.studentId && c.month === lastMonth))
      .forEach((m) => {
        monthComments.push({
          id: `mc_${classItem.id}_${m.studentId}`, tutorId: classItem.tutorId, classId: classItem.id, studentId: m.studentId,
          month: lastMonth,
          content: 'Trong tháng em đi học đều, nắm được phần lớn kiến thức và làm bài tập tương đối đầy đủ. Chăm chỉ, chịu khó hỏi bài; cần ôn bài cũ trước mỗi buổi.',
          createdAt: `${toDate}T21:00`, updatedAt: `${toDate}T21:00`,
        })
      })
  })

  return {
    ...data,
    assignments: [...data.assignments, ...assignments],
    submissions: [...data.submissions, ...submissions],
    sessionComments: [...data.sessionComments, ...sessionComments],
    monthComments: [...data.monthComments, ...monthComments],
  }
}
