// Thanh trên cùng: nút menu (điện thoại), thông báo, avatar.
// Bấm chuông -> mở danh sách thông báo.
// Bấm avatar -> mở menu tài khoản (Thông tin cá nhân, Đăng xuất).
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Menu, User, LogOut, ChevronDown, Bell } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'

// Dữ liệu thông báo mẫu (bạn có thể thay bằng dữ liệu động sau)
const INITIAL_NOTIFICATIONS = [
  {
    id: 1,
    title: 'Nhắc lịch dạy hôm nay',
    desc: 'Lớp Hóa 10 - Nền tảng bắt đầu lúc 14:00',
    time: '10 phút trước',
    unread: true,
  },
  {
    id: 2,
    title: 'Học sinh đã nộp bài tập',
    desc: 'Nguyễn Minh Anh vừa nộp bài Chương 1 - Nguyên tử',
    time: '1 giờ trước',
    unread: true,
  },
  {
    id: 3,
    title: 'Xác nhận thanh toán học phí',
    desc: 'Phụ huynh em Trần Gia Bảo đã thanh toán kỳ tháng 11',
    time: 'Hôm qua',
    unread: false,
  },
]

export default function Header({ onOpenMenu }) {
  const { currentUser, logout } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [accountOpen, setAccountOpen] = useState(false)
  const [notiOpen, setNotiOpen] = useState(false)
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS)

  const accountRef = useRef(null)
  const notiRef = useRef(null)

  // Bấm ra ngoài hoặc nhấn Esc -> đóng cả 2 menu
  useEffect(() => {
    if (!accountOpen && !notiOpen) return
    function handleClickOutside(e) {
      if (accountRef.current && !accountRef.current.contains(e.target)) setAccountOpen(false)
      if (notiRef.current && !notiRef.current.contains(e.target)) setNotiOpen(false)
    }
    function handleKey(e) {
      if (e.key === 'Escape') {
        setAccountOpen(false)
        setNotiOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKey)
    }
  }, [accountOpen, notiOpen])

  if (!currentUser) return null

  const unreadCount = notifications.filter((n) => n.unread).length

  function handleMarkAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
  }

  function handleToggleNoti(id) {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: false } : n))
    )
  }

  // Các link trong menu tài khoản
  const accountLinks = [
    {
      to: currentUser.isAdmin ? '/admin/thong-tin-ca-nhan' : '/tai-khoan',
      label: 'Thông tin cá nhân',
      icon: User,
    },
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
    <header className="print-hide sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur lg:px-8">
      <button className="rounded-md p-2 hover:bg-slate-100 lg:hidden" onClick={onOpenMenu} aria-label="Mở menu">
        <Menu size={20} />
      </button>

      <div className="ml-auto flex items-center gap-2">
        {/* ----- Nút quả chuông thông báo ----- */}
        <div className="relative" ref={notiRef}>
          <button
            type="button"
            onClick={() => {
              setNotiOpen(!notiOpen)
              setAccountOpen(false)
            }}
            className="relative grid h-9 w-9 place-items-center rounded-lg text-slate-600 hover:bg-slate-100"
            aria-label="Thông báo"
            aria-expanded={notiOpen}
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
            )}
          </button>

          {notiOpen && (
            <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-800">Thông báo</span>
                  {unreadCount > 0 && (
                    <span className="rounded-full bg-brand-100 px-2 py-0.5 text-xs font-medium text-brand-700">
                      {unreadCount} mới
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="text-xs font-medium text-brand-700 hover:underline"
                  >
                    Đánh dấu đã đọc
                  </button>
                )}
              </div>

              <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="px-4 py-6 text-center text-sm text-slate-500">Không có thông báo nào</p>
                ) : (
                  notifications.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleToggleNoti(item.id)}
                      className={`flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-slate-50 ${
                        item.unread ? 'bg-brand-50/40' : ''
                      }`}
                    >
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                          item.unread ? 'bg-brand-600' : 'bg-transparent'
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-slate-800">{item.title}</p>
                        <p className="mt-0.5 line-clamp-2 text-xs text-slate-600">{item.desc}</p>
                        <p className="mt-1 text-[11px] text-slate-400">{item.time}</p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* ----- Avatar + menu tài khoản ----- */}
        <div className="relative" ref={accountRef}>
          <button
            onClick={() => {
              setAccountOpen(!accountOpen)
              setNotiOpen(false)
            }}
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