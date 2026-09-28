// =====================================================================
// TÀI LIỆU MẪU CHO "TẠO BẰNG AI" (GĐ5e – mô phỏng)
// Khi gia sư tải tài liệu lên, hệ thống "phân tích" bằng cách lấy tài liệu mẫu
// theo MÔN của lớp (so với classes.subject). Mỗi tài liệu chia thành các phần (sections).
// Câu hỏi của từng phần nằm trong aiQuestionBank.js (theo sectionId).
// =====================================================================

export const aiSampleDocs = [
  // ----- Tiếng Anh (lớp IELTS) -----
  {
    id: 'doc-en',
    subject: 'Tiếng Anh',
    title: 'Các thì trong tiếng Anh',
    sections: [
      {
        id: 'en-s1',
        title: 'Hiện tại đơn',
        content:
          'Cách dùng: diễn tả thói quen, việc lặp lại, sự thật hiển nhiên, lịch trình cố định.\n' +
          'Công thức: (+) S + V(s/es); (-) S + do/does + not + V; (?) Do/Does + S + V?\n' +
          'Chủ ngữ ngôi thứ ba số ít (he, she, it) thêm s/es vào động từ: works, watches, goes.\n' +
          'Dấu hiệu: always, usually, often, sometimes, never, every day.\n' +
          'Ví dụ: She usually goes to school by bus. The sun rises in the east. The train leaves at 7 a.m.',
      },
      {
        id: 'en-s2',
        title: 'Hiện tại tiếp diễn',
        content:
          'Cách dùng: hành động đang xảy ra lúc nói, tình huống tạm thời, kế hoạch đã sắp xếp trong tương lai gần.\n' +
          'Công thức: (+) S + am/is/are + V-ing; (-) S + am/is/are + not + V-ing; (?) Am/Is/Are + S + V-ing?\n' +
          'Dấu hiệu: now, right now, at the moment, Look!, Listen!\n' +
          'Động từ chỉ trạng thái (know, like, want, believe) thường không dùng ở dạng tiếp diễn.\n' +
          'Ví dụ: They are playing football now. I am meeting my teacher tomorrow.',
      },
      {
        id: 'en-s3',
        title: 'Hiện tại hoàn thành',
        content:
          'Cách dùng: hành động đã xảy ra nhưng không rõ thời điểm, kéo dài từ quá khứ đến hiện tại, kết quả còn liên quan đến hiện tại.\n' +
          'Công thức: (+) S + have/has + V3/ed; (-) S + have/has + not + V3/ed; (?) Have/Has + S + V3/ed?\n' +
          'Dấu hiệu: already, yet, just, ever, never, since + mốc thời gian, for + khoảng thời gian, so far.\n' +
          'Ví dụ: I have lived here since 2020. She has just finished her homework. Have you ever been to Hue?',
      },
      {
        id: 'en-s4',
        title: 'Quá khứ đơn',
        content:
          'Cách dùng: hành động đã xảy ra và kết thúc tại một thời điểm xác định trong quá khứ; chuỗi hành động nối tiếp trong quá khứ.\n' +
          'Công thức: (+) S + V2/ed; (-) S + did + not + V; (?) Did + S + V?\n' +
          'Động từ bất quy tắc: go – went, see – saw, buy – bought, take – took.\n' +
          'Dấu hiệu: yesterday, last week, ago, in 2019, when I was a child.\n' +
          'Ví dụ: We visited Da Nang last summer. He didn\'t go to school yesterday.',
      },
    ],
  },

  // ----- Toán (lớp 9) -----
  {
    id: 'doc-math',
    subject: 'Toán',
    title: 'Toán 9 – Căn bậc hai, hàm số bậc nhất và hệ phương trình',
    sections: [
      {
        id: 'ma-s1',
        title: 'Căn bậc hai',
        content:
          'Căn bậc hai số học của số a ≥ 0 là số x ≥ 0 sao cho x² = a, kí hiệu √a. Ví dụ √25 = 5.\n' +
          '√A xác định (có nghĩa) khi A ≥ 0.\n' +
          'Hằng đẳng thức: √(A²) = |A|. Ví dụ √((-3)²) = 3.\n' +
          'Quy tắc: √(A·B) = √A·√B (A, B ≥ 0); √(A/B) = √A/√B (A ≥ 0, B > 0).\n' +
          'Đưa thừa số ra ngoài dấu căn: √(A²B) = |A|√B (B ≥ 0). Ví dụ √12 = 2√3.\n' +
          'Trục căn thức ở mẫu: 1/√a = √a/a (a > 0).',
      },
      {
        id: 'ma-s2',
        title: 'Hàm số bậc nhất',
        content:
          'Hàm số bậc nhất có dạng y = ax + b (a ≠ 0).\n' +
          'a > 0: hàm số đồng biến trên R; a < 0: hàm số nghịch biến trên R.\n' +
          'Đồ thị là đường thẳng cắt trục tung tại điểm (0; b), cắt trục hoành tại điểm (-b/a; 0).\n' +
          'a gọi là hệ số góc. Hai đường thẳng y = ax + b và y = a\'x + b\': song song khi a = a\' và b ≠ b\'; trùng nhau khi a = a\' và b = b\'; cắt nhau khi a ≠ a\'.\n' +
          'Ví dụ: y = 2x + 1 đồng biến, cắt trục tung tại (0; 1).',
      },
      {
        id: 'ma-s3',
        title: 'Hệ hai phương trình bậc nhất hai ẩn',
        content:
          'Phương trình bậc nhất hai ẩn: ax + by = c (a, b không đồng thời bằng 0).\n' +
          'Hệ hai phương trình có thể có 1 nghiệm, vô nghiệm hoặc vô số nghiệm.\n' +
          'Phương pháp thế: rút một ẩn từ một phương trình rồi thế vào phương trình còn lại.\n' +
          'Phương pháp cộng đại số: nhân hệ số để hệ số của một ẩn bằng nhau hoặc đối nhau, rồi cộng/trừ hai phương trình.\n' +
          'Ví dụ: x + y = 5 và x - y = 1 → cộng lại được 2x = 6, x = 3, y = 2.',
      },
      {
        id: 'ma-s4',
        title: 'Giải bài toán bằng cách lập hệ phương trình',
        content:
          'Các bước: (1) Chọn ẩn, đặt đơn vị và điều kiện cho ẩn; (2) Biểu diễn các đại lượng chưa biết theo ẩn; ' +
          '(3) Lập hệ phương trình; (4) Giải hệ; (5) Đối chiếu điều kiện và kết luận.\n' +
          'Dạng chuyển động: quãng đường = vận tốc × thời gian (s = v·t). Xuôi dòng: v thực + v nước; ngược dòng: v thực - v nước.\n' +
          'Dạng năng suất / công việc: khối lượng công việc = năng suất × thời gian; làm chung thì cộng năng suất.\n' +
          'Dạng tìm số: số có hai chữ số là 10a + b.',
      },
    ],
  },

  // ----- Hóa học (lớp 10) -----
  {
    id: 'doc-chem',
    subject: 'Hóa học',
    title: 'Hóa học 10 – Cấu tạo nguyên tử',
    sections: [
      {
        id: 'ch-s1',
        title: 'Thành phần nguyên tử',
        content:
          'Nguyên tử gồm hạt nhân mang điện dương và lớp vỏ gồm các electron mang điện âm.\n' +
          'Hạt nhân gồm proton (điện tích +1, khối lượng ≈ 1 amu) và neutron (không mang điện, khối lượng ≈ 1 amu). Electron có điện tích -1, khối lượng rất nhỏ (≈ 0,00055 amu).\n' +
          'Nguyên tử trung hòa về điện: số proton = số electron.\n' +
          'Số khối A = Z + N (Z: số proton, N: số neutron). Khối lượng nguyên tử tập trung gần như hoàn toàn ở hạt nhân.\n' +
          'Ví dụ: nguyên tử Na có Z = 11, A = 23 → N = 12.',
      },
      {
        id: 'ch-s2',
        title: 'Nguyên tố hóa học và đồng vị',
        content:
          'Nguyên tố hóa học là tập hợp các nguyên tử có cùng số proton (cùng điện tích hạt nhân Z).\n' +
          'Kí hiệu nguyên tử: số khối A ghi phía trên, số hiệu Z ghi phía dưới bên trái kí hiệu nguyên tố (vd ²³₁₁Na).\n' +
          'Đồng vị: các nguyên tử cùng số proton nhưng khác số neutron, nên khác số khối. Ví dụ ¹²C và ¹³C; ³⁵Cl và ³⁷Cl.\n' +
          'Nguyên tử khối trung bình: Ā = (A₁·x₁ + A₂·x₂ + ...) / 100, với x là phần trăm số nguyên tử mỗi đồng vị.\n' +
          'Ví dụ: Cl gồm 75% ³⁵Cl và 25% ³⁷Cl → Ā = (35·75 + 37·25)/100 = 35,5.',
      },
      {
        id: 'ch-s3',
        title: 'Cấu hình electron nguyên tử',
        content:
          'Electron xếp vào các lớp (n = 1, 2, 3...) và phân lớp s, p, d, f. Số electron tối đa: s có 2, p có 6, d có 10, f có 14.\n' +
          'Thứ tự mức năng lượng: 1s 2s 2p 3s 3p 4s 3d 4p 5s...\n' +
          'Lớp thứ n chứa tối đa 2n² electron (lớp 1: 2, lớp 2: 8, lớp 3: 18).\n' +
          'Ví dụ: O (Z = 8): 1s² 2s² 2p⁴ → 6 electron lớp ngoài cùng. Na (Z = 11): 1s² 2s² 2p⁶ 3s¹.\n' +
          'Nguyên tử có 1, 2, 3 electron lớp ngoài cùng thường là kim loại; 5, 6, 7 thường là phi kim; 8 electron (He có 2) là khí hiếm.',
      },
    ],
  },
]

// Tìm tài liệu mẫu theo môn của lớp (không có -> null)
export function findSampleDoc(subject) {
  return aiSampleDocs.find((doc) => doc.subject === subject) || null
}
