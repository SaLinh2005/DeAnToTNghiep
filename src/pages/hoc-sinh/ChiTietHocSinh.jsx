// UC5 – Chi tiết hồ sơ học sinh (/day-hoc/hoc-sinh/:id)
// Gồm: thông tin hồ sơ, các lớp (đang học / đã gỡ), tài khoản học sinh (+ link liên kết tài khoản),
// phụ huynh đã liên kết, "Link cho phụ huynh".
// 25/10/2026: BỎ chức năng Xóa hồ sơ – học sinh không học nữa thì "Xóa khỏi lớp", dữ liệu cũ giữ lại.
// 23/11/2026: UC 5.5 Gỡ liên kết tài khoản – nút "Gỡ liên kết" ở tài khoản học sinh và từng phụ huynh (khi liên kết nhầm).
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil, SearchX } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import Button, { LinkButton } from '../../components/common/Button'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import EmptyState from '../../components/common/EmptyState'
import Badge from '../../components/common/Badge'
import { profileParents } from './TruongHoSoHocSinh'
import InfoRow from '../../components/common/InfoRow'
import InviteLinkBox from '../lien-ket/KhungLinkLienKet'
import { unlinkStudentAccount, unlinkParent } from '../../utils/inviteLinks'

export default function StudentDetailPage() {
  const { id } = useParams()
  const { db, setDb } = useData()
  const { currentUser } = useAuth()
  const { showToast } = useToast()
  // Tài khoản đang chờ xác nhận gỡ: { kind: 'student' } hoặc { kind: 'parent', linkId, user }
  const [unlinkTarget, setUnlinkTarget] = useState(null)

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

  const studentUser = profile.userId ? findUser(profile.userId) : null
  const parentLinks = db.parentLinks.filter((l) => l.studentId === profile.id)

  // Bấm "Gỡ liên kết" trong hộp xác nhận
  function handleUnlink() {
    if (unlinkTarget.kind === 'student') {
      setDb(unlinkStudentAccount(db, profile))
      showToast(`Đã gỡ liên kết tài khoản @${studentUser?.username}`)
    } else {
      setDb(unlinkParent(db, unlinkTarget.linkId))
      showToast(`Đã gỡ liên kết tài khoản @${unlinkTarget.user?.username}`)
    }
    setUnlinkTarget(null)
  }
  const unlinkUser = unlinkTarget?.kind === 'student' ? studentUser : unlinkTarget?.user

  return (
    <>
      <Link to="/day-hoc/hoc-sinh" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-ink">
        <ArrowLeft size={16} /> Danh sách học sinh
      </Link>
      <PageHeader
        title={profile.fullName}
        description={profile.grade || 'Hồ sơ học sinh'}
        actions={
          <LinkButton to={`/day-hoc/hoc-sinh/${profile.id}/sua`} variant="secondary">
            <Pencil size={16} /> Sửa hồ sơ
          </LinkButton>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        {/* ----- Thông tin hồ sơ ----- */}
        <Card title="Thông tin hồ sơ" className="lg:row-span-2">
          <dl className="-my-3 divide-y divide-slate-100">
            <InfoRow label="Họ tên" value={profile.fullName} />
            <InfoRow label="Năm sinh" value={profile.birthYear} />
            <InfoRow label="Trường" value={profile.school} />
            <InfoRow label="Lớp" value={profile.grade} />
            <InfoRow label="SĐT học sinh" value={profile.phone} />
            <InfoRow label="Địa chỉ" value={profile.address} />
            {/* 20/11/2026: nhiều phụ huynh – mỗi người 1 dòng "Tên · SĐT" */}
            <InfoRow label="Phụ huynh">
              {profileParents(profile).length > 0 ? (
                <ul className="space-y-0.5">
                  {profileParents(profile).map((x) => (
                    <li key={x.id}>{[x.name, x.phone].filter(Boolean).join(' · ')}</li>
                  ))}
                </ul>
              ) : (
                ''
              )}
            </InfoRow>
            <InfoRow label="Ghi chú" value={profile.note} />
          </dl>
        </Card>

        {/* ----- Tài khoản học sinh ----- */}
        <Card title="Tài khoản học sinh">
          {studentUser ? (
            <p className="flex flex-wrap items-center gap-2 text-sm">
              <Badge color="green">Đã liên kết</Badge>
              <span className="font-medium">@{studentUser.username}</span>
              <span className="text-slate-500">– {studentUser.fullName}</span>
              <Button variant="ghost" className="ml-auto text-red-600" onClick={() => setUnlinkTarget({ kind: 'student' })}>
                Gỡ liên kết
              </Button>
            </p>
          ) : (
            <div className="space-y-3 text-sm">
              <Badge color="gray">Chưa liên kết</Badge>
              <p className="text-slate-500">Gửi link cho học sinh để gắn tài khoản vào đúng hồ sơ này.</p>
              {/* 31/10/2026: link hiện luôn ở đây + nút "Sao chép link" (bỏ nút "Xem link liên kết tài khoản" và hộp xem link) */}
              <InviteLinkBox type="profile" profile={profile} />
            </div>
          )}
        </Card>

        {/* ----- Phụ huynh ----- */}
        <Card title="Phụ huynh đã liên kết">
          {parentLinks.length === 0 ? (
            <p className="text-sm text-slate-500">Chưa có phụ huynh nào liên kết.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {parentLinks.map((l) => {
                const parent = findUser(l.parentUserId)
                return (
                  <li key={l.id} className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{parent?.fullName}</span>
                    <span className="text-slate-500">@{parent?.username}</span>
                    <Button
                      variant="ghost"
                      className="ml-auto text-red-600"
                      onClick={() => setUnlinkTarget({ kind: 'parent', linkId: l.id, user: parent })}
                    >
                      Gỡ liên kết
                    </Button>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>
      </div>

      {/* ----- Link cho phụ huynh ----- */}
      <Card title="Link cho phụ huynh" className="mt-4">
        <p className="mb-3 text-sm text-slate-500">
          Gửi link này cho phụ huynh. Phụ huynh đăng nhập (hoặc đăng ký) rồi bấm Xác nhận để theo dõi việc học của{' '}
          {profile.fullName}. Một hồ sơ có thể liên kết nhiều phụ huynh.
        </p>
        <InviteLinkBox type="parent" profile={profile} />
      </Card>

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
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {removedMemberships.length > 0 && (
              <div>
                <p className="mb-2 font-medium">Đã xóa khỏi lớp</p>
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

      {/* Hộp xác nhận gỡ liên kết (UC 5.5) */}
      <ConfirmDialog
        open={!!unlinkTarget}
        title={`Gỡ liên kết tài khoản @${unlinkUser?.username || ''} khỏi hồ sơ ${profile.fullName}?`}
        confirmText="Gỡ liên kết"
        hideCancel
        danger
        onConfirm={handleUnlink}
        onCancel={() => setUnlinkTarget(null)}
      />
    </>
  )
}
