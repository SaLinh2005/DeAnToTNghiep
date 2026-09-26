// Nút bấm dùng chung
// variant: 'primary' | 'secondary' | 'danger' | 'ghost'
// - Button: nút thực hiện thao tác
// - LinkButton: trông giống nút nhưng dùng để chuyển trang
import { Link } from 'react-router-dom'
import { Loader2 } from 'lucide-react'

const variantStyles = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700',
  secondary: 'border border-slate-300 bg-white text-ink hover:bg-slate-50',
  danger: 'bg-red-600 text-white hover:bg-red-700',
  ghost: 'text-ink hover:bg-slate-100',
}

const baseStyle =
  'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 disabled:cursor-not-allowed disabled:opacity-60'

export default function Button({
  variant = 'primary',
  type = 'button',
  loading = false,
  disabled = false,
  className = '',
  children,
  ...rest
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`${baseStyle} ${variantStyles[variant]} ${className}`}
      {...rest}
    >
      {loading && <Loader2 size={16} className="animate-spin" />}
      {children}
    </button>
  )
}

export function LinkButton({ to, variant = 'primary', className = '', children }) {
  return (
    <Link to={to} className={`${baseStyle} ${variantStyles[variant]} ${className}`}>
      {children}
    </Link>
  )
}
