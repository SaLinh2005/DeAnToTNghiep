// Các hàm định dạng / xử lý chữ dùng chung

// Đổi ngày '2026-05-10' -> '10/05/2026'
export function formatDate(isoDate) {
  if (!isoDate) return '—'
  const [year, month, day] = isoDate.split('-')
  return `${day}/${month}/${year}`
}

// Chuẩn hóa chữ để tìm kiếm: bỏ dấu tiếng Việt, chữ thường, bỏ khoảng trắng 2 đầu
// vd: 'Nguyễn Thị Lan' -> 'nguyen thi lan', 'Đỗ' -> 'do'
export function normalizeText(text) {
  if (!text) return ''
  return text
    .normalize('NFD') // tách chữ và dấu: 'ễ' -> 'e' + dấu
    .replace(/[̀-ͯ]/g, '') // xóa các dấu
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim()
}
