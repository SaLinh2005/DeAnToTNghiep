// =====================================================================
// TỆP TẢI LÊN CỦA BÀI TẬP (GĐ5d) – làm giống tài liệu buổi học GĐ5c:
// tệp được đọc thành dataUrl và lưu trong trình duyệt (mô phỏng tải lên).
// - File đề / file đính kèm (gia sư): mọi định dạng, tối đa 20 MB theo nghiệp vụ.
// - File bài làm tự luận (học sinh): chỉ PDF, DOCX, XLSX, PPTX, JPG, PNG; tối đa 20 MB.
// Bản demo lưu tệp trong trình duyệt nên chỉ nhận tối đa 1 MB.
// =====================================================================
import { MAX_DOCUMENT_SIZE } from './sessions'
import { nowLocal } from './dates'

export const DEMO_MAX_SIZE = MAX_DOCUMENT_SIZE // 1 MB (giới hạn của bản demo)
export const SUBMISSION_MAX_SIZE = 20 * 1024 * 1024 // 20 MB (giới hạn nghiệp vụ)

// Đuôi tệp bài làm được nhận (jpeg là cách viết khác của jpg)
export const SUBMISSION_EXTENSIONS = ['pdf', 'docx', 'xlsx', 'pptx', 'jpg', 'jpeg', 'png']
export const SUBMISSION_ACCEPT = SUBMISSION_EXTENSIONS.map((ext) => `.${ext}`).join(',')

export const WRONG_TYPE_MESSAGE = 'Chỉ nhận tệp PDF, DOCX, XLSX, PPTX, JPG, PNG.'
export const OVER_20MB_MESSAGE = 'Tệp vượt quá 20 MB.'
export const DEMO_TOO_LARGE_MESSAGE = 'Tệp quá lớn. Bản demo chỉ tải lên được tệp tối đa 1 MB.'
export const READ_ERROR_MESSAGE = 'Không đọc được tệp. Vui lòng thử lại.'

// Lấy đuôi tệp: 'Bai-lam.PDF' -> 'pdf'
function extensionOf(name) {
  const parts = name.split('.')
  return parts.length > 1 ? parts.pop().toLowerCase() : ''
}

// Kiểm tra 1 tệp trước khi đọc. forSubmission = true: tệp bài làm của học sinh.
// Trả về câu lỗi, hoặc '' nếu hợp lệ.
export function checkFile(file, forSubmission) {
  if (forSubmission && !SUBMISSION_EXTENSIONS.includes(extensionOf(file.name))) return WRONG_TYPE_MESSAGE
  if (file.size > SUBMISSION_MAX_SIZE) return OVER_20MB_MESSAGE
  if (file.size > DEMO_MAX_SIZE) return DEMO_TOO_LARGE_MESSAGE
  return ''
}

// Tài liệu của gia sư (menu Tài liệu – 24/11/2026): chỉ PDF, DOCX, JPG, PNG, tối đa 20 MB
// (bản demo lưu trong trình duyệt nên vẫn chặn thêm ở 1 MB)
export const DOCUMENT_EXTENSIONS = ['pdf', 'docx', 'jpg', 'jpeg', 'png']
export const DOCUMENT_ACCEPT = DOCUMENT_EXTENSIONS.map((ext) => `.${ext}`).join(',')
export const DOCUMENT_INVALID_MESSAGE = 'Tệp phải có định dạng PDF, DOCX, JPG, PNG và không quá 20MB'
export function checkDocumentFile(file) {
  if (!DOCUMENT_EXTENSIONS.includes(extensionOf(file.name)) || file.size > SUBMISSION_MAX_SIZE) {
    return DOCUMENT_INVALID_MESSAGE
  }
  if (file.size > DEMO_MAX_SIZE) return DEMO_TOO_LARGE_MESSAGE
  return ''
}

// Ảnh mã QR nhận học phí của gia sư: chỉ PNG, JPG; bản demo tối đa 1 MB
export const QR_WRONG_TYPE_MESSAGE = 'Chỉ nhận ảnh PNG, JPG.'
export function checkImageFile(file) {
  if (!['png', 'jpg', 'jpeg'].includes(extensionOf(file.name))) return QR_WRONG_TYPE_MESSAGE
  if (file.size > DEMO_MAX_SIZE) return DEMO_TOO_LARGE_MESSAGE
  return ''
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

let counter = 0

// Đọc tệp -> { id, name, size, mimeType, dataUrl, uploadedAt }
export async function readUploadedFile(file) {
  counter += 1
  const dataUrl = await readFileAsDataUrl(file)
  return {
    id: `f${Date.now()}_${counter}`,
    name: file.name,
    size: file.size,
    mimeType: file.type || 'application/octet-stream',
    dataUrl,
    uploadedAt: nowLocal(),
  }
}
