// UC3 – Quản lý tài khoản người dùng (chỉ Admin): Chi tiết tài khoản
// Chỉ hiện thông tin tài khoản. KHÔNG hiện dữ liệu nghiệp vụ (lớp học, học sinh, học phí...)
// vì Admin không được truy cập dữ liệu nghiệp vụ.
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Lock, LockOpen, SearchX } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { formatDate } from '../../utils/format'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import Button, { LinkButton } from '../../components/common/Button'
import EmptyState from '../../components/common/EmptyState'
import AccountLockDialog, { AccountStatusBadge } from './AccountLockDialog'

function InfoRow({ label, children }) {
  return (
    <div className="grid gap-1 py-3 sm:grid-cols-3 sm:gap-4">
      <dt className="text-sm text-slate-500">{label}</dt>
      <dd className="text-sm font-medium sm:col-span-2">{children}</dd>
    </div>
  )
}

function OrEmpty({ value }) {
  return value ? value : <span className="font-normal text-slate-400">Chưa cập nhật</span>
}

export default function AccountDetailPage() {
  const { id } = useParams()
  const { db } = useData()
  const [lockOpen, setLockOpen] = useState(false)

  // Không tìm thấy, hoặc là tài khoản Admin -> coi như không tồn tại
  const user = db.users.find((u) => u.id === id && !u.isAdmin)

  const backLink = (
    <Link to="/admin/tai-khoan" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-ink">
      <ArrowLeft size={16} /> Danh sách tài khoản
    </Link>
  )

  if (!user) {
    return (
      <>
        {backLink}
        <EmptyState
          icon={SearchX}
          title="Không tìm thấy tài khoản"
          description="Tài khoản không tồn tại hoặc đường dẫn không đúng."
          action={<LinkButton to="/admin/tai-khoan" variant="secondary">Về danh sách tài khoản</LinkButton>}
        />
      </>
    )
  }

  const isLocked = user.status === 'locked'

  return (
    <>
      {backLink}
      <PageHeader
        title={user.fullName}
        description={`@${user.username}`}
        actions={
          <Button variant={isLocked ? 'primary' : 'danger'} onClick={() => setLockOpen(true)}>
            {isLocked ? <LockOpen size={16} /> : <Lock size={16} />}
            {isLocked ? 'Mở khóa tài khoản' : 'Khóa tài khoản'}
          </Button>
        }
      />

      <Card title="Thông tin tài khoản" className="max-w-2xl">
        <dl className="-my-3 divide-y divide-slate-100">
          <InfoRow label="Họ tên">{user.fullName}</InfoRow>
          <InfoRow label="Tên đăng nhập">{user.username}</InfoRow>
          <InfoRow label="Số điện thoại"><OrEmpty value={user.phone} /></InfoRow>
          <InfoRow label="Email"><OrEmpty value={user.email} /></InfoRow>
          <InfoRow label="Ngày tạo">{formatDate(user.createdAt)}</InfoRow>
          <InfoRow label="Trạng thái"><AccountStatusBadge status={user.status} /></InfoRow>
        </dl>
      </Card>

      <p className="mt-4 max-w-2xl text-xs text-slate-500">
        Quản trị viên chỉ xem được thông tin tài khoản, không xem dữ liệu lớp học, học sinh, học phí
        của người dùng. Khóa tài khoản không xóa các dữ liệu này.
      </p>

      <AccountLockDialog user={lockOpen ? user : null} onClose={() => setLockOpen(false)} />
    </>
  )
}
