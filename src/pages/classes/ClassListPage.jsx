// UC4 – Quản lý lớp học: Danh sách lớp (/day-hoc/lop)
// 2 tab: Đang dạy / Đã kết thúc. Tìm theo tên lớp, môn.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, School, SearchX, CalendarDays, Users, Wallet } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { normalizeText, formatSchedule, formatFee } from '../../utils/format'
import { getTutorClasses, countActiveMembers } from '../../utils/classes'
import PageHeader from '../../components/common/PageHeader'
import { LinkButton } from '../../components/common/Button'
import EmptyState from '../../components/common/EmptyState'
import TextInput from '../../components/common/TextInput'
import Tabs from '../../components/common/Tabs'

export default function ClassListPage() {
  const { db } = useData()
  const { currentUser } = useAuth()
  const [tab, setTab] = useState('active')
  const [search, setSearch] = useState('')

  const myClasses = getTutorClasses(db, currentUser.id)
  const keyword = normalizeText(search)
  const shown = myClasses.filter(
    (c) =>
      c.status === tab &&
      (!keyword || normalizeText(c.name).includes(keyword) || normalizeText(c.subject || '').includes(keyword))
  )

  const createButton = (
    <LinkButton to="/tao-lop">
      <Plus size={16} /> Tạo lớp
    </LinkButton>
  )

  return (
    <>
      <PageHeader title="Lớp tôi dạy" description="Quản lý các lớp bạn đã tạo." actions={createButton} />

      <Tabs
        className="mb-4"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: 'active', label: 'Đang dạy', count: myClasses.filter((c) => c.status === 'active').length },
          { value: 'ended', label: 'Đã kết thúc', count: myClasses.filter((c) => c.status === 'ended').length },
        ]}
      />

      <div className="relative mb-4 sm:w-80">
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <TextInput
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm theo tên lớp, môn"
          className="pl-9"
          aria-label="Tìm lớp"
        />
      </div>

      {shown.length === 0 ? (
        keyword ? (
          <EmptyState icon={SearchX} title="Không tìm thấy lớp phù hợp" description="Thử đổi từ khóa tìm kiếm." />
        ) : (
          <EmptyState
            icon={School}
            title={tab === 'active' ? 'Chưa có lớp đang dạy' : 'Chưa có lớp đã kết thúc'}
            description={tab === 'active' ? 'Tạo lớp để bắt đầu quản lý học sinh, lịch dạy và học phí.' : undefined}
            action={tab === 'active' ? createButton : undefined}
          />
        )
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((c) => (
            <li key={c.id}>
              <Link
                to={`/day-hoc/lop/${c.id}`}
                className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 transition-shadow hover:border-brand-200 hover:shadow-md"
              >
                {c.subject && <p className="text-xs font-medium text-brand-600">{c.subject}</p>}
                <h2 className="mt-1 font-semibold">{c.name}</h2>
                <div className="mt-4 space-y-2 text-sm text-slate-600">
                  <p className="flex items-start gap-2">
                    <CalendarDays size={16} className="mt-0.5 shrink-0 text-slate-400" />
                    {formatSchedule(c.schedule)}
                  </p>
                  <p className="flex items-center gap-2">
                    <Users size={16} className="shrink-0 text-slate-400" />
                    {countActiveMembers(db, c.id)} học sinh
                  </p>
                  <p className="flex items-center gap-2">
                    <Wallet size={16} className="shrink-0 text-slate-400" />
                    {formatFee(c.feeType, c.feeAmount)}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
