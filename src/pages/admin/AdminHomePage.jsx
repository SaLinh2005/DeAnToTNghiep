// Trang tổng quan của Admin (bản đơn giản của Giai đoạn 1)
import { useData } from '../../context/DataContext'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'

export default function AdminHomePage() {
  const { db } = useData()
  const normalUsers = db.users.filter((u) => !u.isAdmin)
  const activeCount = normalUsers.filter((u) => u.status === 'active').length
  const lockedCount = normalUsers.filter((u) => u.status === 'locked').length

  return (
    <>
      <PageHeader title="Tổng quan" description="Thống kê tài khoản người dùng trên hệ thống." />
      <div className="grid gap-4 sm:grid-cols-3">
        <Card title="Tổng tài khoản">
          <p className="text-3xl font-semibold">{normalUsers.length}</p>
        </Card>
        <Card title="Đang hoạt động">
          <p className="text-3xl font-semibold text-brand-700">{activeCount}</p>
        </Card>
        <Card title="Đã khóa">
          <p className="text-3xl font-semibold text-red-600">{lockedCount}</p>
        </Card>
      </div>
    </>
  )
}
