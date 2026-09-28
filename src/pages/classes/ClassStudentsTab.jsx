// Tab "Học sinh" trong trang chi tiết lớp (UC4 – 4.4 Gỡ, 4.5 Thêm học sinh; UC5 – 5.4 Link liên kết)
// - Học sinh CÓ tài khoản tự vào lớp bằng "Link tham gia lớp".
// - "Thêm học sinh" dùng cho học sinh chưa có tài khoản (chọn hồ sơ có sẵn hoặc tạo hồ sơ mới).
// - Hồ sơ chưa liên kết tài khoản có nút "Link liên kết tài khoản".
// Lớp đã kết thúc: chỉ xem, ẩn Thêm / Gỡ / Link / Thêm lại.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { UserPlus, UserMinus, RotateCcw, Users, ChevronDown, Link2, MessageSquarePlus } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { todayISO } from '../../utils/format'
import Button, { LinkButton } from '../../components/common/Button'
import EmptyState from '../../components/common/EmptyState'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import Modal from '../../components/common/Modal'
import AddStudentsModal from './AddStudentsModal'
import { ProfileAccountBadge } from '../students/StudentListPage'
import InviteLinkBox from '../links/InviteLinkBox'

export default function ClassStudentsTab({ classItem }) {
  const { db, setDb } = useData()
  const { showToast } = useToast()

  const [addOpen, setAddOpen] = useState(false)
  const [removeTarget, setRemoveTarget] = useState(null) // { member, profile }
  const [linkProfile, setLinkProfile] = useState(null) // hồ sơ đang xem link liên kết tài khoản
  const [showRemoved, setShowRemoved] = useState(false)

  const isActive = classItem.status === 'active'

  // Ghép thông tin thành viên lớp với hồ sơ học sinh
  const members = db.classMembers
    .filter((m) => m.classId === classItem.id)
    .map((m) => ({ member: m, profile: db.studentProfiles.find((p) => p.id === m.studentId) }))
    .filter((x) => x.profile)
  const activeMembers = members.filter((x) => x.member.status === 'active')
  const removedMembers = members.filter((x) => x.member.status === 'removed')

  // Gỡ khỏi lớp: chỉ đổi status, không xóa dữ liệu
  function handleRemove() {
    const { member, profile } = removeTarget
    setDb({
      ...db,
      classMembers: db.classMembers.map((m) => (m.id === member.id ? { ...m, status: 'removed', removedAt: todayISO() } : m)),
    })
    setRemoveTarget(null)
    showToast(`Đã gỡ ${profile.fullName} khỏi lớp`)
  }

  function handleReAdd(member, profile) {
    setDb({
      ...db,
      classMembers: db.classMembers.map((m) => (m.id === member.id ? { ...m, status: 'active', removedAt: null } : m)),
    })
    showToast(`Đã thêm lại ${profile.fullName} vào lớp`)
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-slate-500">{activeMembers.length} học sinh trong lớp</p>
        {isActive && (
          <div className="flex flex-wrap gap-2">
            {/* Nhận xét giai đoạn (GĐ5g) – lớp được chọn sẵn */}
            {activeMembers.length > 0 && (
              <LinkButton to={`/day-hoc/nhan-xet/moi?lop=${classItem.id}`} variant="secondary">
                <MessageSquarePlus size={16} /> Thêm nhận xét giai đoạn
              </LinkButton>
            )}
            <Button onClick={() => setAddOpen(true)}>
              <UserPlus size={16} /> Thêm học sinh
            </Button>
          </div>
        )}
      </div>
      {isActive && (
        <p className="mb-4 text-xs text-slate-500">
          Học sinh đã có tài khoản: gửi "Link tham gia lớp" ở phía trên để các em tự vào lớp. "Thêm học sinh" dùng cho học sinh chưa có tài khoản.
        </p>
      )}

      {activeMembers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Lớp chưa có học sinh"
          description={isActive ? 'Gửi link tham gia lớp, hoặc thêm học sinh từ hồ sơ có sẵn / tạo hồ sơ mới.' : undefined}
        />
      ) : (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
          {activeMembers.map(({ member, profile }) => (
            <li key={member.id} className="flex flex-col gap-2 px-4 py-3 md:flex-row md:items-center md:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Link to={`/day-hoc/hoc-sinh/${profile.id}`} className="font-medium text-brand-700 hover:underline">
                    {profile.fullName}
                  </Link>
                  <ProfileAccountBadge profile={profile} />
                </div>
                <p className="text-xs text-slate-500">{profile.grade || 'Chưa cập nhật lớp/khối'}</p>
              </div>
              {isActive && (
                <div className="flex flex-wrap justify-end gap-1">
                  {!profile.userId && (
                    <Button variant="ghost" className="px-2.5 py-1.5" onClick={() => setLinkProfile(profile)}>
                      <Link2 size={16} /> Link liên kết tài khoản
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    className="px-2.5 py-1.5 text-red-600 hover:bg-red-50"
                    onClick={() => setRemoveTarget({ member, profile })}
                  >
                    <UserMinus size={16} /> Gỡ khỏi lớp
                  </Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {/* ----- Đã gỡ khỏi lớp (thu gọn được) ----- */}
      {removedMembers.length > 0 && (
        <div className="mt-6">
          <button
            onClick={() => setShowRemoved(!showRemoved)}
            className="flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-ink"
            aria-expanded={showRemoved}
          >
            <ChevronDown size={16} className={`transition-transform ${showRemoved ? 'rotate-180' : ''}`} />
            Đã gỡ khỏi lớp ({removedMembers.length})
          </button>
          {showRemoved && (
            <ul className="mt-2 divide-y divide-slate-100 rounded-xl border border-dashed border-slate-300 bg-white">
              {removedMembers.map(({ member, profile }) => (
                <li key={member.id} className="flex items-center justify-between gap-2 px-4 py-3">
                  <Link to={`/day-hoc/hoc-sinh/${profile.id}`} className="text-sm text-slate-500 hover:underline">
                    {profile.fullName}
                  </Link>
                  {isActive && (
                    <Button variant="ghost" className="px-2.5 py-1.5" onClick={() => handleReAdd(member, profile)}>
                      <RotateCcw size={16} /> Thêm lại
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {addOpen && <AddStudentsModal classItem={classItem} onClose={() => setAddOpen(false)} />}

      {/* ----- Link liên kết tài khoản của 1 hồ sơ ----- */}
      {linkProfile && (
        <Modal open title={`Link liên kết tài khoản – ${linkProfile.fullName}`} onClose={() => setLinkProfile(null)} size="lg">
          <p className="mb-3 text-sm text-slate-600">
            Gửi link này cho học sinh. Học sinh đăng nhập (hoặc đăng ký) rồi bấm Xác nhận để gắn tài khoản vào đúng hồ sơ
            này và xem được các lớp đang học.
          </p>
          <InviteLinkBox type="profile" profile={linkProfile} />
        </Modal>
      )}

      <ConfirmDialog
        open={!!removeTarget}
        title="Gỡ học sinh khỏi lớp"
        message={
          removeTarget
            ? `Gỡ ${removeTarget.profile.fullName} khỏi lớp ${classItem.name}? Dữ liệu của học sinh vẫn được giữ lại, bạn có thể thêm lại sau.`
            : ''
        }
        confirmText="Gỡ khỏi lớp"
        danger
        onConfirm={handleRemove}
        onCancel={() => setRemoveTarget(null)}
      />
    </>
  )
}
