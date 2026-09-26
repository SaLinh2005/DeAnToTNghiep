// =====================================================================
// GỬI THÔNG BÁO QUA ZALO (UC16 – mô phỏng, một chiều, không chat)
// =====================================================================

// Tạo bản ghi tin nhắn Zalo đã gửi (lưu vào bảng zaloMessages)
//   toPhone: SĐT người nhận; toName: tên người nhận nếu biết (có thể null)
//   type: 'class_link' | 'profile_link' | 'parent_link' | ... (bổ sung ở GĐ5g)
export function createZaloMessage({ tutorId, toPhone, toName = null, type, content }) {
  return {
    id: `z${Date.now()}`,
    tutorId,
    toPhone,
    toName,
    type,
    content,
    sentAt: new Date().toISOString(),
  }
}
