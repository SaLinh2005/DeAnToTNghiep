// Trang tổng quan của Admin (GĐ4): chỉ số liệu TÀI KHOẢN, không có dữ liệu nghiệp vụ (lớp, học sinh, học phí – BR-QT-05).
// - 3 thẻ số: bấm vào mở danh sách tài khoản đã lọc sẵn theo trạng thái
// - Thẻ "Đăng ký mới trong 30 ngày" (tính theo ngày tạo tài khoản, gồm hôm nay)
// - Bảng "Tài khoản mới nhất" (5 dòng), bấm để xem chi tiết
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useData } from '../../context/DataContext'
import { formatDate, todayISO } from '../../utils/format'
import { addDays } from '../../utils/dates'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import Loading from '../../components/common/Loading'
import { AccountStatusBadge } from './AccountLockDialog'

export default function AdminHomePage() {
  const { db } = useData()
  const normalUsers = db.users.filter((u) => !u.isAdmin)
  const activeCount = normalUsers.filter((u) => u.status === 'active').length
  const lockedCount = normalUsers.filter((u) => u.status === 'locked').length
  const since = addDays(todayISO(), -29) // 30 ngày gần nhất, gồm hôm nay
  const newCount = normalUsers.filter((u) => u.createdAt >= since).length
  const newest = [...normalUsers].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5)

  // Loading ngắn khi vào trang
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 300)
    return () => clearTimeout(timer)
  }, [])

  const stats = [
    { title: 'Tổng tài khoản', value: normalUsers.length, to: '/admin/tai-khoan', color: '' },
    { title: 'Đang hoạt động', value: activeCount, to: '/admin/tai-khoan?status=active', color: 'text-brand-700' },
    { title: 'Đã khóa', value: lockedCount, to: '/admin/tai-khoan?status=locked', color: 'text-red-600' },
  ]

  return (
    <>
      <PageHeader title="Tổng quan" description="Thống kê tài khoản người dùng trên hệ thống." />
      {loading ? (
        <Loading />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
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
            <Card title="Đăng ký mới trong 30 ngày" className="h-full">
              <p className="text-3xl font-semibold text-sky-700">{newCount}</p>
              <p className="mt-1 text-xs text-slate-500">Tính theo ngày tạo tài khoản</p>
            </Card>
          </div>

          {/* ----- Tài khoản mới nhất ----- */}
          <Card title="Tài khoản mới nhất" className="mt-4" actions={<Link to="/admin/tai-khoan" className="text-sm text-brand-700 hover:underline">Xem tất cả</Link>}>
            {newest.length === 0 ? (
              <p className="text-sm text-slate-500">Chưa có tài khoản nào.</p>
            ) : (
              <ul className="-my-3 divide-y divide-slate-100">
                {newest.map((u) => (
                  <li key={u.id}>
                    <Link to={`/admin/tai-khoan/${u.id}`} className="grid gap-1 py-3 text-sm hover:bg-slate-50 sm:grid-cols-4 sm:items-center sm:gap-3">
                      <span className="font-medium">{u.fullName}</span>
                      <span className="text-slate-600">@{u.username}</span>
                      <span className="text-slate-600">{formatDate(u.createdAt)}</span>
                      <span className="sm:text-right"><AccountStatusBadge status={u.status} /></span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </>
      )}
    </>
  )
}
