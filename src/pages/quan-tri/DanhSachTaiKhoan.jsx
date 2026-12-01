// Quản lý tài khoản (Admin – 19/11/2026): danh sách tài khoản người dùng
// - Tìm theo họ tên, tên đăng nhập, email
// - Lọc trạng thái (đọc ?trang-thai=hoat-dong|da-khoa để trang Tổng quan mở sẵn bộ lọc)
// - Phân trang 10 tài khoản / trang
// - Máy tính: dạng bảng. Điện thoại: dạng thẻ.
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search, Eye, Lock, LockOpen, SearchX, ChevronLeft, ChevronRight } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { formatDate, normalizeText } from '../../utils/format'
import { isLocked } from '../../utils/auth'
import { listNormalUsers, matchUserKeyword } from '../../utils/admin'
import PageHeader from '../../components/common/PageHeader'
import Button from '../../components/common/Button'
import EmptyState from '../../components/common/EmptyState'
import TextInput from '../../components/common/TextInput'
import { EmptyText } from '../../components/common/InfoRow'
import AccountLockDialog, { AccountStatusBadge } from './HopKhoaTaiKhoan'

const PAGE_SIZE = 10

const statusFilters = [
  { value: 'tat-ca', label: 'Tất cả' },
  { value: 'hoat-dong', label: 'Đang hoạt động' },
  { value: 'da-khoa', label: 'Đã khóa' },
]

// Nút Khóa / Mở khóa
function LockButton({ user, onClick }) {
  const locked = isLocked(user)
  return (
    <Button
      variant="ghost"
      onClick={onClick}
      className={`px-2.5 py-1.5 ${locked ? 'text-brand-700' : 'text-red-600 hover:bg-red-50'}`}
    >
      {locked ? <LockOpen size={16} /> : <Lock size={16} />}
      {locked ? 'Mở khóa' : 'Khóa'}
    </Button>
  )
}

// Nút Xem chi tiết
function ViewLink({ user }) {
  return (
    <Link
      to={`/admin/tai-khoan/${user.id}`}
      className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium hover:bg-slate-100"
    >
      <Eye size={16} /> Xem
    </Link>
  )
}

export default function AccountListPage() {
  const { db } = useData()
  const [searchParams, setSearchParams] = useSearchParams()

  // Bộ lọc trạng thái lấy từ đường dẫn, giá trị lạ thì coi như "Tất cả"
  const param = searchParams.get('trang-thai')
  const status = statusFilters.some((f) => f.value === param) ? param : 'tat-ca'

  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [lockTarget, setLockTarget] = useState(null) // tài khoản đang chờ xác nhận khóa / mở khóa

  // 1. Lọc theo trạng thái và từ khóa
  const keyword = normalizeText(search)
  const filtered = listNormalUsers(db).filter((u) => {
    if (status === 'hoat-dong' && isLocked(u)) return false
    if (status === 'da-khoa' && !isLocked(u)) return false
    return matchUserKeyword(u, keyword)
  })

  // 2. Phân trang
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const start = (currentPage - 1) * PAGE_SIZE
  const pageUsers = filtered.slice(start, start + PAGE_SIZE)

  function handleStatusChange(value) {
    setSearchParams(value === 'tat-ca' ? {} : { 'trang-thai': value })
    setPage(1)
  }

  return (
    <>
      <PageHeader title="Quản lý tài khoản" />

      {/* ----- Tìm kiếm + bộ lọc ----- */}
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative md:w-80">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <TextInput
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            placeholder="Tìm họ tên, tên đăng nhập, email"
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
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Ngày đăng ký</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pageUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium">{u.fullName}</td>
                    <td className="px-4 py-3 text-slate-600">{u.username}</td>
                    <td className="px-4 py-3">{u.email || <EmptyText />}</td>
                    <td className="whitespace-nowrap px-4 py-3">{formatDate(u.createdAt)}</td>
                    <td className="px-4 py-3"><AccountStatusBadge user={u} /></td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <ViewLink user={u} />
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
                  <AccountStatusBadge user={u} />
                </div>
                <dl className="mt-3 grid grid-cols-[6rem_1fr] gap-x-2 gap-y-1 text-sm">
                  <dt className="text-slate-500">Email</dt>
                  <dd className="truncate">{u.email || <EmptyText />}</dd>
                  <dt className="text-slate-500">Ngày đăng ký</dt>
                  <dd>{formatDate(u.createdAt)}</dd>
                </dl>
                <div className="mt-3 flex justify-end gap-1 border-t border-slate-100 pt-3">
                  <ViewLink user={u} />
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
