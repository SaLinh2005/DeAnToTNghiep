// Trang chủ của người dùng thường (GĐ4 – Dashboard).
// 25/10/2026: Trang chủ CHỈ là trang của GIA SƯ (khối Dạy học: lịch hôm nay, việc cần làm, báo cáo thống kê).
// 14/11/2026: MỌI tài khoản đều là gia sư -> ai cũng có Trang chủ dạy học (bỏ chuyển sang /hoc-tap, /con của 05/11/2026).
// Chưa có lớp nào -> hướng dẫn Tạo lớp.
import { useEffect, useState } from 'react'
import { Plus, School, CalendarDays } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import { todayISO } from '../utils/format'
import PageHeader from '../components/common/PageHeader'
import { LinkButton } from '../components/common/Button'
import EmptyState from '../components/common/EmptyState'
import Loading from '../components/common/Loading'
import { formatLongDate, greetingByHour } from './trang-chu/ThanhPhanTrangChu'
import TutorBlock from './trang-chu/KhoiDayHoc'

export default function HomePage() {
  const { currentUser } = useAuth()
  const { db } = useData()
  const hasClass = db.classes.some((c) => c.tutorId === currentUser.id)
  // Tên gọi = chữ cuối của họ tên (Nguyễn Văn Nam -> Nam)
  const givenName = currentUser.fullName.trim().split(/\s+/).pop()

  // Loading ngắn khi vào trang
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 300)
    return () => clearTimeout(timer)
  }, [])

  return (
    <>
      {/* Đầu trang (31/10/2026): lời chào theo giờ + tên gọi, bên phải ô ngày hôm nay và nút Tạo lớp */}
      <PageHeader
        title={`${greetingByHour()}, ${givenName}`}
        description="Đây là tổng quan hoạt động dạy học của bạn."
        actions={
          <>
            <span className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 shadow-sm">
              <CalendarDays size={16} /> {formatLongDate(todayISO())}
            </span>
            <LinkButton to="/tao-lop">
              <Plus size={16} /> Tạo lớp
            </LinkButton>
          </>
        }
      />

      {loading ? (
        <Loading />
      ) : !hasClass ? (
        <EmptyState
          icon={School}
          title="Bạn chưa có lớp học nào"
          description="Bấm Tạo lớp để bắt đầu quản lý lớp dạy của bạn."
          action={
            <LinkButton to="/tao-lop">
              <Plus size={16} /> Tạo lớp
            </LinkButton>
          }
        />
      ) : (
        <TutorBlock />
      )}
    </>
  )
}
