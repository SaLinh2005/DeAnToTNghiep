// Khu vực hiển thị 1 link liên kết + các nút: Sao chép link, Gửi qua Zalo.
// Mỗi lớp / hồ sơ chỉ có 1 link dùng mãi (không tạo lại).
// Dùng cho cả 3 loại link:
//   type 'class'   -> cần classItem  (Link tham gia lớp – trang chi tiết lớp)
//   type 'profile' -> cần profile    (Link liên kết tài khoản của hồ sơ)
//   type 'parent'  -> cần profile    (Link cho phụ huynh – trang chi tiết hồ sơ)
// zaloSuggestions: gợi ý SĐT cho hộp thoại Gửi qua Zalo.
import { useState } from 'react'
import { Send, Link2 } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { getActiveLink, createLink, linkUrl, buildLinkMessage, LINK_ZALO_TYPE } from '../../utils/inviteLinks'
import Button from '../../components/common/Button'
import CopyButton from '../../components/common/CopyButton'
import ZaloSendModal from '../../components/common/ZaloSendModal'

export default function InviteLinkBox({ type, classItem = null, profile = null, zaloSuggestions = [] }) {
  const { db, setDb } = useData()
  const { currentUser } = useAuth()
  const { showToast } = useToast()
  const [zaloOpen, setZaloOpen] = useState(false)

  const targetId = type === 'class' ? classItem.id : profile.id
  const link = getActiveLink(db, type, targetId)
  const url = link ? linkUrl(link.code) : ''

  // Chỉ dùng khi lớp / hồ sơ chưa có link (dữ liệu cũ): tạo link 1 lần, sau đó dùng mãi
  function handleCreate() {
    setDb(
      createLink(db, {
        type,
        tutorId: currentUser.id,
        classId: type === 'class' ? classItem.id : null,
        studentId: type === 'class' ? null : profile.id,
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

  return (
    <div className="space-y-3">
      {/* Ô hiện link (chỉ đọc, bấm vào là chọn hết để tự sao chép) */}
      <input
        readOnly
        value={url}
        onFocus={(e) => e.target.select()}
        aria-label="Link liên kết"
        className="w-full truncate rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm text-slate-700"
      />
      <div className="flex flex-wrap gap-2">
        <CopyButton text={url} label="Sao chép link" successMessage="Đã sao chép link" />
        <Button variant="secondary" onClick={() => setZaloOpen(true)}>
          <Send size={16} /> Gửi qua Zalo
        </Button>
      </div>

      {zaloOpen && (
        <ZaloSendModal
          type={LINK_ZALO_TYPE[type]}
          content={buildLinkMessage({ type, tutorName: currentUser.fullName, classItem, profile, url })}
          suggestions={zaloSuggestions}
          onClose={() => setZaloOpen(false)}
        />
      )}
    </div>
  )
}

// Gợi ý SĐT gửi Zalo từ hồ sơ học sinh: SĐT học sinh và SĐT phụ huynh (nếu có)
export function suggestionsFromProfile(profile) {
  return [
    { label: 'Học sinh', name: profile.fullName, phone: profile.phone },
    { label: 'Phụ huynh', name: profile.parentName, phone: profile.parentPhone },
  ]
}
