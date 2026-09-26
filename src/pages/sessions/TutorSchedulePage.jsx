// UC6 – 6.1 Xem lịch dạy (/day-hoc/lich): lịch dạy tổng hợp các lớp theo tuần.
// Có buổi theo lịch cố định, buổi đã dời, buổi đã hủy, buổi học bù.
// Nút "Thêm buổi học bù" (UC6 – 6.4). Dời / hủy làm ở trang chi tiết buổi.
// (Lịch cố định thiết lập trong form Lớp học, không thiết lập ở đây.)
import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { todayISO } from '../../utils/format'
import { addDays, startOfWeek, formatShortDate } from '../../utils/dates'
import { listSessionsForClasses } from '../../utils/sessions'
import { getTutorClasses } from '../../utils/classes'
import PageHeader from '../../components/common/PageHeader'
import Button from '../../components/common/Button'
import Select from '../../components/common/Select'
import PeriodNav from './PeriodNav'
import SessionList from './SessionList'
import SessionTimeModal from './SessionTimeModal'

export default function TutorSchedulePage() {
  const { db } = useData()
  const { currentUser } = useAuth()
  const [weekStart, setWeekStart] = useState(() => startOfWeek(todayISO()))
  const [classFilter, setClassFilter] = useState('all')
  const [makeupOpen, setMakeupOpen] = useState(false)

  const myClasses = getTutorClasses(db, currentUser.id)
  const activeClasses = myClasses.filter((c) => c.status === 'active')
  const shownClasses = classFilter === 'all' ? myClasses : myClasses.filter((c) => c.id === classFilter)
  const weekEnd = addDays(weekStart, 6)
  const sessions = listSessionsForClasses(db, shownClasses, weekStart, weekEnd)

  return (
    <>
      <PageHeader
        title="Lịch dạy"
        description="Lịch dạy tổng hợp các lớp. Bấm vào buổi học để điểm danh, dời hoặc hủy buổi."
        actions={
          activeClasses.length > 0 && (
            <Button onClick={() => setMakeupOpen(true)}>
              <Plus size={16} /> Thêm buổi học bù
            </Button>
          )
        }
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <PeriodNav
          label={`${formatShortDate(weekStart)} – ${formatShortDate(weekEnd)}/${weekEnd.slice(0, 4)}`}
          onPrev={() => setWeekStart(addDays(weekStart, -7))}
          onNext={() => setWeekStart(addDays(weekStart, 7))}
          onToday={() => setWeekStart(startOfWeek(todayISO()))}
          todayLabel="Tuần này"
        />
        <Select value={classFilter} onChange={(e) => setClassFilter(e.target.value)} className="sm:w-64" aria-label="Lọc theo lớp">
          <option value="all">Tất cả lớp</option>
          {myClasses.map((c) => (
            <option key={c.id} value={c.id}>{c.name}{c.status === 'ended' ? ' (đã kết thúc)' : ''}</option>
          ))}
        </Select>
      </div>

      <SessionList
        sessions={sessions}
        classes={myClasses}
        linkTo={(s) => `/day-hoc/buoi/${s.id}`}
        emptyText="Tuần này không có buổi dạy nào."
      />

      {makeupOpen && (
        <SessionTimeModal mode="makeup" classOptions={activeClasses} onClose={() => setMakeupOpen(false)} />
      )}
    </>
  )
}
