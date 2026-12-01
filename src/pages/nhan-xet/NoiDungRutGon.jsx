// Nội dung đã dạy trong ô "Nội dung" của bảng Nhận xét (14/11/2026).
// Nội dung dài thì chỉ hiện 3 dòng đầu + nút "Xem thêm" (bấm để hiện hết, "Thu gọn" để thu lại) -> dòng của bảng không bị phình to.
// Dùng ở bảng của gia sư (NhatKyHocTap.jsx) và bảng chỉ xem của HS / PH (hoc-tap/NhatKyXem.jsx).
import { useState } from 'react'

const LONG_TEXT = 120 // dài hơn số ký tự này (hoặc nhiều hơn 3 dòng) thì mới rút gọn

export default function ShortContent({ text }) {
  const [open, setOpen] = useState(false)
  const isLong = text.length > LONG_TEXT || text.split('\n').length > 3

  return (
    <div>
      <p className={`font-medium whitespace-pre-line ${isLong && !open ? 'line-clamp-3' : ''}`}>{text}</p>
      {isLong && (
        // data-noexport: không chụp nút này khi "Tải nhận xét"
        <button type="button" data-noexport="1" onClick={() => setOpen(!open)} className="mt-0.5 text-brand-700 hover:underline">
          {open ? 'Thu gọn' : 'Xem thêm'}
        </button>
      )}
    </div>
  )
}
