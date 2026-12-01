// Khu vực hiển thị 1 link liên kết + nút Sao chép link (gia sư tự gửi qua Zalo, Messenger, SMS...).
// Mỗi hồ sơ chỉ có 1 link mỗi loại, dùng mãi (không tạo lại). 2 loại link:
//   type 'profile' -> Link liên kết tài khoản của hồ sơ
//   type 'parent'  -> Link cho phụ huynh – trang chi tiết hồ sơ
// 21/10/2026: bỏ nút "Gửi qua Zalo" (ngoài phạm vi đề tài).
import { Link2 } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { getActiveLink, createLink, linkUrl } from '../../utils/inviteLinks'
import Button from '../../components/common/Button'
import CopyButton from '../../components/common/CopyButton'

export default function InviteLinkBox({ type, profile }) {
  const { db, setDb } = useData()
  const { currentUser } = useAuth()
  const { showToast } = useToast()

  const link = getActiveLink(db, type, profile.id)
  const url = link ? linkUrl(link.code) : ''
  // Chỉ dùng khi hồ sơ chưa có link (dữ liệu cũ): tạo link 1 lần, sau đó dùng mãi
  function handleCreate() {
    setDb(
      createLink(db, {
        type,
        tutorId: currentUser.id,
        studentId: profile.id,
      })
    )
    showToast('Đã tạo link')
  }

  if (!link) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-sm text-slate-500">Chưa có link.</p>
        <Button variant="secondary" onClick={handleCreate}>
          <Link2 size={16} /> Tạo link
        </Button>
      </div>
    )
  }

  // 31/10/2026: link hiện ngay + nút "Sao chép link" cùng 1 hàng (bấm là chép vào bộ nhớ tạm)
  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <input
        readOnly
        value={url}
        onFocus={(e) => e.target.select()}
        aria-label="Link liên kết"
        className="min-w-0 flex-1 truncate rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm text-slate-700"
      />
      <CopyButton text={url} label="Sao chép link" successMessage="Đã sao chép link" className="shrink-0" />
    </div>
  )
}
