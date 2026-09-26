// Nút sao chép chữ vào bộ nhớ tạm (clipboard), vd "Sao chép link".
// Cách dùng: <CopyButton text={url} label="Sao chép link" successMessage="Đã sao chép link" />
import { useState } from 'react'
import { Copy, Check } from 'lucide-react'
import { useToast } from '../../context/ToastContext'
import Button from './Button'

// navigator.clipboard chỉ chạy trên https hoặc localhost -> nếu không được thì dùng cách cũ
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch (error) {
    const box = document.createElement('textarea')
    box.value = text
    box.style.position = 'fixed'
    box.style.opacity = '0'
    document.body.appendChild(box)
    box.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(box)
    return ok
  }
}

export default function CopyButton({ text, label = 'Sao chép', successMessage = 'Đã sao chép', className = '' }) {
  const { showToast } = useToast()
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    const ok = await copyText(text)
    if (!ok) {
      showToast('Không sao chép được. Vui lòng thử lại.', 'error')
      return
    }
    setCopied(true)
    showToast(successMessage)
    setTimeout(() => setCopied(false), 2000) // sau 2 giây trả lại chữ ban đầu
  }

  return (
    <Button variant="secondary" onClick={handleCopy} className={className}>
      {copied ? <Check size={16} /> : <Copy size={16} />}
      {copied ? 'Đã sao chép' : label}
    </Button>
  )
}
