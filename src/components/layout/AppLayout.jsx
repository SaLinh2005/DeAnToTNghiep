// Khung chung: Sidebar + Header + nội dung trang
// Dùng cho cả người dùng thường (UserLayout) và Admin (AdminLayout)
import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'

export default function AppLayout({ groups, showCreateClass, inviteCount }) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        groups={groups}
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        showCreateClass={showCreateClass}
        inviteCount={inviteCount}
      />
      <div className="flex flex-1 flex-col overflow-y-auto">
        <Header onOpenMenu={() => setMenuOpen(true)} inviteCount={inviteCount} />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
