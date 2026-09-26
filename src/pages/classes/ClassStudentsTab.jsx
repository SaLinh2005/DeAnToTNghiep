// Tab "Học sinh" trong trang chi tiết lớp (UC4 – 4.4 Gỡ, 4.5 Thêm học sinh; UC5 – 5.4 Tạo lời mời)
// Lớp đã kết thúc: chỉ xem, ẩn các nút Thêm / Gỡ / Mời / Thêm lại.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { UserPlus, Send, UserMinus, RotateCcw, Users, ChevronDown } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import {
  findPendingJoinInvitation, getMemberAccountStatus, MEMBER_STATUS_BADGE,
} from '../../utils/classes'
import { checkInvitationTarget, createInvitation } from '../../utils/invitations'
import Button from '../../components/common/Button'
import Badge from '../../components/common/Badge'
import EmptyState from '../../components/common/EmptyState'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import AddStudentsModal from './AddStudentsModal'
import InviteModal from '../students/InviteModal'

export default function ClassStudentsTab({ classItem }) {
  const { db, setDb } = useData()
  const { currentUser } = useAuth()
  const { showToast } = useToast()

  const [addOpen, setAddOpen] = useState(false)
  const [removeTarget, setRemoveTarget] = useState(null) // { member, profile }
  const [invite, setInvite] = useState(null) // { profile, sentTo }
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
      classMembers: db.classMembers.map((m) => (m.id === member.id ? { ...m, status: 'removed' } : m)),
    })
    setRemoveTarget(null)
    showToast(`Đã gỡ ${profile.fullName} khỏi lớp`)
  }

  function handleReAdd(member, profile) {
    setDb({
      ...db,
      classMembers: db.classMembers.map((m) => (m.id === member.id ? { ...m, status: 'active' } : m)),
    })
    showToast(`Đã thêm lại ${profile.fullName} vào lớp`)
  }

  // "Gửi lời mời vào lớp": gửi thẳng tới tài khoản đã liên kết với hồ sơ, không cần nhập
  function handleSendJoin(profile) {
    const target = db.users.find((u) => u.id === profile.userId)
    const result = checkInvitationTarget(db, {
      type: 'join_class',
      target,
      tutorId: currentUser.id,
      profile,
      classId: classItem.id,
    })
    if (result.error) {
      showToast(result.error, 'error')
      return
    }
    const invitation = createInvitation({
      type: 'join_class',
      tutorId: currentUser.id,
      studentId: profile.id,
      classId: classItem.id,
      toUserId: target.id,
    })
    setDb({ ...db, invitations: [...db.invitations, invitation] })
    setInvite({ profile, sentTo: target }) // mở hộp thoại báo đã gửi + nút Gửi qua Zalo
  }

  // Các nút thao tác của 1 học sinh
  function MemberActions({ member, profile }) {
    if (!isActive) return null
    const pendingAny = findPendingJoinInvitation(db, profile.id)
    const pendingThisClass = findPendingJoinInvitation(db, profile.id, classItem.id)
    return (
      <div className="flex flex-wrap justify-end gap-1">
        {!profile.userId && !pendingAny && (
          <Button variant="ghost" className="px-2.5 py-1.5" onClick={() => setInvite({ profile, sentTo: null })}>
            <UserPlus size={16} /> Mời liên kết tài khoản
          </Button>
        )}
        {profile.userId && !member.confirmed && !pendingThisClass && (
          <Button variant="ghost" className="px-2.5 py-1.5" onClick={() => handleSendJoin(profile)}>
            <Send size={16} /> Gửi lời mời vào lớp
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
    )
  }

  // Dòng ghi chú lời mời đang chờ
  function PendingNote({ profile }) {
    const pending = findPendingJoinInvitation(db, profile.id, classItem.id) || (!profile.userId && findPendingJoinInvitation(db, profile.id))
    if (!pending) return null
    const toUser = db.users.find((u) => u.id === pending.toUserId)
    return <p className="mt-0.5 text-xs text-amber-700">Đã gửi lời mời tới @{toUser?.username}, đang chờ xác nhận</p>
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-slate-500">{activeMembers.length} học sinh trong lớp</p>
        {isActive && (
          <Button onClick={() => setAddOpen(true)}>
            <UserPlus size={16} /> Thêm học sinh
          </Button>
        )}
      </div>

      {activeMembers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Lớp chưa có học sinh"
          description={isActive ? 'Thêm học sinh từ hồ sơ có sẵn hoặc tạo hồ sơ mới.' : undefined}
        />
      ) : (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
          {activeMembers.map(({ member, profile }) => {
            const badge = MEMBER_STATUS_BADGE[getMemberAccountStatus(member, profile)]
            return (
              <li key={member.id} className="flex flex-col gap-2 px-4 py-3 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link to={`/day-hoc/hoc-sinh/${profile.id}`} className="font-medium text-brand-700 hover:underline">
                      {profile.fullName}
                    </Link>
                    <Badge color={badge.color}>{badge.label}</Badge>
                  </div>
                  <p className="text-xs text-slate-500">{profile.grade || 'Chưa cập nhật lớp/khối'}</p>
                  <PendingNote profile={profile} />
                </div>
                <MemberActions member={member} profile={profile} />
              </li>
            )
          })}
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

      {invite && (
        <InviteModal
          type="join_class"
          profile={invite.profile}
          classItem={classItem}
          sentTo={invite.sentTo}
          onClose={() => setInvite(null)}
        />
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
