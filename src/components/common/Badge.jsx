// Nhãn trạng thái nhỏ
// color: 'green' | 'yellow' | 'red' | 'gray' | 'blue' | 'purple'
const colors = {
  green: 'bg-brand-50 text-brand-700 ring-brand-200',
  yellow: 'bg-chalk-100 text-amber-800 ring-amber-200',
  red: 'bg-red-50 text-red-700 ring-red-200',
  gray: 'bg-slate-100 text-slate-600 ring-slate-200',
  blue: 'bg-sky-50 text-sky-700 ring-sky-200',
  purple: 'bg-violet-50 text-violet-700 ring-violet-200',
}

export default function Badge({ color = 'gray', children }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${colors[color]}`}>
      {children}
    </span>
  )
}
