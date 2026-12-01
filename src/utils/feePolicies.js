// =====================================================================
// CHÍNH SÁCH HỌC PHÍ CỦA LỚP (21/11/2026 – theo CSDL: bảng ChinhSachHocPhi)
//
// Bảng feePolicies: { id, classId, feeType, feeAmount, feeRules, fromDate }
//   - Mỗi lần gia sư đổi học phí (hình thức, mức phí, quy tắc tính vắng) -> THÊM 1 chính sách mới, áp dụng TỪ NGÀY LƯU.
//     Chính sách cũ giữ nguyên (không có ngày kết thúc: chính sách hết hiệu lực khi chính sách sau bắt đầu).
//   - Tính tiền: mỗi buổi lấy chính sách có hiệu lực vào NGÀY CỦA BUỔI ĐÓ;
//     lớp theo tháng: mỗi tháng lấy chính sách của NGÀY ĐẦU THÁNG; lớp theo khóa: chính sách của NGÀY BẮT ĐẦU KỲ.
//   - Đổi HÌNH THỨC học phí: chỉ được khi đã chốt hết học phí tới trước ngày áp dụng (canChangeFeeType).
//   - classes[].feeType / feeAmount / feeRules vẫn giữ = chính sách ĐANG ÁP DỤNG (để các màn hình đọc nhanh).
// =====================================================================
import { todayISO } from './format'

let counter = 0
function newId() {
  counter += 1
  return `cs${Date.now()}_${counter}`
}

// Phần học phí của 1 lớp / 1 form
function feeFields(source) {
  return {
    feeType: source.feeType,
    feeAmount: source.feeAmount ?? null,
    feeRules: source.feeType === 'per_session' ? source.feeRules || null : null,
  }
}

// 2 chính sách có giống nhau không (hình thức, mức phí, quy tắc vắng)
function samePolicy(a, b) {
  return JSON.stringify(feeFields(a)) === JSON.stringify(feeFields(b))
}

// Các chính sách của 1 lớp, cũ trước
export function classPolicies(db, classId) {
  return (db.feePolicies || []).filter((p) => p.classId === classId).sort((a, b) => a.fromDate.localeCompare(b.fromDate))
}

// Chính sách có hiệu lực vào ngày date (ngày trước chính sách đầu tiên -> dùng chính sách đầu tiên)
export function policyAt(db, classItem, date) {
  const list = classPolicies(db, classItem.id)
  if (list.length === 0) return feeFields(classItem) // lớp chưa có chính sách -> lấy thông tin trên lớp
  let found = list[0]
  list.forEach((p) => {
    if (p.fromDate <= date) found = p
  })
  return found
}

// Lớp nào chưa có chính sách thì tạo 1 chính sách từ thông tin học phí của lớp, áp dụng từ ngày bắt đầu lớp.
// Gọi khi nạp dữ liệu (storage.js) – chạy lại nhiều lần không sao.
export function withFeePolicies(db) {
  const policies = [...(db.feePolicies || [])]
  db.classes.forEach((c) => {
    if (!policies.some((p) => p.classId === c.id)) {
      policies.push({ id: `cs_${c.id}`, classId: c.id, ...feeFields(c), fromDate: c.startDate || todayISO() })
    }
  })
  return { ...db, feePolicies: policies }
}

// Lưu học phí mới của lớp (tạo / sửa lớp): khác chính sách đang áp dụng thì thêm chính sách từ ngày date.
// Đã có chính sách bắt đầu đúng ngày đó (vd sửa 2 lần trong 1 ngày) -> ghi đè chính sách đó.
export function saveFeePolicy(db, classItem, data, date = todayISO()) {
  const list = classPolicies(db, classItem.id)
  if (list.length > 0 && samePolicy(policyAt(db, classItem, date), data)) return db
  const sameDay = list.find((p) => p.fromDate === date)
  const policy = { id: sameDay ? sameDay.id : newId(), classId: classItem.id, ...feeFields(data), fromDate: date }
  const others = (db.feePolicies || []).filter((p) => p !== sameDay)
  return { ...db, feePolicies: [...others, policy] }
}

// Nhãn ngắn của mức phí ở 1 chính sách
export function hasFeeAmount(policy) {
  return policy.feeAmount !== null && policy.feeAmount !== undefined
}
