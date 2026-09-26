// Thanh trên cùng: nút menu (điện thoại), lời mời, avatar.
// Bấm avatar -> mở menu tài khoản (Thông tin cá nhân, Đổi mật khẩu, Đăng xuất).
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Menu, Mail, User, KeyRound, LogOut, ChevronDown } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'

export default function Header({ onOpenMenu, inviteCount = 0 }) {
  const { currentUser, logout } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [accountOpen, setAccountOpen] = useState(false)
  const accountRef = useRef(null)

  // Bấm ra ngoài menu tài khoản hoặc nhấn Esc -> đóng menu
  useEffect(() => {
    if (!accountOpen) return
    function handleClickOutside(e) {
      if (accountRef.current && !accountRef.current.contains(e.target)) setAccountOpen(false)
    }
    function handleKey(e) {
      if (e.key === 'Escape') setAccountOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKey)
    }
  }, [accountOpen])

  if (!currentUser) return null

  // Các link trong menu tài khoản (Admin có đường dẫn riêng)
  const accountLinks = currentUser.isAdmin
    ? [
        { to: '/admin/tai-khoan-ca-nhan', label: 'Thông tin cá nhân', icon: User },
        { to: '/admin/doi-mat-khau', label: 'Đổi mật khẩu', icon: KeyRound },
      ]
    : [
        { to: '/tai-khoan', label: 'Thông tin cá nhân', icon: User },
        { to: '/doi-mat-khau', label: 'Đổi mật khẩu', icon: KeyRound },
      ]

  function handleLogout() {
    setAccountOpen(false)
    logout()
    navigate('/dang-nhap', { replace: true })
    showToast('Bạn đã đăng xuất', 'info')
  }

  // Chữ cái đầu của tên (tên là từ cuối cùng trong họ tên)
  const initial = currentUser.fullName.trim().split(' ').pop().charAt(0).toUpperCase()

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur lg:px-8">
      <button className="rounded-md p-2 hover:bg-slate-100 lg:hidden" onClick={onOpenMenu} aria-label="Mở menu">
        <Menu size={20} />
      </button>

      <div className="ml-auto flex items-center gap-2">
        {!currentUser.isAdmin && (
          <Link to="/loi-moi" className="relative rounded-md p-2 hover:bg-slate-100" aria-label="Lời mời liên kết">
            <Mail size={20} />
            {inviteCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-chalk-500 px-1 text-[10px] font-semibold text-white">
                {inviteCount}
              </span>
            )}
          </Link>
        )}

        {/* ----- Avatar + menu tài khoản ----- */}
        <div className="relative" ref={accountRef}>
          <button
            onClick={() => setAccountOpen(!accountOpen)}
            className="flex items-center gap-2 rounded-lg p-1 pr-2 hover:bg-slate-100"
            aria-haspopup="menu"
            aria-expanded={accountOpen}
          >
            <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
              {initial}
            </span>
            <span className="hidden max-w-[12rem] truncate text-sm font-medium md:block">{currentUser.fullName}</span>
            <ChevronDown size={16} className="text-slate-400" />
          </button>

          {accountOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg"
            >
              <div className="border-b border-slate-100 px-4 py-3">
                <p className="truncate text-sm font-semibold">{currentUser.fullName}</p>
                <p className="truncate text-xs text-slate-500">@{currentUser.username}</p>
              </div>
              <div className="py-1">
                {accountLinks.map((item) => {
                  const Icon = item.icon
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      role="menuitem"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <Icon size={16} /> {item.label}
                    </Link>
                  )
                })}
                <button
                  role="menuitem"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                >
                  <LogOut size={16} /> Đăng xuất
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
