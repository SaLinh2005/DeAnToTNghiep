// Ô nhập nhiều dòng dùng chung, cùng kiểu với TextInput
import { inputStyle, inputBorder } from './TextInput'

export default function TextArea({ error, className = '', rows = 3, ...rest }) {
  return (
    <textarea
      rows={rows}
      aria-invalid={error ? 'true' : 'false'}
      className={`${inputStyle} ${inputBorder(error)} ${className}`}
      {...rest}
    />
  )
}
