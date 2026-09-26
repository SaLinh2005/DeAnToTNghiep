// Trang tổng quan của Admin: 3 số liệu tài khoản.
// Bấm vào số nào -> mở danh sách tài khoản đã lọc sẵn theo trạng thái đó.
import { Link } from 'react-router-dom'
import { useData } from '../../context/DataContext'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'

export default function AdminHomePage() {
  const { db } = useData()
  const normalUsers = db.users.filter((u) => !u.isAdmin)
  const activeCount = normalUsers.filter((u) => u.status === 'active').length
  const lockedCount = normalUsers.filter((u) => u.status === 'locked').length

  const stats = [
    { title: 'Tổng tài khoản', value: normalUsers.length, to: '/admin/tai-khoan', color: '' },
    { title: 'Đang hoạt động', value: activeCount, to: '/admin/tai-khoan?status=active', color: 'text-brand-700' },
    { title: 'Đã khóa', value: lockedCount, to: '/admin/tai-khoan?status=locked', color: 'text-red-600' },
  ]

  return (
    <>
      <PageHeader title="Tổng quan" description="Thống kê tài khoản người dùng trên hệ thống." />
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <Link
            key={s.title}
            to={s.to}
            className="rounded-xl transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-brand-500"
          >
            <Card title={s.title} className="h-full">
              <p className={`text-3xl font-semibold ${s.color}`}>{s.value}</p>
              <p className="mt-1 text-xs text-slate-500">Bấm để xem danh sách</p>
            </Card>
          </Link>
        ))}
      </div>
    </>
  )
}
