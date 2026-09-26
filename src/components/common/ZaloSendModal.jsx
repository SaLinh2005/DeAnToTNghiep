// Hộp thoại "Gửi qua Zalo" (mô phỏng, một chiều – UC16)
// - Nhập SĐT người nhận (bắt buộc, đúng định dạng). Có gợi ý sẵn SĐT (vd SĐT học sinh / phụ huynh trong hồ sơ).
// - Xem trước nội dung tin nhắn.
// - Bấm Gửi -> lưu vào bảng zaloMessages + toast "Đã gửi qua Zalo tới 0935***333".
// intro: lời dẫn phía trên (vd "Đã dời buổi học. Gửi thông báo cho học sinh / phụ huynh?")
// Cách dùng:
//   <ZaloSendModal
//     type="class_link" content="..." onClose={...}
//     suggestions={[{ label: 'Phụ huynh', name: 'Nguyễn Văn Tâm', phone: '0905999000' }]}
//   />
import { useState } from 'react'
import { Send } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { PHONE_REGEX } from '../../utils/validation'
import { maskPhone, wait } from '../../utils/auth'
import { createZaloMessage } from '../../utils/zalo'
import Modal from './Modal'
import Button from './Button'
import FormField from './FormField'
import TextInput from './TextInput'
import Alert from './Alert'

export default function ZaloSendModal({ type, content, suggestions = [], intro, onClose }) {
  const { setDb } = useData()
  const { currentUser } = useAuth()
  const { showToast } = useToast()

  // Chỉ giữ gợi ý có SĐT
  const phoneSuggestions = suggestions.filter((s) => s.phone)
  const [phone, setPhone] = useState(phoneSuggestions[0]?.phone || '')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  async function handleSend(e) {
    e.preventDefault()
    const value = phone.trim()
    if (!value) {
      setError('Vui lòng nhập số điện thoại người nhận.')
      return
    }
    if (!PHONE_REGEX.test(value)) {
      setError('Số điện thoại phải gồm 10 chữ số và bắt đầu bằng số 0.')
      return
    }

    setSending(true)
    await wait(400)
    // Tên người nhận: lấy theo gợi ý nếu SĐT trùng với gợi ý, không thì để trống
    const matched = phoneSuggestions.find((s) => s.phone === value)
    const message = createZaloMessage({
      tutorId: currentUser.id,
      toPhone: value,
      toName: matched?.name || null,
      type,
      content,
    })
    // Dùng hàm cập nhật để không ghi đè thay đổi khác vừa xảy ra
    setDb((old) => ({ ...old, zaloMessages: [...(old.zaloMessages || []), message] }))
    setSending(false)
    showToast(`Đã gửi qua Zalo tới ${maskPhone(value)}`)
    onClose()
  }

  return (
    <Modal
      open
      title="Gửi qua Zalo"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={sending}>{intro ? 'Không gửi' : 'Hủy'}</Button>
          <Button type="submit" form="zalo-form" loading={sending}>
            <Send size={16} /> Gửi
          </Button>
        </>
      }
    >
      <form id="zalo-form" onSubmit={handleSend} noValidate className="space-y-4">
        {intro && <Alert type="success">{intro}</Alert>}
        <FormField label="SĐT người nhận" htmlFor="zalo-phone" required error={error}>
          <TextInput
            id="zalo-phone"
            type="tel"
            inputMode="numeric"
            maxLength={10}
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value.replace(/\D/g, ''))
              setError('')
            }}
            error={error}
            placeholder="vd: 0935222333"
            autoFocus
          />
        </FormField>

        {phoneSuggestions.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {phoneSuggestions.map((s) => (
              <button
                key={`${s.label}-${s.phone}`}
                type="button"
                onClick={() => {
                  setPhone(s.phone)
                  setError('')
                }}
                className={`rounded-full border px-3 py-1 text-xs ${
                  phone === s.phone
                    ? 'border-brand-500 bg-brand-50 text-brand-700'
                    : 'border-slate-300 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {s.label}{s.name ? ` (${s.name})` : ''}: {s.phone}
              </button>
            ))}
          </div>
        )}

        <div>
          <p className="mb-1.5 text-sm font-medium">Xem trước nội dung</p>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm break-words whitespace-pre-line text-slate-700">
            {content}
          </div>
        </div>
      </form>
    </Modal>
  )
}
