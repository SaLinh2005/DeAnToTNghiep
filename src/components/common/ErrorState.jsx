// Hiển thị khi có lỗi, kèm nút thử lại
import { AlertTriangle } from 'lucide-react'
import Button from './Button'

export default function ErrorState({ title = 'Không tải được dữ liệu', message, onRetry }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-red-200 bg-red-50 px-6 py-10 text-center">
      <AlertTriangle size={32} className="text-red-500" />
      <h3 className="mt-3 font-semibold text-red-700">{title}</h3>
      {message && <p className="mt-1 text-sm text-red-600">{message}</p>}
      {onRetry && (
        <Button variant="secondary" className="mt-4" onClick={onRetry}>
          Thử lại
        </Button>
      )}
    </div>
  )
}
