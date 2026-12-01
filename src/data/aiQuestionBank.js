// =====================================================================
// BỘ CÂU HỎI SOẠN SẴN CHO "TẠO BẰNG AI" (GĐ5e – mô phỏng)
// Mỗi phần (sectionId trong aiSampleDocs.js) × mỗi mức độ ('easy' | 'medium' | 'hard') có đủ 2 loại bài (bỏ Flashcard 15/10/2026):
//   { sectionId, level, type: 'quiz',      questions: [{ id, text, options, correctIndex }] }  (≥ 5 câu)
//   { sectionId, level, type: 'essay',     prompt }                                            (1-2 đề)
// Cấu trúc câu hỏi giống content của bài tập GĐ5d.
// =====================================================================

let counter = 0

// Câu trắc nghiệm: q('Câu hỏi', 'đáp án đúng', ['đáp án sai', ...])
// Vị trí đáp án đúng được xếp xoay vòng để không phải lúc nào cũng là A.
function q(text, correct, wrongs) {
  counter += 1
  const options = [...wrongs]
  const correctIndex = counter % (wrongs.length + 1)
  options.splice(correctIndex, 0, correct)
  return { id: `bq${counter}`, text, options, correctIndex }
}

// Gom dữ liệu 1 phần thành các mục của bộ câu hỏi
// levels: { easy: { quiz, essays }, medium: {...}, hard: {...} }
function section(sectionId, levels) {
  return Object.entries(levels).flatMap(([level, data]) => [
    { id: `${sectionId}-${level}-quiz`, sectionId, level, type: 'quiz', questions: data.quiz },
    ...data.essays.map((prompt, i) => ({ id: `${sectionId}-${level}-essay${i + 1}`, sectionId, level, type: 'essay', prompt })),
  ])
}

export const aiQuestionBank = [
  // =================================================================
  // TIẾNG ANH – CÁC THÌ
  // =================================================================
  ...section('en-s1', {
    easy: {
      quiz: [
        q('She ___ to school every day.', 'goes', ['go', 'going', 'gone']),
        q('They ___ football on Sundays.', 'play', ['plays', 'playing', 'is play']),
        q('Từ nào là dấu hiệu của thì hiện tại đơn?', 'usually', ['now', 'yesterday', 'at the moment']),
        q('He ___ like coffee.', "doesn't", ["don't", "isn't", 'not']),
        q('Water ___ at 100°C.', 'boils', ['boil', 'is boil', 'boiling']),
      ],
      essays: ['Viết 5 câu (thì hiện tại đơn) kể về thói quen hằng ngày của bạn, dùng ít nhất 3 trạng từ tần suất (always, usually, often, sometimes, never).'],
    },
    medium: {
      quiz: [
        q('___ your brother live in Hanoi?', 'Does', ['Do', 'Is', 'Are']),
        q('My father never ___ TV in the morning.', 'watches', ['watch', 'watchs', 'is watching']),
        q('The film ___ at 8 p.m. tonight (theo lịch chiếu).', 'starts', ['is start', 'start', 'started']),
        q('Chọn câu đúng:', "She doesn't eat meat.", ["She don't eat meat.", "She doesn't eats meat.", 'She not eat meat.']),
        q('How often ___ they go swimming?', 'do', ['does', 'are', 'is']),
      ],
      essays: ['Viết đoạn văn 80-100 từ giới thiệu thời gian biểu một ngày của một người trong gia đình (dùng ngôi thứ ba số ít). Gạch chân các động từ chia ở thì hiện tại đơn.'],
    },
    hard: {
      quiz: [
        q('Neither Tom nor his friends ___ the answer.', 'know', ['knows', 'knowing', 'is knowing']),
        q('The news ___ very surprising.', 'is', ['are', 'be', 'were being']),
        q('Everyone in my class ___ English.', 'speaks', ['speak', 'are speaking', 'speaking']),
        q('Chọn câu SAI:', 'She often go shopping on Sundays.', ['The Earth goes round the Sun.', 'Mathematics is my favourite subject.', 'My parents work in a hospital.']),
        q('What time ___ the museum ___ on Mondays?', 'does / open', ['do / opens', 'is / open', 'does / opens']),
      ],
      essays: ['Viết đoạn văn 120-150 từ so sánh thói quen học tập của bạn và của một người bạn. Dùng thì hiện tại đơn ở cả 3 thể (khẳng định, phủ định, nghi vấn) và ít nhất 1 câu điều kiện loại 1.'],
    },
  }),

  ...section('en-s2', {
    easy: {
      quiz: [
        q('Look! The baby ___.', 'is sleeping', ['sleep', 'sleeps', 'slept']),
        q('I ___ my homework now.', 'am doing', ['do', 'does', 'is doing']),
        q('They ___ TV at the moment.', 'are watching', ['is watching', 'watch', 'watches']),
        q('Từ nào là dấu hiệu của thì hiện tại tiếp diễn?', 'right now', ['every day', 'yesterday', 'never']),
        q('She ___ not cooking dinner now.', 'is', ['are', 'am', 'do']),
      ],
      essays: ['Nhìn quanh lớp học hoặc nhà bạn, viết 5 câu mô tả những việc mọi người đang làm (thì hiện tại tiếp diễn).'],
    },
    medium: {
      quiz: [
        q('___ you ___ to music now?', 'Are / listening', ['Are / listen', 'Do / listening', 'Is / listening']),
        q('Hurry up! The bus ___.', 'is coming', ['comes', 'come', 'came']),
        q('Dạng V-ing của "run" là:', 'running', ['runing', 'runnig', 'runeing']),
        q('We ___ our grandparents this weekend (đã lên kế hoạch).', 'are visiting', ['visit', 'visits', 'visited']),
        q('Chọn câu đúng:', 'I know the answer.', ['I am knowing the answer.', 'I knowing the answer.', 'I am know the answer.']),
      ],
      essays: ['Viết đoạn văn 80-100 từ mô tả một công viên vào sáng Chủ nhật: ai đang làm gì, ở đâu. Dùng thì hiện tại tiếp diễn.'],
    },
    hard: {
      quiz: [
        q("He ___ always ___ his keys! It's so annoying.", 'is / losing', ['does / lose', 'is / lose', 'has / lost']),
        q('This soup ___ delicious.', 'tastes', ['is tasting', 'taste', 'are tasting']),
        q('I ___ about buying a new laptop, but I have not decided yet.', 'am thinking', ['think', 'thinks', 'thought']),
        q('The number of students ___ every year.', 'is increasing', ['increase', 'are increasing', 'increasing']),
        q('Chọn câu SAI:', 'She is having a big house.', ['She is having dinner now.', 'They are staying with friends this week.', 'I am seeing the doctor tomorrow.']),
      ],
      essays: ['Viết đoạn văn 120-150 từ về những thay đổi đang diễn ra ở nơi bạn sống (giao thông, môi trường, công nghệ...). Kết hợp thì hiện tại tiếp diễn và hiện tại đơn, giải thích vì sao chọn thì đó.'],
    },
  }),

  ...section('en-s3', {
    easy: {
      quiz: [
        q('I ___ this film before.', 'have seen', ['has seen', 'see', 'seeing']),
        q('She ___ her homework.', 'has finished', ['have finished', 'finish', 'finishing']),
        q('Quá khứ phân từ (V3) của "go" là:', 'gone', ['went', 'goed', 'going']),
        q('We have lived here ___ 2020.', 'since', ['for', 'ago', 'in']),
        q('They have studied English ___ five years.', 'for', ['since', 'ago', 'at']),
      ],
      essays: ['Viết 5 câu về những việc bạn đã làm được trong tuần này, dùng thì hiện tại hoàn thành và các từ just, already, yet.'],
    },
    medium: {
      quiz: [
        q('___ you ever ___ to Da Lat?', 'Have / been', ['Did / went', 'Has / been', 'Have / went']),
        q("He hasn't finished his report ___.", 'yet', ['already', 'just', 'since']),
        q('Chọn câu đúng:', 'I saw him yesterday.', ['I have seen him yesterday.', 'I have see him yesterday.', 'I seen him yesterday.']),
        q('This is the best book I ___.', 'have ever read', ['ever read', 'has ever read', 'am reading']),
        q('How long ___ she ___ Mr. Nam?', 'has / known', ['did / knew', 'has / knew', 'does / known']),
      ],
      essays: ['Viết đoạn văn 80-100 từ về những nơi bạn đã từng đến (hoặc chưa từng đến nhưng muốn đến), dùng ever, never, since, for.'],
    },
    hard: {
      quiz: [
        q("It's three years since I last ___ her.", 'saw', ['have seen', 'see', 'has seen']),
        q("\"I haven't seen her for three years.\" có nghĩa tương đương:", 'I last saw her three years ago.', ['I saw her for three years.', 'I have last seen her three years ago.', "I didn't see her since three years."]),
        q('She ___ in this company since she ___ university.', 'has worked / left', ['worked / has left', 'has worked / has left', 'works / leaves']),
        q('Chọn câu đúng:', "He has gone to London, so he isn't here now.", ["He has been to London, so he isn't here now.", 'He went to London since 2019.', 'He has gone to London last year.']),
        q('The price of petrol ___ three times so far this year.', 'has risen', ['rose', 'rises', 'is rising']),
      ],
      essays: ['Viết đoạn văn 120-150 từ kể về quá trình học tiếng Anh của bạn từ khi bắt đầu đến nay. Phân biệt rõ khi nào dùng hiện tại hoàn thành và khi nào dùng quá khứ đơn.'],
    },
  }),

  ...section('en-s4', {
    easy: {
      quiz: [
        q('I ___ my grandmother last Sunday.', 'visited', ['visit', 'visiting', 'visits']),
        q('Quá khứ của "buy" là:', 'bought', ['buyed', 'brought', 'buys']),
        q('She ___ go to school yesterday.', "didn't", ["don't", "doesn't", "wasn't"]),
        q('Từ nào là dấu hiệu của thì quá khứ đơn?', 'last year', ['now', 'tomorrow', 'every day']),
        q('___ you watch the match yesterday?', 'Did', ['Do', 'Does', 'Have']),
      ],
      essays: ['Viết 5 câu kể những việc bạn đã làm vào cuối tuần trước (thì quá khứ đơn).'],
    },
    medium: {
      quiz: [
        q('When I was a child, I ___ in the countryside.', 'lived', ['live', 'have lived', 'living']),
        q('He ___ the door, ___ in and ___ down.', 'opened / walked / sat', ['opens / walked / sat', 'opened / walks / sits', 'has opened / walked / sat']),
        q('Quá khứ của "stop" là:', 'stopped', ['stoped', 'stopt', 'stopping']),
        q('What ___ you do last weekend?', 'did', ['do', 'have', 'were']),
        q('Chọn câu đúng:', "They didn't go to the party.", ["They didn't went to the party.", 'They not went to the party.', "They doesn't go to the party."]),
      ],
      essays: ['Viết đoạn văn 80-100 từ kể về một chuyến đi đáng nhớ của bạn (đi đâu, với ai, làm gì), dùng ít nhất 5 động từ bất quy tắc.'],
    },
    hard: {
      quiz: [
        q('I ___ him since we ___ at university.', 'have known / met', ['knew / have met', 'know / meet', 'have known / have met']),
        q('Chọn câu đúng:', 'I finished the project two days ago.', ['I have finished the project two days ago.', 'I finish the project two days ago.', 'I did finished the project two days ago.']),
        q('She used to ___ long hair when she was young.', 'have', ['had', 'having', 'has']),
        q('The last time I ___ to the cinema was in May.', 'went', ['go', 'have gone', 'going']),
        q('Đuôi -ed của "wanted" được phát âm là:', '/ɪd/', ['/t/', '/d/', '/s/']),
      ],
      essays: ['Viết đoạn văn 120-150 từ kể về tuổi thơ của bạn, kết hợp quá khứ đơn, used to và ít nhất 2 câu hiện tại hoàn thành để so sánh với hiện nay.'],
    },
  }),

  // =================================================================
  // TOÁN 9
  // =================================================================
  ...section('ma-s1', {
    easy: {
      quiz: [
        q('√49 bằng:', '7', ['-7', '±7', '49']),
        q('Căn bậc hai số học của 16 là:', '4', ['-4', '±4', '8']),
        q('√x xác định khi:', 'x ≥ 0', ['x > 0', 'x < 0', 'x ≠ 0']),
        q('√((-5)²) bằng:', '5', ['-5', '25', '±5']),
        q('√4 · √9 bằng:', '6', ['5', '13', '36']),
      ],
      essays: ['Tính và trình bày lời giải: a) √81 + √25; b) √((-7)²); c) √2 · √8; d) √1,44.'],
    },
    medium: {
      quiz: [
        q('Rút gọn √12 được:', '2√3', ['3√2', '4√3', '6']),
        q('√(2x - 4) xác định khi:', 'x ≥ 2', ['x > 2', 'x ≤ 2', 'x ≥ -2']),
        q('√((√3 - 2)²) bằng:', '2 - √3', ['√3 - 2', '2 + √3', '-2 - √3']),
        q('√50 - √18 bằng:', '2√2', ['√32', '4√2', '8']),
        q('Trục căn thức ở mẫu của 3/√3 được:', '√3', ['3√3', '1', '3']),
      ],
      essays: ['Rút gọn biểu thức A = 2√12 - 3√27 + √75 và tìm điều kiện xác định của √(3 - x) + √(x + 1). Trình bày đầy đủ các bước.'],
    },
    hard: {
      quiz: [
        q('Trục căn thức ở mẫu của 1/(√3 - 1) được:', '(√3 + 1)/2', ['√3 + 1', '(√3 - 1)/2', '(1 - √3)/2']),
        q('Nghiệm của phương trình √(x - 1) = 3 là:', 'x = 10', ['x = 4', 'x = 8', 'x = 2']),
        q('Với x < 0, √(4x²) bằng:', '-2x', ['2x', '4x', '±2x']),
        q('√(4 - 2√3) bằng:', '√3 - 1', ['1 - √3', '√3 + 1', '2 - √3']),
        q('Giá trị nhỏ nhất của biểu thức √x + 2 (x ≥ 0) là:', '2', ['0', '√2', '4']),
      ],
      essays: ['Cho P = (√x + 1)/(√x - 1) - (√x - 1)/(√x + 1) với x ≥ 0, x ≠ 1. a) Rút gọn P. b) Tìm x để P = 2. Trình bày đầy đủ lời giải.'],
    },
  }),

  ...section('ma-s2', {
    easy: {
      quiz: [
        q('Hàm số nào là hàm số bậc nhất?', 'y = 2x + 1', ['y = x² + 1', 'y = 1/x', 'y = 3']),
        q('Hàm số y = -3x + 2 là hàm số:', 'nghịch biến', ['đồng biến', 'không đổi', 'không xác định']),
        q('Đồ thị hàm số y = 2x + 1 cắt trục tung tại điểm:', '(0; 1)', ['(1; 0)', '(0; 2)', '(2; 0)']),
        q('Hệ số góc của đường thẳng y = 5x - 3 là:', '5', ['-3', '3', '-5']),
        q('Hàm số y = ax + b (a ≠ 0) đồng biến khi:', 'a > 0', ['a < 0', 'b > 0', 'b < 0']),
      ],
      essays: ['Cho hàm số y = 2x - 1. a) Hàm số đồng biến hay nghịch biến? Vì sao? b) Lập bảng giá trị với x = -1; 0; 1; 2. c) Vẽ đồ thị hàm số.'],
    },
    medium: {
      quiz: [
        q('Đồ thị hàm số y = 2x - 4 cắt trục hoành tại điểm:', '(2; 0)', ['(-2; 0)', '(0; -4)', '(4; 0)']),
        q('Hai đường thẳng y = 3x + 1 và y = 3x - 2:', 'song song', ['cắt nhau', 'trùng nhau', 'vuông góc']),
        q('Điểm nào thuộc đồ thị hàm số y = -x + 3?', '(1; 2)', ['(2; 2)', '(0; -3)', '(3; 3)']),
        q('Hàm số y = (m - 2)x + 1 đồng biến khi:', 'm > 2', ['m < 2', 'm = 2', 'm ≠ 2']),
        q('Đường thẳng y = ax + 2 đi qua điểm (1; 5) thì a bằng:', '3', ['2', '5', '7']),
      ],
      essays: ['Cho hai hàm số y = x + 2 và y = -2x + 5. a) Vẽ hai đồ thị trên cùng một mặt phẳng tọa độ. b) Tìm tọa độ giao điểm của hai đồ thị bằng phép tính.'],
    },
    hard: {
      quiz: [
        q('Đường thẳng y = (m - 1)x + 3 song song với y = 2x - 1 khi:', 'm = 3', ['m = 1', 'm = 2', 'm = -1']),
        q('Hai đường thẳng y = 2x + 1 và y = -x + 4 cắt nhau tại điểm:', '(1; 3)', ['(3; 1)', '(1; 2)', '(2; 5)']),
        q('Đường thẳng đi qua A(1; 3) và B(2; 5) là:', 'y = 2x + 1', ['y = x + 2', 'y = 3x', 'y = 2x + 3']),
        q('Góc tạo bởi đường thẳng y = x + 1 và trục Ox bằng:', '45°', ['30°', '60°', '90°']),
        q('Đồ thị y = (2m - 1)x + m cắt trục tung tại điểm có tung độ bằng 3 khi:', 'm = 3', ['m = 1', 'm = 2', 'm = -3']),
      ],
      essays: ['Cho hàm số y = (m - 1)x + 2m - 3 (m ≠ 1). a) Tìm m để đồ thị song song với đường thẳng y = 3x + 1. b) Chứng minh đồ thị luôn đi qua một điểm cố định với mọi m. Trình bày đầy đủ lời giải.'],
    },
  }),

  ...section('ma-s3', {
    easy: {
      quiz: [
        q('Cặp số nào là nghiệm của phương trình x + y = 3?', '(1; 2)', ['(2; 2)', '(0; 2)', '(3; 1)']),
        q('Nghiệm của hệ x + y = 4 và x - y = 2 là:', '(3; 1)', ['(1; 3)', '(2; 2)', '(4; 0)']),
        q('Phương trình nào là phương trình bậc nhất hai ẩn?', '2x + 3y = 5', ['x² + y = 1', 'xy = 2', '1/x + y = 3']),
        q('Giải hệ x = 2 và x + y = 5 được y bằng:', '3', ['2', '5', '7']),
        q('Hệ hai phương trình bậc nhất hai ẩn có thể có:', '1 nghiệm, vô nghiệm hoặc vô số nghiệm', ['chỉ 1 nghiệm', 'luôn vô số nghiệm', 'luôn 2 nghiệm']),
      ],
      essays: ['Giải hệ phương trình x + y = 7 và x - y = 3 bằng hai cách: phương pháp thế và phương pháp cộng đại số.'],
    },
    medium: {
      quiz: [
        q('Nghiệm của hệ 2x + y = 7 và x - y = 2 là:', '(3; 1)', ['(1; 3)', '(2; 3)', '(3; 2)']),
        q('Hệ x + y = 2 và 2x + 2y = 4 có:', 'vô số nghiệm', ['1 nghiệm', 'vô nghiệm', '2 nghiệm']),
        q('Hệ x + 2y = 3 và x + 2y = 5 có:', 'vô nghiệm', ['1 nghiệm', 'vô số nghiệm', '2 nghiệm']),
        q('Nghiệm của hệ 3x + 2y = 8 và x + 2y = 4 là:', '(2; 1)', ['(1; 2)', '(2; 2)', '(0; 4)']),
        q('Giải hệ 2x + 3y = 5 và 2x - y = 1 bằng phương pháp cộng, ta nên:', 'trừ vế theo vế hai phương trình', ['cộng vế theo vế hai phương trình', 'nhân phương trình thứ nhất với 2', 'bình phương hai vế']),
      ],
      essays: ['Giải các hệ phương trình: a) 2x + 3y = 13 và 3x - y = 3; b) 4x - 2y = 6 và -2x + y = -3. Nhận xét số nghiệm của mỗi hệ.'],
    },
    hard: {
      quiz: [
        q('Nghiệm của hệ 3x - 2y = 4 và 2x + 3y = 7 là:', '(2; 1)', ['(1; 2)', '(2; -1)', '(-2; 1)']),
        q('Hệ x + y = 3 và mx + y = 1 vô nghiệm khi:', 'm = 1', ['m = 0', 'm = -1', 'm = 3']),
        q('Hệ 1/x + 1/y = 5 và 1/x - 1/y = 1 có nghiệm (x; y) là:', '(1/3; 1/2)', ['(3; 2)', '(1/2; 1/3)', '(2; 3)']),
        q('Đường thẳng y = ax + b đi qua A(1; 2) và B(3; 8) thì (a; b) là:', '(3; -1)', ['(2; 0)', '(3; 1)', '(-3; 5)']),
        q('Hệ 2x + y = 1 và 4x + 2y = m có vô số nghiệm khi:', 'm = 2', ['m = 1', 'm = 4', 'm = 0']),
      ],
      essays: ['Cho hệ phương trình mx + y = 2 và x + my = 2. a) Giải hệ khi m = 2. b) Tìm m để hệ có nghiệm duy nhất, vô nghiệm, vô số nghiệm. Trình bày đầy đủ lời giải.'],
    },
  }),

  ...section('ma-s4', {
    easy: {
      quiz: [
        q('Bước đầu tiên khi giải bài toán bằng cách lập hệ phương trình là:', 'Chọn ẩn và đặt điều kiện cho ẩn', ['Giải hệ phương trình', 'Kết luận', 'Vẽ hình']),
        q('Công thức tính quãng đường là:', 's = v · t', ['s = v + t', 's = v / t', 's = t / v']),
        q('Tổng hai số là 10, hiệu của chúng là 2. Hai số đó là:', '6 và 4', ['7 và 3', '8 và 2', '5 và 5']),
        q('Số có hai chữ số, chữ số hàng chục là a, hàng đơn vị là b được viết là:', '10a + b', ['a + b', '10b + a', 'a · b']),
        q('Vận tốc xuôi dòng bằng:', 'v thực + v nước', ['v thực - v nước', 'v thực · v nước', 'v nước - v thực']),
      ],
      essays: ['Giải bài toán: Tổng hai số bằng 45, hiệu của chúng bằng 9. Tìm hai số đó (lập hệ phương trình, trình bày đủ các bước).'],
    },
    medium: {
      quiz: [
        q('Hai số có tổng 50, số lớn gấp 4 lần số nhỏ. Số nhỏ là:', '10', ['12', '40', '5']),
        q('Mua 2 bút và 3 vở hết 21 nghìn đồng, 1 bút và 1 vở hết 8 nghìn đồng. Giá 1 quyển vở là:', '5 nghìn đồng', ['3 nghìn đồng', '4 nghìn đồng', '6 nghìn đồng']),
        q('Ca nô xuôi dòng với vận tốc 25 km/h, ngược dòng 15 km/h. Vận tốc dòng nước là:', '5 km/h', ['10 km/h', '20 km/h', '40 km/h']),
        q('Hai vòi cùng chảy thì 4 giờ đầy bể. Mỗi giờ hai vòi cùng chảy được:', '1/4 bể', ['4 bể', '1/2 bể', '1/8 bể']),
        q('Hình chữ nhật có chu vi 30 cm, chiều dài hơn chiều rộng 5 cm. Chiều dài là:', '10 cm', ['15 cm', '12,5 cm', '20 cm']),
      ],
      essays: ['Giải bài toán: Một mảnh vườn hình chữ nhật có chu vi 72 m. Nếu tăng chiều rộng thêm 2 m và giảm chiều dài 2 m thì mảnh vườn trở thành hình vuông. Tính diện tích mảnh vườn.'],
    },
    hard: {
      quiz: [
        q('Hai vòi cùng chảy 6 giờ thì đầy bể. Vòi thứ nhất chảy riêng mất 10 giờ. Vòi thứ hai chảy riêng mất:', '15 giờ', ['12 giờ', '16 giờ', '4 giờ']),
        q('Một số có hai chữ số, tổng các chữ số bằng 9; đổi chỗ hai chữ số được số mới lớn hơn số cũ 27 đơn vị. Số đó là:', '36', ['63', '45', '27']),
        q('Ô tô đi từ A đến B với vận tốc 40 km/h, lúc về đi 50 km/h nên thời gian về ít hơn thời gian đi 30 phút. Quãng đường AB dài:', '100 km', ['80 km', '120 km', '90 km']),
        q('Hai người cùng làm 12 ngày xong việc. Người thứ nhất làm 3 ngày, người thứ hai làm 5 ngày thì được 1/3 công việc. Người thứ nhất làm một mình xong trong:', '24 ngày', ['20 ngày', '30 ngày', '18 ngày']),
        q('Ca nô xuôi dòng 3 giờ được 72 km, ngược dòng 3 giờ được 48 km. Vận tốc thực của ca nô và vận tốc dòng nước lần lượt là:', '20 km/h và 4 km/h', ['24 km/h và 16 km/h', '18 km/h và 6 km/h', '22 km/h và 2 km/h']),
      ],
      essays: ['Giải bài toán: Hai đội cùng làm một công việc trong 16 ngày thì xong. Nếu đội I làm 3 ngày và đội II làm 6 ngày thì được 25% công việc. Hỏi mỗi đội làm một mình thì bao lâu xong công việc?'],
    },
  }),

  // =================================================================
  // HÓA HỌC 10 – CẤU TẠO NGUYÊN TỬ
  // =================================================================
  ...section('ch-s1', {
    easy: {
      quiz: [
        q('Hạt mang điện tích âm trong nguyên tử là:', 'electron', ['proton', 'neutron', 'hạt nhân']),
        q('Hạt nhân nguyên tử gồm:', 'proton và neutron', ['proton và electron', 'neutron và electron', 'chỉ có proton']),
        q('Hạt không mang điện là:', 'neutron', ['proton', 'electron', 'ion']),
        q('Trong nguyên tử trung hòa về điện, số proton bằng số:', 'electron', ['neutron', 'khối', 'lớp electron']),
        q('Số khối A được tính bằng:', 'A = Z + N', ['A = Z - N', 'A = Z + E', 'A = N - Z']),
      ],
      essays: ['Trình bày thành phần cấu tạo nguyên tử: tên các loại hạt, vị trí, điện tích và khối lượng gần đúng của mỗi loại hạt.'],
    },
    medium: {
      quiz: [
        q('Nguyên tử Na có Z = 11, A = 23. Số neutron là:', '12', ['11', '23', '34']),
        q('Nguyên tử có 17 proton và 18 neutron. Số khối là:', '35', ['17', '18', '1']),
        q('Khối lượng nguyên tử tập trung chủ yếu ở:', 'hạt nhân', ['lớp vỏ electron', 'các electron lớp ngoài cùng', 'phân bố đều trong nguyên tử']),
        q('Nguyên tử có tổng số hạt là 34 và số khối là 23. Số electron là:', '11', ['12', '23', '34']),
        q('Điện tích hạt nhân của nguyên tử có 8 proton là:', '+8', ['-8', '0', '+16']),
      ],
      essays: ['Nguyên tử Al có Z = 13, A = 27. a) Tính số proton, neutron, electron. b) Tính tổng số hạt và số hạt mang điện. Trình bày lời giải.'],
    },
    hard: {
      quiz: [
        q('Nguyên tử X có tổng số hạt là 40, số hạt mang điện nhiều hơn số hạt không mang điện là 12. Số khối của X là:', '27', ['26', '13', '40']),
        q('Nguyên tử có tổng số hạt là 28, số hạt không mang điện chiếm khoảng 35,7%. Số neutron là:', '10', ['9', '18', '19']),
        q('Ion X²⁺ có 10 electron và 12 neutron. Số khối của X là:', '24', ['22', '12', '20']),
        q('Nguyên tử khối xấp xỉ bằng số khối vì:', 'electron có khối lượng rất nhỏ, proton và neutron đều ≈ 1 amu', ['số proton luôn bằng số neutron', 'electron nặng bằng proton', 'hạt nhân không chứa neutron']),
        q('Nguyên tử có tổng số hạt là 58, số neutron nhiều hơn số proton 1 hạt. Số khối là:', '39', ['38', '19', '58']),
      ],
      essays: ['Nguyên tử X có tổng số hạt là 82, số hạt mang điện nhiều hơn số hạt không mang điện là 22. a) Xác định Z, N, A của X. b) X là nguyên tố nào? Viết kí hiệu nguyên tử của X.'],
    },
  }),

  ...section('ch-s2', {
    easy: {
      quiz: [
        q('Nguyên tố hóa học là tập hợp các nguyên tử có cùng:', 'số proton', ['số neutron', 'số khối', 'khối lượng']),
        q('Đồng vị là các nguyên tử có cùng số proton nhưng khác số:', 'neutron', ['electron', 'proton', 'lớp electron']),
        q('Trong kí hiệu ²³₁₁Na, số 11 là:', 'số hiệu nguyên tử Z', ['số khối', 'số neutron', 'nguyên tử khối']),
        q('Cặp nguyên tử nào là đồng vị của nhau?', '¹²C và ¹³C', ['¹⁴C và ¹⁴N', '¹⁶O và ³²S', '²³Na và ²⁴Mg']),
        q('Trong kí hiệu ³⁵₁₇Cl, số khối là:', '35', ['17', '18', '52']),
      ],
      essays: ['Thế nào là nguyên tố hóa học? Thế nào là đồng vị? Cho 2 ví dụ về đồng vị và giải thích.'],
    },
    medium: {
      quiz: [
        q('Nguyên tử ³⁷₁₇Cl có số neutron là:', '20', ['17', '37', '54']),
        q('Hai đồng vị ³⁵Cl và ³⁷Cl khác nhau về:', 'số neutron', ['số proton', 'số electron', 'điện tích hạt nhân']),
        q('Cu có 2 đồng vị ⁶³Cu (73%) và ⁶⁵Cu (27%). Nguyên tử khối trung bình của Cu là:', '63,54', ['64', '63,46', '64,46']),
        q('Nguyên tố X có Z = 8. X là:', 'oxi', ['nitơ', 'flo', 'cacbon']),
        q('Các đồng vị của cùng một nguyên tố có tính chất hóa học:', 'gần như giống nhau', ['hoàn toàn khác nhau', 'chỉ giống về khối lượng', 'không xác định được']),
      ],
      essays: ['Nguyên tố Cl có 2 đồng vị ³⁵Cl chiếm 75% và ³⁷Cl chiếm 25% số nguyên tử. a) Tính nguyên tử khối trung bình của Cl. b) Tính số neutron của mỗi đồng vị.'],
    },
    hard: {
      quiz: [
        q('Bo có 2 đồng vị ¹⁰B và ¹¹B, nguyên tử khối trung bình 10,81. Phần trăm số nguyên tử ¹⁰B là:', '19%', ['81%', '10%', '90%']),
        q('Brom có nguyên tử khối trung bình 79,91, gồm ⁷⁹Br và ⁸¹Br. Phần trăm số nguyên tử ⁸¹Br là:', '45,5%', ['54,5%', '50%', '9,1%']),
        q('Hiđro có 3 đồng vị, oxi có 3 đồng vị (¹⁶O, ¹⁷O, ¹⁸O). Số loại phân tử H₂O khác nhau có thể tạo thành là:', '18', ['9', '6', '12']),
        q('Cl có 2 đồng vị ³⁵Cl (75%) và ³⁷Cl (25%). Phần trăm khối lượng ³⁵Cl trong HCl (H = 1) là:', '71,92%', ['75%', '95,89%', '24,66%']),
        q('Cu có nguyên tử khối trung bình 63,54, gồm ⁶³Cu và ⁶⁵Cu. Tỉ lệ số nguyên tử ⁶³Cu : ⁶⁵Cu là:', '73 : 27', ['27 : 73', '1 : 1', '63 : 65']),
      ],
      essays: ['Nguyên tố Cu có nguyên tử khối trung bình 63,54 và 2 đồng vị ⁶³Cu, ⁶⁵Cu. a) Tính phần trăm số nguyên tử mỗi đồng vị. b) Tính phần trăm khối lượng ⁶³Cu trong CuO (O = 16).'],
    },
  }),

  ...section('ch-s3', {
    easy: {
      quiz: [
        q('Phân lớp s chứa tối đa bao nhiêu electron?', '2', ['6', '10', '8']),
        q('Phân lớp p chứa tối đa bao nhiêu electron?', '6', ['2', '8', '10']),
        q('Cấu hình electron của H (Z = 1) là:', '1s¹', ['1s²', '2s¹', '1p¹']),
        q('Lớp thứ nhất (n = 1) chứa tối đa:', '2 electron', ['8 electron', '18 electron', '1 electron']),
        q('Cấu hình electron của O (Z = 8) là:', '1s² 2s² 2p⁴', ['1s² 2s² 2p⁶', '1s² 2s⁶', '1s² 2p⁶']),
      ],
      essays: ['Viết cấu hình electron của các nguyên tử có Z = 3, 7, 9, 11 và cho biết số electron lớp ngoài cùng của mỗi nguyên tử.'],
    },
    medium: {
      quiz: [
        q('Cấu hình electron của Na (Z = 11) là:', '1s² 2s² 2p⁶ 3s¹', ['1s² 2s² 2p⁷', '1s² 2s² 2p⁶ 3p¹', '1s² 2s² 2p⁵ 3s²']),
        q('Nguyên tử Mg (Z = 12) có bao nhiêu electron lớp ngoài cùng?', '2', ['12', '8', '1']),
        q('Nguyên tố có cấu hình 1s² 2s² 2p⁶ 3s² 3p⁵ là:', 'phi kim', ['kim loại', 'khí hiếm', 'không xác định được']),
        q('Thứ tự mức năng lượng nào đúng?', '3p < 4s < 3d', ['3d < 4s < 4p', '4s < 3p < 3d', '3p < 3d < 4s']),
        q('Số electron lớp ngoài cùng của Ne (Z = 10) là:', '8', ['2', '10', '6']),
      ],
      essays: ['Viết cấu hình electron của Na (Z = 11), S (Z = 16), Ar (Z = 18). Dựa vào số electron lớp ngoài cùng, cho biết mỗi nguyên tố là kim loại, phi kim hay khí hiếm và giải thích.'],
    },
    hard: {
      quiz: [
        q('Cấu hình electron của Fe (Z = 26) là:', '1s² 2s² 2p⁶ 3s² 3p⁶ 3d⁶ 4s²', ['1s² 2s² 2p⁶ 3s² 3p⁶ 3d⁸', '1s² 2s² 2p⁶ 3s² 3p⁶ 4s² 4p⁶', '1s² 2s² 2p⁶ 3s² 3p⁶ 3d⁴ 4s² 4p²']),
        q('Cấu hình electron của Cr (Z = 24) là:', '[Ar] 3d⁵ 4s¹', ['[Ar] 3d⁴ 4s²', '[Ar] 3d⁶', '[Ar] 4s² 4p⁴']),
        q('Cấu hình electron của ion Fe³⁺ (Z = 26) là:', '[Ar] 3d⁵', ['[Ar] 3d³ 4s²', '[Ar] 3d⁶ 4s²', '[Ar] 3d⁴ 4s¹']),
        q('Nguyên tử X có electron cuối cùng điền vào phân lớp 3p³. Số hiệu nguyên tử của X là:', '15', ['13', '3', '18']),
        q('Cấu hình electron của Cu (Z = 29) là:', '[Ar] 3d¹⁰ 4s¹', ['[Ar] 3d⁹ 4s²', '[Ar] 3d¹¹', '[Ar] 4s² 4p⁹']),
      ],
      essays: ['Viết cấu hình electron của Fe (Z = 26), Fe²⁺, Fe³⁺ và Cr (Z = 24). Giải thích vì sao Fe³⁺ bền hơn Fe²⁺ và vì sao cấu hình electron của Cr không theo đúng thứ tự mức năng lượng.'],
    },
  }),
]
