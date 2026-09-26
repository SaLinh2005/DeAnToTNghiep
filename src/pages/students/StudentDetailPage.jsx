// UC5 – Chi tiết hồ sơ học sinh (/day-hoc/hoc-sinh/:id)
// Gồm: thông tin hồ sơ, các lớp (đang học / đã gỡ), tài khoản học sinh, phụ huynh đã liên kết.
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil, UserPlus, SearchX } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { formatDate } from '../../utils/format'
import { findPendingJoinInvitation } from '../../utils/classes'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import Button, { LinkButton } from '../../components/common/Button'
import EmptyState from '../../components/common/EmptyState'
import Badge from '../../components/common/Badge'
import InfoRow from '../../components/common/InfoRow'
import InviteModal from './InviteModal'

export default function StudentDetailPage() {
  const { id } = useParams()
  const { db } = useData()
  const { currentUser } = useAuth()
  const [inviteOpen, setInviteOpen] = useState(false)

  // Gia sư chỉ xem được hồ sơ của mình
  const profile = db.studentProfiles.find((p) => p.id === id && p.tutorId === currentUser.id)

  if (!profile) {
    return (
      <EmptyState
        icon={SearchX}
        title="Không tìm thấy hồ sơ học sinh"
        description="Hồ sơ không tồn tại hoặc không thuộc về bạn."
        action={<LinkButton to="/day-hoc/hoc-sinh" variant="secondary">Về danh sách học sinh</LinkButton>}
      />
    )
  }

  const findUser = (userId) => db.users.find((u) => u.id === userId)

  // Các lớp của hồ sơ (chỉ lớp của gia sư này)
  const memberships = db.classMembers
    .filter((m) => m.studentId === profile.id)
    .map((m) => ({ member: m, classItem: db.classes.find((c) => c.id === m.classId) }))
    .filter((x) => x.classItem && x.classItem.tutorId === currentUser.id)
  const activeMemberships = memberships.filter((x) => x.member.status === 'active')
  const removedMemberships = memberships.filter((x) => x.member.status === 'removed')

  // Tài khoản học sinh
  const studentUser = profile.userId ? findUser(profile.userId) : null
  const pendingJoin = findPendingJoinInvitation(db, profile.id)

  // Phụ huynh
  const parentLinks = db.parentLinks.filter((l) => l.studentId === profile.id)
  const pendingParentInvites = db.invitations.filter(
    (i) => i.type === 'link_parent' && i.status === 'pending' && i.studentId === profile.id
  )

  return (
    <>
      <Link to="/day-hoc/hoc-sinh" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-ink">
        <ArrowLeft size={16} /> Danh sách học sinh
      </Link>
      <PageHeader
        title={profile.fullName}
        description={profile.grade || 'Hồ sơ học sinh'}
        actions={
          <>
            <LinkButton to={`/day-hoc/hoc-sinh/${profile.id}/sua`} variant="secondary">
              <Pencil size={16} /> Sửa
            </LinkButton>
            <Button onClick={() => setInviteOpen(true)}>
              <UserPlus size={16} /> Mời phụ huynh liên kết
            </Button>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        {/* ----- Thông tin hồ sơ ----- */}
        <Card title="Thông tin hồ sơ" className="lg:row-span-2">
          <dl className="-my-3 divide-y divide-slate-100">
            <InfoRow label="Họ tên" value={profile.fullName} />
            <InfoRow label="Năm sinh" value={profile.birthYear} />
            <InfoRow label="Trường" value={profile.school} />
            <InfoRow label="Lớp/khối" value={profile.grade} />
            <InfoRow label="SĐT học sinh" value={profile.phone} />
            <InfoRow label="Tên phụ huynh" value={profile.parentName} />
            <InfoRow label="SĐT phụ huynh" value={profile.parentPhone} />
            <InfoRow label="Ghi chú" value={profile.note} />
          </dl>
        </Card>

        {/* ----- Tài khoản học sinh ----- */}
        <Card title="Tài khoản học sinh">
          {studentUser ? (
            <p className="text-sm">
              <Badge color="green">Đã liên kết</Badge>
              <span className="ml-2 font-medium">@{studentUser.username}</span>
              <span className="text-slate-500"> – {studentUser.fullName}</span>
            </p>
          ) : (
            <div className="space-y-2 text-sm">
              <Badge color="gray">Chưa liên kết</Badge>
              {pendingJoin ? (
                <p className="text-slate-600">
                  Lời mời đang chờ: @{findUser(pendingJoin.toUserId)?.username} (gửi {formatDate(pendingJoin.createdAt)}).
                </p>
              ) : (
                <p className="text-slate-500">Mời liên kết tài khoản học sinh từ trang chi tiết lớp, tab Học sinh.</p>
              )}
            </div>
          )}
        </Card>

        {/* ----- Phụ huynh ----- */}
        <Card title="Phụ huynh đã liên kết">
          {parentLinks.length === 0 && pendingParentInvites.length === 0 ? (
            <p className="text-sm text-slate-500">Chưa có phụ huynh nào liên kết.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {parentLinks.map((l) => {
                const parent = findUser(l.parentUserId)
                return (
                  <li key={l.id} className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{parent?.fullName}</span>
                    <span className="text-slate-500">@{parent?.username}</span>
                    <Badge color="green">Đã liên kết</Badge>
                  </li>
                )
              })}
              {pendingParentInvites.map((i) => {
                const parent = findUser(i.toUserId)
                return (
                  <li key={i.id} className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{parent?.fullName}</span>
                    <span className="text-slate-500">@{parent?.username}</span>
                    <Badge color="yellow">Chờ xác nhận</Badge>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>
      </div>

      {/* ----- Các lớp ----- */}
      <Card title="Lớp học" className="mt-4">
        {memberships.length === 0 ? (
          <p className="text-sm text-slate-500">Học sinh chưa ở trong lớp nào.</p>
        ) : (
          <div className="space-y-4 text-sm">
            <div>
              <p className="mb-2 font-medium">Đang học</p>
              {activeMemberships.length === 0 ? (
                <p className="text-slate-500">Không có.</p>
              ) : (
                <ul className="space-y-1">
                  {activeMemberships.map(({ member, classItem }) => (
                    <li key={member.id} className="flex flex-wrap items-center gap-2">
                      <Link to={`/day-hoc/lop/${classItem.id}`} className="text-brand-700 hover:underline">{classItem.name}</Link>
                      {classItem.status === 'ended' && <Badge color="gray">Lớp đã kết thúc</Badge>}
                      {member.confirmed && <Badge color="green">Đã xác nhận</Badge>}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {removedMemberships.length > 0 && (
              <div>
                <p className="mb-2 font-medium">Đã gỡ khỏi lớp</p>
                <ul className="space-y-1">
                  {removedMemberships.map(({ member, classItem }) => (
                    <li key={member.id}>
                      <Link to={`/day-hoc/lop/${classItem.id}`} className="text-slate-500 hover:underline">{classItem.name}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </Card>

      {inviteOpen && (
        <InviteModal type="link_parent" profile={profile} onClose={() => setInviteOpen(false)} />
      )}
    </>
  )
}
