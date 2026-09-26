// UC2 – Xác nhận liên kết (/loi-moi) – mọi người dùng thường
// 2 tab: Đang chờ / Đã xử lý. Xác nhận hoặc Từ chối từng lời mời.
//   - Xác nhận "Mời vào lớp": tài khoản được xem dữ liệu lớp đó -> menu "Học tập" tự hiện
//   - Xác nhận "Mời liên kết phụ huynh": được xem dữ liệu của con -> menu "Con của tôi" tự hiện
import { useState } from 'react'
import { Mail, Check, X } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { formatDate } from '../../utils/format'
import { wait } from '../../utils/auth'
import {
  INVITATION_TYPE_LABEL, INVITATION_STATUS_BADGE, checkInvitationStillValid, acceptInvitation,
} from '../../utils/invitations'
import PageHeader from '../../components/common/PageHeader'
import Button from '../../components/common/Button'
import Badge from '../../components/common/Badge'
import EmptyState from '../../components/common/EmptyState'
import Tabs from '../../components/common/Tabs'
import ConfirmDialog from '../../components/common/ConfirmDialog'

export default function InvitationsPage() {
  const { db, setDb } = useData()
  const { currentUser } = useAuth()
  const { showToast } = useToast()

  const [tab, setTab] = useState('pending')
  const [acceptingId, setAcceptingId] = useState(null)
  const [rejectTarget, setRejectTarget] = useState(null)

  // Lời mời gửi tới tài khoản đang đăng nhập, mới nhất lên trước
  const myInvitations = db.invitations
    .filter((i) => i.toUserId === currentUser.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const pending = myInvitations.filter((i) => i.status === 'pending')
  const handled = myInvitations.filter((i) => i.status !== 'pending')
  const shown = tab === 'pending' ? pending : handled

  // Lấy thông tin hiển thị của 1 lời mời
  function describe(invitation) {
    const tutor = db.users.find((u) => u.id === invitation.tutorId)
    const profile = db.studentProfiles.find((p) => p.id === invitation.studentId)
    const classItem = db.classes.find((c) => c.id === invitation.classId)
    return { tutor, profile, classItem }
  }

  async function handleAccept(invitation) {
    const error = checkInvitationStillValid(db, invitation)
    if (error) {
      showToast(error, 'error')
      return
    }
    setAcceptingId(invitation.id)
    await wait(400)
    setDb(acceptInvitation(db, invitation))
    setAcceptingId(null)
    const { profile, classItem } = describe(invitation)
    showToast(
      invitation.type === 'join_class'
        ? `Đã tham gia lớp ${classItem?.name}`
        : `Đã liên kết với học sinh ${profile?.fullName}`
    )
  }

  function handleReject() {
    setDb({
      ...db,
      invitations: db.invitations.map((i) => (i.id === rejectTarget.id ? { ...i, status: 'rejected' } : i)),
    })
    setRejectTarget(null)
    showToast('Đã từ chối lời mời', 'info')
  }

  return (
    <>
      <PageHeader
        title="Lời mời liên kết"
        description="Lời mời vào lớp và lời mời liên kết phụ huynh từ gia sư."
      />

      <Tabs
        className="mb-4"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: 'pending', label: 'Đang chờ', count: pending.length },
          { value: 'handled', label: 'Đã xử lý', count: handled.length },
        ]}
      />

      {shown.length === 0 ? (
        <EmptyState
          icon={Mail}
          title={tab === 'pending' ? 'Không có lời mời đang chờ' : 'Chưa có lời mời đã xử lý'}
          description={tab === 'pending' ? 'Khi gia sư mời bạn vào lớp hoặc liên kết phụ huynh, lời mời sẽ hiện ở đây.' : undefined}
        />
      ) : (
        <ul className="space-y-3">
          {shown.map((invitation) => {
            const { tutor, profile, classItem } = describe(invitation)
            const status = INVITATION_STATUS_BADGE[invitation.status]
            const isJoin = invitation.type === 'join_class'
            return (
              <li
                key={invitation.id}
                className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 md:flex-row md:items-center md:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge color={isJoin ? 'blue' : 'yellow'}>{INVITATION_TYPE_LABEL[invitation.type]}</Badge>
                    <Badge color={status.color}>{status.label}</Badge>
                  </div>
                  <p className="text-sm">
                    <span className="text-slate-500">Gia sư: </span>
                    <span className="font-medium">{tutor?.fullName}</span>
                  </p>
                  {isJoin ? (
                    <p className="text-sm">
                      <span className="text-slate-500">Lớp: </span>
                      <span className="font-medium">{classItem?.name}</span>
                      <span className="text-slate-500"> · Hồ sơ học sinh: {profile?.fullName}</span>
                    </p>
                  ) : (
                    <p className="text-sm">
                      <span className="text-slate-500">Học sinh: </span>
                      <span className="font-medium">{profile?.fullName}</span>
                    </p>
                  )}
                  <p className="text-xs text-slate-500">Ngày gửi: {formatDate(invitation.createdAt)}</p>
                </div>

                {invitation.status === 'pending' && (
                  <div className="flex gap-2">
                    <Button
                      variant="secondary"
                      className="flex-1 md:flex-none"
                      onClick={() => setRejectTarget(invitation)}
                      disabled={acceptingId === invitation.id}
                    >
                      <X size={16} /> Từ chối
                    </Button>
                    <Button
                      className="flex-1 md:flex-none"
                      onClick={() => handleAccept(invitation)}
                      loading={acceptingId === invitation.id}
                    >
                      <Check size={16} /> Xác nhận
                    </Button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}

      <ConfirmDialog
        open={!!rejectTarget}
        title="Từ chối lời mời"
        message="Từ chối lời mời này? Gia sư có thể gửi lời mời mới cho bạn sau."
        confirmText="Từ chối"
        danger
        onConfirm={handleReject}
        onCancel={() => setRejectTarget(null)}
      />
    </>
  )
}
