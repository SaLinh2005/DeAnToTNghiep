// Khung cho các trang Đăng nhập / Đăng ký / Quên mật khẩu
// - Máy tính: 2 cột (bên trái giới thiệu, bên phải là form)
// - Điện thoại: 1 cột (logo nhỏ phía trên, form bên dưới)
import { Outlet } from 'react-router-dom'
import { CalendarCheck, ClipboardList, Wallet } from 'lucide-react'

const highlights = [
  { icon: CalendarCheck, text: 'Lịch dạy, điểm danh và nhận xét từng buổi' },
  { icon: ClipboardList, text: 'Giao bài tập, theo dõi nộp bài và chấm điểm' },
  { icon: Wallet, text: 'Tính học phí tự động, theo dõi công nợ' },
]

function Logo({ light = false }) {
  return (
    <div className="flex items-center gap-2">
      <span
        className={`grid h-9 w-9 place-items-center rounded-lg text-base font-bold ${
          light ? 'bg-chalk-500 text-white' : 'bg-brand-600 text-white'
        }`}
      >
        S
      </span>
      <span className={`text-xl font-semibold ${light ? 'text-white' : ''}`}>Sổ Gia Sư</span>
    </div>
  )
}

export default function AuthLayout() {
  return (
    <div className="flex min-h-screen">
      {/* Cột trái: chỉ hiện trên màn hình lớn */}
      <aside className="hidden w-5/12 flex-col justify-between bg-brand-700 p-10 text-white lg:flex">
        <Logo light />
        <div>
          <h2 className="text-3xl font-semibold leading-snug">
            Quản lý việc dạy kèm <br /> gọn gàng trong một cuốn sổ.
          </h2>
          <p className="mt-3 text-brand-100">
            Dành cho gia sư tự do, học sinh và phụ huynh – dùng chung một tài khoản.
          </p>
          <ul className="mt-8 space-y-4">
            {highlights.map((item) => {
              const Icon = item.icon
              return (
                <li key={item.text} className="flex items-center gap-3">
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-white/10">
                    <Icon size={18} className="text-chalk-100" />
                  </span>
                  <span className="text-sm text-brand-50">{item.text}</span>
                </li>
              )
            })}
          </ul>
        </div>
        <p className="text-xs text-brand-200">© 2026 Sổ Gia Sư – Đồ án tốt nghiệp</p>
      </aside>

      {/* Cột phải: form */}
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-10 sm:px-6">
        <div className="mb-8 lg:hidden">
          <Logo />
        </div>
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
