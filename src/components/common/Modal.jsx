// Hộp thoại nổi dùng chung
// Cách dùng: <Modal open={open} title="Tiêu đề" onClose={...} footer={<nút/>}>nội dung</Modal>
// fullScreenMobile: trên điện thoại hiện toàn màn hình (dùng cho hộp thoại dài, vd "Tạo bằng AI")
import { useEffect } from 'react'
import { X } from 'lucide-react'

export default function Modal({ open, title, onClose, children, footer, size = 'md', fullScreenMobile = false }) {
  // Bấm phím Esc để đóng
  useEffect(() => {
    if (!open) return
    function handleKey(e) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  if (!open) return null

  const widths = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' } // xl: hộp xem tài liệu

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-0 sm:items-center sm:p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        className={`w-full ${widths[size]} bg-white shadow-xl sm:max-h-[90vh] sm:rounded-2xl ${
          fullScreenMobile ? 'flex h-full flex-col sm:h-auto' : 'max-h-[90vh] overflow-y-auto rounded-t-2xl'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="text-base font-semibold">{title}</h2>
          <button onClick={onClose} className="rounded-md p-1 hover:bg-slate-100" aria-label="Đóng">
            <X size={18} />
          </button>
        </div>
        {/* Toàn màn hình: phần nội dung tự cuộn, tiêu đề và nút ở dưới luôn hiện */}
        {/* Không có nội dung (vd hộp Xóa chỉ có tiêu đề + nút) thì bỏ khoảng trống */}
        {children && <div className={fullScreenMobile ? 'min-h-0 flex-1 overflow-y-auto px-5 py-4' : 'px-5 py-4'}>{children}</div>}
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 px-5 py-3">{footer}</div>}
      </div>
    </div>
  )
}
