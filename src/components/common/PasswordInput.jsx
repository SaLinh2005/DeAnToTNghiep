// Ô nhập mật khẩu có nút hiện/ẩn (hình con mắt)
import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { inputStyle, inputBorder } from './TextInput'

export default function PasswordInput({ error, className = '', ...rest }) {
  const [show, setShow] = useState(false)

  return (
    <div className="relative">
      <input
        type={show ? 'text' : 'password'}
        aria-invalid={error ? 'true' : 'false'}
        className={`${inputStyle} ${inputBorder(error)} pr-10 ${className}`}
        {...rest}
      />
      <button
        type="button"
        onClick={() => setShow(!show)}
        className="absolute inset-y-0 right-0 grid w-10 place-items-center text-slate-400 hover:text-slate-600"
        aria-label={show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
      >
        {show ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  )
}
