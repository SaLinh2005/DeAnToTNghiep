// UC6 – 6.1 Xem lịch dạy (/day-hoc/lich): lịch dạy tổng hợp các lớp theo tuần.
// - Máy tính (>= 768px): dạng lưới giờ giống Google Calendar (WeekCalendar)
// - Điện thoại: dạng danh sách theo ngày (SessionList) vì lưới 7 cột quá hẹp
// Có buổi theo lịch cố định, buổi đã dời, buổi đã hủy, buổi học bù.
// Nút "Thêm buổi học bù" (UC6 – 6.4). Dời / hủy làm ở trang chi tiết buổi.
// (Lịch cố định thiết lập trong form Lớp học, không thiết lập ở đây.)
import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { todayISO } from '../../utils/format'
import { addDays, startOfWeek, formatShortDate } from '../../utils/dates'
import { listSessionsForClasses, getSessionNumbers } from '../../utils/sessions'
import { getTutorClasses } from '../../utils/classes'
import PageHeader from '../../components/common/PageHeader'
import Button from '../../components/common/Button'
import Select from '../../components/common/Select'
import PeriodNav from './PeriodNav'
import SessionList from './SessionList'
import WeekCalendar, { classColor } from './WeekCalendar'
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

  // Số buổi ("Buổi 5") của từng buổi trong tuần
  let numbers = {}
  shownClasses.forEach((c) => {
    numbers = { ...numbers, ...getSessionNumbers(db, c, weekEnd) }
  })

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

      {/* Chú thích màu của từng lớp */}
      <div className="mb-3 hidden flex-wrap gap-3 md:flex">
        {shownClasses.map((c) => (
          <span key={c.id} className="flex items-center gap-1.5 text-xs text-slate-600">
            <span className={`h-3 w-3 rounded-sm border-l-4 ${classColor(myClasses, c.id)}`} />
            {c.name}
          </span>
        ))}
      </div>

      {/* Máy tính: lưới tuần */}
      <div className="hidden md:block">
        <WeekCalendar
          weekStart={weekStart}
          sessions={sessions}
          classes={myClasses}
          numbers={numbers}
          linkTo={(s) => `/day-hoc/buoi/${s.id}`}
        />
        {sessions.length === 0 && <p className="mt-3 text-center text-sm text-slate-500">Tuần này không có buổi dạy nào.</p>}
      </div>

      {/* Điện thoại: danh sách theo ngày */}
      <div className="md:hidden">
        <SessionList
          sessions={sessions}
          classes={myClasses}
          numbers={numbers}
          linkTo={(s) => `/day-hoc/buoi/${s.id}`}
          emptyText="Tuần này không có buổi dạy nào."
        />
      </div>

      {makeupOpen && (
        <SessionTimeModal mode="makeup" classOptions={activeClasses} onClose={() => setMakeupOpen(false)} />
      )}
    </>
  )
}
