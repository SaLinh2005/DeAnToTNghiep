// Link học online của lớp: chỉ HIỆN đường link dạng chữ + nút "Sao chép link"
// (người dùng tự dán vào trình duyệt / Google Meet / Zoom). KHÔNG phải link bấm mở trang.
// Đặt trong thẻ bấm được (vd thẻ lớp có Link) thì bấm vào khung này không chuyển trang.
import { Video } from 'lucide-react'
import CopyButton from './CopyButton'

export default function OnlineLinkText({ link, showLabel = false, className = '' }) {
  if (!link) return null

  // Chặn sự kiện để không kích hoạt thẻ Link bọc bên ngoài
  function stop(e) {
    e.preventDefault()
    e.stopPropagation()
  }

  return (
    <span onClick={stop} className={`flex flex-wrap items-center gap-2 ${className}`}>
      {showLabel && (
        <span className="inline-flex items-center gap-1 text-sm text-slate-500">
          <Video size={16} /> Link học online:
        </span>
      )}
      <span className="break-all rounded-md bg-slate-100 px-2 py-1 font-mono text-xs text-slate-700 select-all">{link}</span>
      <CopyButton text={link} label="Sao chép link" successMessage="Đã sao chép link" className="px-2 py-1 text-xs" />
    </span>
  )
}
