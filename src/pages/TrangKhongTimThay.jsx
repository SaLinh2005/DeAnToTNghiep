// Trang 404: không tìm thấy đường dẫn
import { Link } from 'react-router-dom'
import { SearchX } from 'lucide-react'

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <SearchX size={44} className="text-slate-400" />
      <h1 className="mt-4 text-xl font-semibold">Không tìm thấy trang</h1>
      <p className="mt-2 text-sm text-slate-500">Đường dẫn không tồn tại hoặc đã bị thay đổi.</p>
      <Link to="/" className="mt-6 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700">
        Về trang chủ
      </Link>
    </div>
  )
}
