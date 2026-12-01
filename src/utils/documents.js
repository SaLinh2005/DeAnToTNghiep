// =====================================================================
// TÀI LIỆU CỦA GIA SƯ (menu "Tài liệu" – 24/10/2026)
// - Gia sư tải tài liệu lên ở trang Tài liệu (bảng documents), mỗi gia sư chỉ thấy tài liệu của mình.
// - Ở Nội dung buổi học, gia sư CHỌN tài liệu từ danh sách này (bảng sessionDocuments chỉ lưu documentId).
// - Xóa tài liệu ở trang Tài liệu thì tài liệu cũng bị bỏ khỏi mọi buổi học đang dùng.
// documents: { id, tutorId, name, size, mimeType, dataUrl, uploadedAt: 'YYYY-MM-DD' }
// =====================================================================
import { todayISO, normalizeText } from './format'

let counter = 0
function newId() {
  counter += 1
  return `tl${Date.now()}_${counter}`
}

// Tài liệu của 1 gia sư, mới tải lên trước
export function getTutorDocuments(db, tutorId) {
  return db.documents
    .filter((d) => d.tutorId === tutorId)
    .sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt) || b.id.localeCompare(a.id))
}

// Tìm theo tên tệp (không phân biệt hoa thường, có dấu / không dấu)
export function searchDocuments(documents, keyword) {
  const key = normalizeText(keyword.trim())
  if (!key) return documents
  return documents.filter((d) => normalizeText(d.name).includes(key))
}

// Thêm tài liệu vừa đọc từ máy (kết quả readUploadedFile trong utils/files.js)
export function addTutorDocument(db, tutorId, { name, size, mimeType, dataUrl }) {
  const doc = { id: newId(), tutorId, name, size, mimeType, dataUrl, uploadedAt: todayISO() }
  return { ...db, documents: [...db.documents, doc] }
}

// Số buổi học đang dùng tài liệu này
export function countSessionsUsing(db, documentId) {
  return db.sessionDocuments.filter((d) => d.documentId === documentId).length
}

// Xóa tài liệu + bỏ khỏi mọi buổi học đang dùng
export function deleteTutorDocument(db, documentId) {
  return {
    ...db,
    documents: db.documents.filter((d) => d.id !== documentId),
    sessionDocuments: db.sessionDocuments.filter((d) => d.documentId !== documentId),
  }
}

// Câu hỏi trong hộp xác nhận xóa
export function deleteDocumentMessage(db, doc) {
  const used = countSessionsUsing(db, doc.id)
  return used > 0
    ? `Xóa tài liệu "${doc.name}"? Tài liệu đang dùng ở ${used} buổi học và sẽ bị bỏ khỏi các buổi đó.`
    : `Xóa tài liệu "${doc.name}"?`
}
