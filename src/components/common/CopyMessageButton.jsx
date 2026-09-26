// Nút "Sao chép lời nhắn": chép sẵn 1 đoạn chữ để gia sư dán vào Messenger, SMS...
// Dùng khi người nhận không có Zalo (luôn hiện, không cần SĐT).
// Cách dùng: <CopyMessageButton text="..." />
import { useState } from 'react'
import { Copy, Check } from 'lucide-react'
import { useToast } from '../../context/ToastContext'
import Button from './Button'

// Chép chữ vào bộ nhớ tạm (clipboard).
// navigator.clipboard chỉ chạy trên https hoặc localhost -> nếu không được thì dùng cách cũ.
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

export default function CopyMessageButton({ text, className = '' }) {
  const { showToast } = useToast()
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    const ok = await copyText(text)
    if (!ok) {
      showToast('Không sao chép được. Vui lòng thử lại.', 'error')
      return
    }
    setCopied(true)
    showToast('Đã sao chép lời nhắn. Bạn có thể dán vào Messenger, SMS...')
    setTimeout(() => setCopied(false), 2000) // sau 2 giây trả lại chữ ban đầu
  }

  return (
    <Button variant="secondary" onClick={handleCopy} className={className}>
      {copied ? <Check size={16} /> : <Copy size={16} />}
      {copied ? 'Đã sao chép' : 'Sao chép lời nhắn'}
    </Button>
  )
}
