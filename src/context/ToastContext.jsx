// Thông báo nhỏ góc trên màn hình (thành công / lỗi / thông tin)
// Cách dùng:  const { showToast } = useToast();  showToast('Đã lưu lớp học')
import { createContext, useContext, useEffect, useState } from 'react'
import { CheckCircle2, XCircle, Info, X } from 'lucide-react'
import { SAVE_ERROR_EVENT } from '../utils/storage'

const ToastContext = createContext(null)

const toastStyles = {
  success: { box: 'border-brand-200 bg-brand-50 text-brand-700', icon: CheckCircle2 },
  error: { box: 'border-red-200 bg-red-50 text-red-700', icon: XCircle },
  info: { box: 'border-slate-200 bg-white text-ink', icon: Info },
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  function removeToast(id) {
    setToasts((list) => list.filter((t) => t.id !== id))
  }

  function showToast(message, type = 'success') {
    const id = Date.now() + Math.random()
    setToasts((list) => [...list, { id, message, type }])
    setTimeout(() => removeToast(id), 3000)
  }

  // Không lưu được dữ liệu vào trình duyệt (bộ nhớ đầy) -> báo lỗi (GĐ6)
  useEffect(() => {
    function handleSaveError() {
      showToast('Không lưu được dữ liệu: bộ nhớ trình duyệt đã đầy. Hãy xóa bớt tệp đính kèm lớn rồi thử lại.', 'error')
    }
    window.addEventListener(SAVE_ERROR_EVENT, handleSaveError)
    return () => window.removeEventListener(SAVE_ERROR_EVENT, handleSaveError)
  }, [])

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="print-hide fixed top-4 right-4 z-[60] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2">
        {toasts.map((t) => {
          const style = toastStyles[t.type] || toastStyles.info
          const Icon = style.icon
          return (
            <div
              key={t.id}
              role="status"
              className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-sm shadow-sm ${style.box}`}
            >
              <Icon size={18} className="mt-0.5 shrink-0" />
              <p className="flex-1">{t.message}</p>
              <button onClick={() => removeToast(t.id)} aria-label="Đóng thông báo">
                <X size={16} />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  return useContext(ToastContext)
}
