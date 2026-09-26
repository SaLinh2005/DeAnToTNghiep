// Ô chọn (dropdown) dùng chung, cùng kiểu với TextInput
// Cách dùng: <Select value={x} onChange={...}><option value="a">A</option></Select>
import { inputStyle, inputBorder } from './TextInput'

export default function Select({ error, className = '', children, ...rest }) {
  return (
    <select
      aria-invalid={error ? 'true' : 'false'}
      className={`${inputStyle} ${inputBorder(error)} ${className}`}
      {...rest}
    >
      {children}
    </select>
  )
}
