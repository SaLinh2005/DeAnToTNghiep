// Hiển thị khi đang tải dữ liệu
import { Loader2 } from 'lucide-react'

export default function Loading({ text = 'Đang tải dữ liệu...' }) {
  return (
    <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500">
      <Loader2 size={20} className="animate-spin text-brand-600" />
      {text}
    </div>
  )
}
