// Khu vực hiển thị 1 link liên kết + các nút: Sao chép link, Gửi qua Zalo.
// Mỗi hồ sơ chỉ có 1 link mỗi loại, dùng mãi (không tạo lại). 2 loại link:
//   type 'profile' -> Link liên kết tài khoản của hồ sơ
//   type 'parent'  -> Link cho phụ huynh – trang chi tiết hồ sơ
// Gửi qua Zalo (GĐ5g): hộp thoại dùng chung, mẫu "Link liên kết"; chọn học sinh / phụ huynh của hồ sơ hoặc nhập SĐT khác.
import { useState } from 'react'
import { Send, Link2 } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { getActiveLink, createLink, linkUrl } from '../../utils/inviteLinks'
import Button from '../../components/common/Button'
import CopyButton from '../../components/common/CopyButton'
import ZaloSendModal from '../../components/common/ZaloSendModal'

export default function InviteLinkBox({ type, profile }) {
  const { db, setDb } = useData()
  const { currentUser } = useAuth()
  const { showToast } = useToast()
  const [zaloOpen, setZaloOpen] = useState(false)

  const link = getActiveLink(db, type, profile.id)
  const url = link ? linkUrl(link.code) : ''
  // Lớp của hồ sơ (để ghi vào lịch sử gửi): lớp đang học đầu tiên với gia sư này
  const profileClass =
    profile &&
    db.classes.find(
      (c) => c.tutorId === currentUser.id && db.classMembers.some((m) => m.classId === c.id && m.studentId === profile.id && m.status === 'active')
    )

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
          template="link"
          classItem={profileClass || null}
          target={{ linkType: type }}
          profileIds={[profile.id]}
          allowManual
          manualProfile={profile}
          onClose={() => setZaloOpen(false)}
        />
      )}
    </div>
  )
}
