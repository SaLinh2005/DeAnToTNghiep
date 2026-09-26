// Trang 403: không có quyền truy cập
import { Link } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'

export default function ForbiddenPage({ standalone = false }) {
  const content = (
    <div className="flex flex-col items-center py-16 text-center">
      <ShieldAlert size={44} className="text-red-500" />
      <h1 className="mt-4 text-xl font-semibold">Bạn không có quyền truy cập trang này</h1>
      <p className="mt-2 max-w-md text-sm text-slate-500">
        Trang này chỉ dành cho tài khoản có quyền tương ứng. Hãy quay về trang chủ để tiếp tục.
      </p>
      <Link to="/" className="mt-6 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700">
        Về trang chủ
      </Link>
    </div>
  )
  // standalone = hiển thị riêng, không nằm trong layout
  if (standalone) return <div className="min-h-screen px-4">{content}</div>
  return content
}
