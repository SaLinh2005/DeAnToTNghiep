// Ô nhập chữ dùng chung. Truyền error={true/chuỗi lỗi} để viền đỏ.
// Các thuộc tính khác (value, onChange, placeholder...) truyền thẳng vào thẻ <input>.
export const inputStyle =
  'w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none transition-colors placeholder:text-slate-400 focus:ring-2 disabled:bg-slate-50 disabled:text-slate-500'

export function inputBorder(error) {
  return error
    ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
    : 'border-slate-300 focus:border-brand-500 focus:ring-brand-100'
}

export default function TextInput({ error, className = '', type = 'text', ...rest }) {
  return (
    <input
      type={type}
      aria-invalid={error ? 'true' : 'false'}
      className={`${inputStyle} ${inputBorder(error)} ${className}`}
      {...rest}
    />
  )
}
