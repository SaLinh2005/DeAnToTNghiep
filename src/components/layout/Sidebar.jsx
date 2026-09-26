// Menu bên trái. Trên điện thoại sẽ trượt ra khi bấm nút menu.
import { NavLink, Link } from 'react-router-dom'
import { Plus, X } from 'lucide-react'

export default function Sidebar({ groups, open, onClose, showCreateClass, inviteCount = 0 }) {
  return (
    <>
      {/* Lớp nền mờ khi mở menu trên điện thoại */}
      {open && <div className="fixed inset-0 z-30 bg-ink/40 lg:hidden" onClick={onClose} />}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo */}
        <div className="flex h-16 items-center justify-between px-5">
          <Link to="/" className="flex items-center gap-2" onClick={onClose}>
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600 text-sm font-bold text-white">S</span>
            <span className="text-lg font-semibold">Sổ Gia Sư</span>
          </Link>
          <button className="rounded-md p-1 hover:bg-slate-100 lg:hidden" onClick={onClose} aria-label="Đóng menu">
            <X size={20} />
          </button>
        </div>

        {/* Nút Tạo lớp: luôn hiện với người dùng thường (không phải Admin) */}
        {showCreateClass && (
          <div className="px-4 pb-2">
            <Link
              to="/tao-lop"
              onClick={onClose}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
            >
              <Plus size={16} /> Tạo lớp
            </Link>
          </div>
        )}

        {/* Các nhóm menu */}
        <nav className="flex-1 overflow-y-auto px-3 pb-6">
          {groups.map((group) => (
            <div key={group.key} className="mt-4">
              {group.title && <p className="px-3 pb-1 text-xs font-semibold text-slate-400">{group.title}</p>}
              {group.items.map((item) => {
                const Icon = item.icon
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.end}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${
                        isActive ? 'bg-brand-50 font-medium text-brand-700' : 'text-slate-600 hover:bg-slate-50'
                      }`
                    }
                  >
                    <Icon size={18} />
                    <span className="flex-1">{item.label}</span>
                    {item.showInviteCount && inviteCount > 0 && (
                      <span className="rounded-full bg-chalk-500 px-2 text-xs font-semibold text-white">{inviteCount}</span>
                    )}
                  </NavLink>
                )
              })}
            </div>
          ))}
        </nav>
      </aside>
    </>
  )
}
