// Chi tiết tài khoản (Admin – 19/11/2026)
// Hiện thông tin tài khoản + con số tổng (đang dạy / đang học / hồ sơ / con).
// KHÔNG hiện chi tiết dữ liệu dạy học (tên lớp, học sinh, học phí...) và không sửa được.
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Lock, LockOpen, SearchX } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { formatDate } from '../../utils/format'
import { isLocked } from '../../utils/auth'
import { userSummary } from '../../utils/admin'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import InfoRow from '../../components/common/InfoRow'
import Button, { LinkButton } from '../../components/common/Button'
import EmptyState from '../../components/common/EmptyState'
import AccountLockDialog, { AccountStatusBadge } from './HopKhoaTaiKhoan'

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

  const locked = isLocked(user)
  const summary = userSummary(db, user.id)

  return (
    <>
      {backLink}
      <PageHeader
        title={user.fullName}
        description={`@${user.username}`}
        actions={
          <Button variant={locked ? 'primary' : 'danger'} onClick={() => setLockOpen(true)}>
            {locked ? <LockOpen size={16} /> : <Lock size={16} />}
            {locked ? 'Mở khóa tài khoản' : 'Khóa tài khoản'}
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Thông tin tài khoản">
          <dl className="-my-3 divide-y divide-slate-100">
            <InfoRow label="Họ tên" value={user.fullName} />
            <InfoRow label="Tên đăng nhập" value={user.username} />
            <InfoRow label="Email" value={user.email} />
            <InfoRow label="Ngày đăng ký" value={formatDate(user.createdAt)} />
            <InfoRow label="Trạng thái"><AccountStatusBadge user={user} /></InfoRow>
          </dl>
        </Card>

        <Card title="Hoạt động">
          <dl className="-my-3 divide-y divide-slate-100">
            <InfoRow label="Lớp đang dạy" value={`${summary.teaching} lớp`} />
            <InfoRow label="Hồ sơ học sinh đã tạo" value={`${summary.profiles} hồ sơ`} />
            <InfoRow label="Lớp đang học" value={`${summary.learning} lớp`} />
            <InfoRow label="Con đã liên kết" value={`${summary.children} học sinh`} />
          </dl>
        </Card>
      </div>

      <p className="mt-4 text-xs text-slate-500">
        Quản trị viên chỉ xem thông tin tài khoản, không xem chi tiết lớp học, học sinh, học phí của người dùng.
        Khóa tài khoản không xóa các dữ liệu này.
      </p>

      <AccountLockDialog user={lockOpen ? user : null} onClose={() => setLockOpen(false)} />
    </>
  )
}
