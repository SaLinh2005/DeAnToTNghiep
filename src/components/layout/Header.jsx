// Thanh trên cùng: nút menu (điện thoại), lời mời, tên người dùng.
// Khối "Tài khoản demo" chỉ dùng tạm ở Giai đoạn 1, sẽ xóa khi có đăng nhập (Giai đoạn 2).
import { Link, useNavigate } from 'react-router-dom'
import { Menu, Mail, RotateCcw } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'

export default function Header({ onOpenMenu, inviteCount = 0 }) {
  const { currentUser, setCurrentUserId } = useAuth()
  const { db, resetDb } = useData()
  const { showToast } = useToast()
  const navigate = useNavigate()

  function handleChangeDemoUser(e) {
    const user = db.users.find((u) => u.id === e.target.value)
    setCurrentUserId(user.id)
    navigate(user.isAdmin ? '/admin' : '/')
  }

  function handleReset() {
    resetDb()
    showToast('Đã đặt lại dữ liệu mẫu', 'info')
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur lg:px-8">
      <button className="rounded-md p-2 hover:bg-slate-100 lg:hidden" onClick={onOpenMenu} aria-label="Mở menu">
        <Menu size={20} />
      </button>

      {/* ---- TẠM THỜI - GIAI ĐOẠN 1 ---- */}
      <div className="flex items-center gap-2 rounded-lg border border-dashed border-chalk-500 bg-chalk-100 px-2 py-1">
        <label htmlFor="demo-user" className="hidden text-xs text-amber-800 sm:block">Tài khoản demo</label>
        <select
          id="demo-user"
          value={currentUser?.id || ''}
          onChange={handleChangeDemoUser}
          className="max-w-[9rem] bg-transparent text-sm outline-none sm:max-w-none"
        >
          {db.users.map((u) => (
            <option key={u.id} value={u.id} disabled={u.status === 'locked'}>
              {u.fullName} {u.isAdmin ? '(Admin)' : ''} {u.status === 'locked' ? '(đã khóa)' : ''}
            </option>
          ))}
        </select>
        <button onClick={handleReset} title="Đặt lại dữ liệu mẫu" className="rounded p-1 text-amber-800 hover:bg-amber-100">
          <RotateCcw size={14} />
        </button>
      </div>
      {/* ---- HẾT PHẦN TẠM THỜI ---- */}

      <div className="ml-auto flex items-center gap-3">
        {!currentUser?.isAdmin && (
          <Link to="/loi-moi" className="relative rounded-md p-2 hover:bg-slate-100" aria-label="Lời mời liên kết">
            <Mail size={20} />
            {inviteCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-chalk-500 px-1 text-[10px] font-semibold text-white">
                {inviteCount}
              </span>
            )}
          </Link>
        )}
        <div className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
            {currentUser?.fullName.split(' ').pop().charAt(0)}
          </span>
          <span className="hidden text-sm font-medium md:block">{currentUser?.fullName}</span>
        </div>
      </div>
    </header>
  )
}
