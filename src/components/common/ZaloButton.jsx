// Nút "Gửi qua Zalo" (mô phỏng, một chiều).
// - Tự tìm SĐT nhận: SĐT người nhận, hoặc SĐT phụ huynh đã liên kết nếu người nhận không có SĐT.
// - Không có SĐT nào -> KHÔNG hiện nút.
// - Bấm -> lưu vào bảng zaloMessages + toast "Đã gửi thông báo qua Zalo tới 0935***333".
// Cách dùng: <ZaloButton toUser={user} type="invitation" content="..." />
import { useState } from 'react'
import { Send, Check } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { getZaloPhone, createZaloMessage } from '../../utils/zalo'
import { maskPhone, wait } from '../../utils/auth'
import Button from './Button'

export default function ZaloButton({ toUser, type, content, className = '' }) {
  const { db, setDb } = useData()
  const { currentUser } = useAuth()
  const { showToast } = useToast()
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  const phoneInfo = getZaloPhone(db, toUser)
  if (!phoneInfo) return null

  async function handleSend() {
    setSending(true)
    await wait(400)
    const message = createZaloMessage({
      tutorId: currentUser.id,
      toUserId: toUser.id,
      toPhone: phoneInfo.phone,
      type,
      content,
    })
    // Dùng hàm cập nhật để không ghi đè thay đổi khác vừa xảy ra
    setDb((old) => ({ ...old, zaloMessages: [...(old.zaloMessages || []), message] }))
    setSending(false)
    setSent(true)
    showToast(`Đã gửi thông báo qua Zalo tới ${maskPhone(phoneInfo.phone)}`)
  }

  return (
    <Button variant="secondary" onClick={handleSend} loading={sending} disabled={sent} className={className}>
      {sent ? <Check size={16} /> : <Send size={16} />}
      {sent ? 'Đã gửi qua Zalo' : 'Gửi qua Zalo'}
    </Button>
  )
}
