// Khung chung: Sidebar + Header + nội dung trang
// Dùng cho người dùng (UserLayout) và Admin (AdminLayout – làm lại 19/11/2026)
import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'
import ErrorBoundary from '../common/ErrorBoundary'

export default function AppLayout({ groups, showCreateClass, homePath = '/' }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  return (
    <div className="print-reset flex h-screen overflow-hidden">
      <Sidebar
        groups={groups}
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        showCreateClass={showCreateClass}
        homePath={homePath}
      />
      <div className="print-reset flex flex-1 flex-col overflow-y-auto">
        <Header onOpenMenu={() => setMenuOpen(true)} />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 lg:px-8">
          {/* Trang bị lỗi -> chỉ phần nội dung hiện thông báo lỗi; đổi trang thì hết lỗi (GĐ6) */}
          <ErrorBoundary key={location.pathname}>
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>
    </div>
  )
}
