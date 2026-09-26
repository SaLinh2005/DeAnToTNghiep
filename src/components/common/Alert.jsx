// Khung thông báo nằm trong trang (khác Toast là nó đứng yên, không tự tắt)
// type: 'error' | 'warning' | 'info' | 'success'
import { XCircle, AlertTriangle, Info, CheckCircle2 } from 'lucide-react'

const styles = {
  error: { box: 'border-red-200 bg-red-50 text-red-700', icon: XCircle },
  warning: { box: 'border-amber-200 bg-chalk-100 text-amber-900', icon: AlertTriangle },
  info: { box: 'border-sky-200 bg-sky-50 text-sky-800', icon: Info },
  success: { box: 'border-brand-200 bg-brand-50 text-brand-700', icon: CheckCircle2 },
}

export default function Alert({ type = 'info', title, children, className = '' }) {
  const style = styles[type] || styles.info
  const Icon = style.icon

  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-sm ${style.box} ${className}`}
    >
      <Icon size={18} className="mt-0.5 shrink-0" />
      <div className="flex-1">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div>{children}</div>}
      </div>
    </div>
  )
}
