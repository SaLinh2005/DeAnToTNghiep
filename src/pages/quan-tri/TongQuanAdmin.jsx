// Trang Tổng quan của Admin (19/11/2026): chỉ số liệu TÀI KHOẢN và con số tổng của hệ thống
// - 4 thẻ số: Tổng tài khoản, Đang hoạt động, Đã khóa (bấm -> danh sách đã lọc), Đăng ký mới 30 ngày
// - Số lớp đang hoạt động trên hệ thống (chỉ con số)
// - Bảng "Tài khoản mới nhất" (5 dòng), bấm để xem chi tiết
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useData } from '../../context/DataContext'
import { formatDate, todayISO } from '../../utils/format'
import { addDays } from '../../utils/dates'
import { isLocked } from '../../utils/auth'
import { listNormalUsers } from '../../utils/admin'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import Loading from '../../components/common/Loading'
import { AccountStatusBadge } from './HopKhoaTaiKhoan'

export default function AdminHomePage() {
  const { db } = useData()

  // Loading ngắn khi vào trang
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 300)
    return () => clearTimeout(timer)
  }, [])

  const users = listNormalUsers(db)
  const lockedCount = users.filter(isLocked).length
  const since = addDays(todayISO(), -29) // 30 ngày gần nhất, gồm hôm nay
  const newCount = users.filter((u) => u.createdAt >= since).length
  const activeClasses = db.classes.filter((c) => c.status === 'active').length
  const newest = users.slice(0, 5)

  const stats = [
    { title: 'Tổng tài khoản', value: users.length, note: 'Bấm để xem danh sách', to: '/admin/tai-khoan', color: '' },
    { title: 'Đang hoạt động', value: users.length - lockedCount, note: 'Bấm để xem danh sách', to: '/admin/tai-khoan?trang-thai=hoat-dong', color: 'text-brand-700' },
    { title: 'Đã khóa', value: lockedCount, note: 'Bấm để xem danh sách', to: '/admin/tai-khoan?trang-thai=da-khoa', color: 'text-red-600' },
    { title: 'Đăng ký mới 30 ngày', value: newCount, note: `${activeClasses} lớp đang hoạt động trên hệ thống`, to: null, color: 'text-sky-700' },
  ]

  return (
    <>
      <PageHeader title="Tổng quan" />
      {loading ? (
        <Loading />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {stats.map((s) => {
              const card = (
                <Card title={s.title} className="h-full">
                  <p className={`text-3xl font-semibold ${s.color}`}>{s.value}</p>
                  <p className="mt-1 text-xs text-slate-500">{s.note}</p>
                </Card>
              )
              return s.to ? (
                <Link key={s.title} to={s.to} className="rounded-xl transition-shadow hover:shadow-md">
                  {card}
                </Link>
              ) : (
                <div key={s.title}>{card}</div>
              )
            })}
          </div>

          {/* ----- Tài khoản mới nhất ----- */}
          <Card
            title="Tài khoản mới nhất"
            className="mt-4"
            actions={<Link to="/admin/tai-khoan" className="text-sm text-brand-700 hover:underline">Xem tất cả</Link>}
          >
            {newest.length === 0 ? (
              <p className="text-sm text-slate-500">Chưa có tài khoản nào.</p>
            ) : (
              <ul className="-my-3 divide-y divide-slate-100">
                {newest.map((u) => (
                  <li key={u.id}>
                    <Link
                      to={`/admin/tai-khoan/${u.id}`}
                      className="grid gap-1 py-3 text-sm hover:bg-slate-50 sm:grid-cols-4 sm:items-center sm:gap-3"
                    >
                      <span className="font-medium">{u.fullName}</span>
                      <span className="text-slate-600">@{u.username}</span>
                      <span className="text-slate-600">{formatDate(u.createdAt)}</span>
                      <span className="sm:text-right"><AccountStatusBadge user={u} /></span>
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
