// UC5 – Quản lý thông tin học sinh: Danh sách hồ sơ học sinh (/day-hoc/hoc-sinh)
// Gia sư chỉ thấy hồ sơ của mình. Tìm theo họ tên, SĐT; lọc theo lớp.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, Users, SearchX } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { normalizeText } from '../../utils/format'
import { getTutorClasses, findPendingJoinInvitation } from '../../utils/classes'
import PageHeader from '../../components/common/PageHeader'
import { LinkButton } from '../../components/common/Button'
import EmptyState from '../../components/common/EmptyState'
import TextInput from '../../components/common/TextInput'
import Select from '../../components/common/Select'
import Badge from '../../components/common/Badge'
import { EmptyText } from '../../components/common/InfoRow'

// Badge tài khoản của hồ sơ
export function ProfileAccountBadge({ db, profile }) {
  if (profile.userId) return <Badge color="green">Đã liên kết</Badge>
  if (findPendingJoinInvitation(db, profile.id)) return <Badge color="yellow">Đã mời, chờ xác nhận</Badge>
  return <Badge color="gray">Chưa liên kết</Badge>
}

export default function StudentListPage() {
  const { db } = useData()
  const { currentUser } = useAuth()
  const [search, setSearch] = useState('')
  const [classFilter, setClassFilter] = useState('all')

  const myClasses = getTutorClasses(db, currentUser.id)
  const myProfiles = db.studentProfiles.filter((p) => p.tutorId === currentUser.id)

  // Thông tin thêm cho từng hồ sơ
  const rows = myProfiles.map((profile) => {
    const activeMembers = db.classMembers.filter((m) => m.studentId === profile.id && m.status === 'active')
    // Các lớp ĐANG HỌC: học sinh chưa bị gỡ và lớp chưa kết thúc
    const learningClasses = myClasses.filter(
      (c) => c.status === 'active' && activeMembers.some((m) => m.classId === c.id)
    )
    const parentCount = db.parentLinks.filter((l) => l.studentId === profile.id).length
    const allClassIds = db.classMembers.filter((m) => m.studentId === profile.id).map((m) => m.classId)
    return { profile, learningClasses, parentCount, allClassIds }
  })

  // Lọc theo từ khóa (họ tên, SĐT học sinh, SĐT phụ huynh) và theo lớp
  const keyword = normalizeText(search)
  const filtered = rows.filter(({ profile, allClassIds }) => {
    const matchKeyword =
      !keyword ||
      [profile.fullName, profile.phone, profile.parentPhone].some((f) => normalizeText(f).includes(keyword))
    const matchClass = classFilter === 'all' || allClassIds.includes(classFilter)
    return matchKeyword && matchClass
  })

  const addButton = (
    <LinkButton to="/day-hoc/hoc-sinh/moi">
      <Plus size={16} /> Thêm hồ sơ
    </LinkButton>
  )

  return (
    <>
      <PageHeader title="Học sinh" description="Hồ sơ học sinh của bạn." actions={addButton} />

      {myProfiles.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Chưa có hồ sơ học sinh"
          description="Thêm hồ sơ học sinh để đưa vào lớp, điểm danh và tính học phí."
          action={addButton}
        />
      ) : (
        <>
          {/* ----- Tìm kiếm + lọc ----- */}
          <div className="mb-4 flex flex-col gap-3 sm:flex-row">
            <div className="relative sm:w-80">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <TextInput
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm theo họ tên, số điện thoại"
                className="pl-9"
                aria-label="Tìm học sinh"
              />
            </div>
            <Select value={classFilter} onChange={(e) => setClassFilter(e.target.value)} className="sm:w-64" aria-label="Lọc theo lớp">
              <option value="all">Tất cả lớp</option>
              {myClasses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}{c.status === 'ended' ? ' (đã kết thúc)' : ''}
                </option>
              ))}
            </Select>
          </div>

          {filtered.length === 0 ? (
            <EmptyState icon={SearchX} title="Không tìm thấy học sinh phù hợp" description="Thử đổi từ khóa hoặc bộ lọc lớp." />
          ) : (
            <>
              {/* ----- MÁY TÍNH: bảng ----- */}
              <div className="hidden overflow-x-auto rounded-xl border border-slate-200 bg-white md:block">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Họ tên</th>
                      <th className="px-4 py-3">Lớp/khối</th>
                      <th className="px-4 py-3">Các lớp đang học</th>
                      <th className="px-4 py-3">Tài khoản</th>
                      <th className="px-4 py-3 text-center">Phụ huynh đã liên kết</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filtered.map(({ profile, learningClasses, parentCount }) => (
                      <tr key={profile.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3">
                          <Link to={`/day-hoc/hoc-sinh/${profile.id}`} className="font-medium text-brand-700 hover:underline">
                            {profile.fullName}
                          </Link>
                        </td>
                        <td className="px-4 py-3">{profile.grade || <EmptyText />}</td>
                        <td className="px-4 py-3">
                          {learningClasses.length > 0 ? learningClasses.map((c) => c.name).join(', ') : <span className="text-slate-400">Không có</span>}
                        </td>
                        <td className="px-4 py-3"><ProfileAccountBadge db={db} profile={profile} /></td>
                        <td className="px-4 py-3 text-center">{parentCount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* ----- ĐIỆN THOẠI: thẻ ----- */}
              <ul className="space-y-3 md:hidden">
                {filtered.map(({ profile, learningClasses, parentCount }) => (
                  <li key={profile.id}>
                    <Link to={`/day-hoc/hoc-sinh/${profile.id}`} className="block rounded-xl border border-slate-200 bg-white p-4 hover:border-brand-200">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate font-semibold">{profile.fullName}</p>
                          <p className="text-sm text-slate-500">{profile.grade || 'Chưa cập nhật lớp/khối'}</p>
                        </div>
                        <ProfileAccountBadge db={db} profile={profile} />
                      </div>
                      <p className="mt-2 text-sm">
                        <span className="text-slate-500">Đang học: </span>
                        {learningClasses.length > 0 ? learningClasses.map((c) => c.name).join(', ') : 'Không có'}
                      </p>
                      <p className="text-sm">
                        <span className="text-slate-500">Phụ huynh đã liên kết: </span>{parentCount}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </>
  )
}
