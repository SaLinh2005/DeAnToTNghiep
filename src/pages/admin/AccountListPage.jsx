// UC3 – Quản lý tài khoản người dùng (chỉ Admin): Danh sách tài khoản
// - Tìm kiếm theo họ tên, tên đăng nhập, SĐT, email (không phân biệt hoa thường, bỏ dấu)
// - Lọc trạng thái (đọc từ đường dẫn ?status=active|locked để trang Tổng quan mở sẵn bộ lọc)
// - Phân trang 10 tài khoản/trang
// - Máy tính: dạng bảng. Điện thoại (< 768px): dạng thẻ.
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search, Eye, Lock, LockOpen, SearchX, ChevronLeft, ChevronRight } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { formatDate, normalizeText } from '../../utils/format'
import PageHeader from '../../components/common/PageHeader'
import Button from '../../components/common/Button'
import EmptyState from '../../components/common/EmptyState'
import TextInput from '../../components/common/TextInput'
import AccountLockDialog, { AccountStatusBadge } from './AccountLockDialog'

const PAGE_SIZE = 10

const statusFilters = [
  { value: 'all', label: 'Tất cả' },
  { value: 'active', label: 'Đang hoạt động' },
  { value: 'locked', label: 'Đã khóa' },
]

// Hiện giá trị hoặc chữ "Chưa cập nhật" màu xám
function OrEmpty({ value }) {
  return value ? value : <span className="text-slate-400">Chưa cập nhật</span>
}

// Kiểm tra 1 tài khoản có khớp từ khóa tìm kiếm không
function matchKeyword(user, keyword) {
  if (!keyword) return true
  const fields = [user.fullName, user.username, user.phone, user.email]
  return fields.some((field) => normalizeText(field).includes(keyword))
}

// Nút Khóa / Mở khóa
function LockButton({ user, onClick }) {
  const isLocked = user.status === 'locked'
  return (
    <Button
      variant="ghost"
      onClick={onClick}
      className={`px-2.5 py-1.5 ${isLocked ? 'text-brand-700' : 'text-red-600 hover:bg-red-50'}`}
    >
      {isLocked ? <LockOpen size={16} /> : <Lock size={16} />}
      {isLocked ? 'Mở khóa' : 'Khóa'}
    </Button>
  )
}

export default function AccountListPage() {
  const { db } = useData()
  const [searchParams, setSearchParams] = useSearchParams()

  // Bộ lọc trạng thái lấy từ đường dẫn, giá trị lạ thì coi như "Tất cả"
  const statusParam = searchParams.get('status')
  const status = statusParam === 'active' || statusParam === 'locked' ? statusParam : 'all'

  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [lockTarget, setLockTarget] = useState(null) // tài khoản đang chờ xác nhận khóa/mở khóa

  // 1. Lấy mọi tài khoản trừ Admin, mới tạo xếp trước
  const normalUsers = db.users
    .filter((u) => !u.isAdmin)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  // 2. Lọc theo trạng thái và từ khóa
  const keyword = normalizeText(search)
  const filtered = normalUsers.filter(
    (u) => (status === 'all' || u.status === status) && matchKeyword(u, keyword)
  )

  // 3. Phân trang
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages) // tránh trang vượt quá khi danh sách ngắn lại
  const start = (currentPage - 1) * PAGE_SIZE
  const pageUsers = filtered.slice(start, start + PAGE_SIZE)

  function handleSearchChange(e) {
    setSearch(e.target.value)
    setPage(1)
  }

  function handleStatusChange(value) {
    setSearchParams(value === 'all' ? {} : { status: value })
    setPage(1)
  }

  return (
    <>
      <PageHeader
        title="Quản lý tài khoản"
        description="Tra cứu, xem thông tin và khóa/mở khóa tài khoản người dùng."
      />

      {/* ----- Thanh tìm kiếm + bộ lọc ----- */}
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative md:w-80">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <TextInput
            value={search}
            onChange={handleSearchChange}
            placeholder="Tìm họ tên, tên đăng nhập, SĐT, email"
            className="pl-9"
            aria-label="Tìm kiếm tài khoản"
          />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Lọc theo trạng thái">
          {statusFilters.map((f) => (
            <button
              key={f.value}
              onClick={() => handleStatusChange(f.value)}
              aria-pressed={status === f.value}
              className={`rounded-full px-3 py-1.5 text-sm font-medium ${
                status === f.value
                  ? 'bg-brand-600 text-white'
                  : 'border border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="Không tìm thấy tài khoản phù hợp"
          description="Thử đổi từ khóa tìm kiếm hoặc bộ lọc trạng thái."
        />
      ) : (
        <>
          {/* ----- MÁY TÍNH: dạng bảng ----- */}
          <div className="hidden overflow-x-auto rounded-xl border border-slate-200 bg-white md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
                <tr>
                  <th className="px-4 py-3">Họ tên</th>
                  <th className="px-4 py-3">Tên đăng nhập</th>
                  <th className="px-4 py-3">SĐT</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Ngày tạo</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pageUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium">{u.fullName}</td>
                    <td className="px-4 py-3 text-slate-600">{u.username}</td>
                    <td className="px-4 py-3"><OrEmpty value={u.phone} /></td>
                    <td className="px-4 py-3"><OrEmpty value={u.email} /></td>
                    <td className="px-4 py-3 whitespace-nowrap">{formatDate(u.createdAt)}</td>
                    <td className="px-4 py-3"><AccountStatusBadge status={u.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <Link
                          to={`/admin/tai-khoan/${u.id}`}
                          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium hover:bg-slate-100"
                        >
                          <Eye size={16} /> Xem
                        </Link>
                        <LockButton user={u} onClick={() => setLockTarget(u)} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* ----- ĐIỆN THOẠI: dạng thẻ ----- */}
          <ul className="space-y-3 md:hidden">
            {pageUsers.map((u) => (
              <li key={u.id} className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{u.fullName}</p>
                    <p className="truncate text-sm text-slate-500">@{u.username}</p>
                  </div>
                  <AccountStatusBadge status={u.status} />
                </div>
                <dl className="mt-3 grid grid-cols-[5rem_1fr] gap-x-2 gap-y-1 text-sm">
                  <dt className="text-slate-500">SĐT</dt>
                  <dd className="truncate"><OrEmpty value={u.phone} /></dd>
                  <dt className="text-slate-500">Email</dt>
                  <dd className="truncate"><OrEmpty value={u.email} /></dd>
                  <dt className="text-slate-500">Ngày tạo</dt>
                  <dd>{formatDate(u.createdAt)}</dd>
                </dl>
                <div className="mt-3 flex justify-end gap-1 border-t border-slate-100 pt-3">
                  <Link
                    to={`/admin/tai-khoan/${u.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium hover:bg-slate-100"
                  >
                    <Eye size={16} /> Xem
                  </Link>
                  <LockButton user={u} onClick={() => setLockTarget(u)} />
                </div>
              </li>
            ))}
          </ul>

          {/* ----- Phân trang ----- */}
          <div className="mt-4 flex flex-col items-center justify-between gap-3 text-sm sm:flex-row">
            <p className="text-slate-500">
              Hiển thị {start + 1}–{start + pageUsers.length} / {filtered.length} tài khoản
            </p>
            {totalPages > 1 && (
              <nav className="flex items-center gap-1" aria-label="Phân trang">
                <button
                  onClick={() => setPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="rounded-lg p-2 hover:bg-slate-100 disabled:opacity-40"
                  aria-label="Trang trước"
                >
                  <ChevronLeft size={16} />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    onClick={() => setPage(n)}
                    aria-current={n === currentPage ? 'page' : undefined}
                    className={`h-8 min-w-8 rounded-lg px-2 ${
                      n === currentPage ? 'bg-brand-600 font-medium text-white' : 'hover:bg-slate-100'
                    }`}
                  >
                    {n}
                  </button>
                ))}
                <button
                  onClick={() => setPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="rounded-lg p-2 hover:bg-slate-100 disabled:opacity-40"
                  aria-label="Trang sau"
                >
                  <ChevronRight size={16} />
                </button>
              </nav>
            )}
          </div>
        </>
      )}

      <AccountLockDialog user={lockTarget} onClose={() => setLockTarget(null)} />
    </>
  )
}
