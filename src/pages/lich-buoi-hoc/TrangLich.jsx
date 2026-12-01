// UC15 – Xem lịch (/lich): 1 lịch tuần chung cho mọi vai trò của tài khoản (gộp lịch dạy, lịch học, lịch của con).
// - Mỗi vai trò 1 màu: Lịch dạy (xanh lá), Lịch học (xanh dương), Lịch của từng con (cam / hồng...).
// - Bộ lọc ô tick: chỉ hiện ô của vai trò tài khoản đang có (đã dạy / đã học / đã liên kết con); nhớ lựa chọn trên máy.
// - 30/10/2026: bỏ dòng mô tả dưới tiêu đề "Lịch".
// - Máy tính (>= 768px): lưới giờ giống Google Calendar (WeekCalendar); điện thoại: danh sách theo ngày (SessionList).
// - 15/10/2026: thêm xem theo THÁNG (nút "Tuần" / "Tháng"): máy tính là lưới tháng (MonthCalendar), điện thoại là danh sách cả tháng;
//   bấm số ngày trên lưới tháng -> chuyển về lịch tuần chứa ngày đó.
// - Bấm 1 ca: ca dạy -> Chi tiết buổi học (điểm danh, dời / hủy – UC6 6.1); ca học / ca của con -> xem chi tiết (chỉ xem).
// - Người có dạy: nút "Thêm buổi học" (UC6 – 6.2). Lịch cố định thiết lập ở form Lớp học, không ở đây.
import { useState } from 'react'
import { Plus, CalendarDays } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { todayISO } from '../../utils/format'
import { addDays, startOfWeek, formatShortDate, monthRange, addMonths, formatMonth } from '../../utils/dates'
import { listSessionsForClasses, getSessionNumbers, sortSessions } from '../../utils/sessions'
import { getTutorClasses } from '../../utils/classes'
import { getMyMemberships, getChildren, getMembershipsOfProfiles } from '../../utils/relations'
import PageHeader from '../../components/common/PageHeader'
import Button from '../../components/common/Button'
import Select from '../../components/common/Select'
import EmptyState from '../../components/common/EmptyState'
import PeriodNav from './ChuyenKy'
import SessionList from './DanhSachBuoiHoc'
import WeekCalendar from './LichTuan'
import MonthCalendar, { monthGridRange } from './LichThang'
import SessionTimeModal from './HopDoiThemLich'
import { StudentAttendanceBadge } from '../hoc-tap/LichSuHocLop'

// Màu theo vai trò
const TEACH_COLOR = 'border-brand-500 bg-brand-50 text-brand-800'
const LEARN_COLOR = 'border-sky-500 bg-sky-50 text-sky-800'
const CHILD_COLORS = [
  'border-amber-500 bg-amber-50 text-amber-900',
  'border-rose-500 bg-rose-50 text-rose-800',
  'border-violet-500 bg-violet-50 text-violet-800',
  'border-orange-600 bg-orange-100 text-orange-900',
]

// Bộ lọc lưu trên máy (localStorage) – lỗi đọc / ghi thì bỏ qua
const FILTER_KEY = 'sogiasu_schedule_filter'
function loadHidden() {
  try {
    return JSON.parse(localStorage.getItem(FILTER_KEY)) || []
  } catch (error) {
    return []
  }
}
function saveHidden(hidden) {
  try {
    localStorage.setItem(FILTER_KEY, JSON.stringify(hidden))
  } catch (error) {
    // không lưu được thì thôi
  }
}

export default function SchedulePage() {
  const { db } = useData()
  const { currentUser } = useAuth()
  const [view, setView] = useState('week') // 'week' (tuần) | 'month' (tháng)
  const [weekStart, setWeekStart] = useState(() => startOfWeek(todayISO()))
  const [month, setMonth] = useState(() => monthRange(todayISO()).from) // ngày đầu tháng đang xem
  const [classFilter, setClassFilter] = useState('all') // lọc lớp dạy
  const [hidden, setHidden] = useState(loadHidden) // các lịch đang tắt: ['teach', 'learn', 'child-<key>']
  const [makeupOpen, setMakeupOpen] = useState(false)
  const weekEnd = addDays(weekStart, 6)
  // Khoảng ngày cần lấy buổi học: cả tuần, hoặc cả lưới tháng (gồm vài ngày của tháng trước / sau)
  const range = view === 'week' ? { start: weekStart, end: weekEnd } : monthGridRange(month)

  // ----- Các "lịch" tài khoản đang có (mỗi lịch 1 ô tick) -----
  const myClasses = getTutorClasses(db, currentUser.id)
  const activeClasses = myClasses.filter((c) => c.status === 'active')
  const myMemberships = getMyMemberships(db, currentUser.id)
  const children = getChildren(db, currentUser.id)

  const calendars = []
  if (myClasses.length > 0) calendars.push({ key: 'teach', label: 'Lịch dạy', color: TEACH_COLOR })
  if (myMemberships.length > 0) calendars.push({ key: 'learn', label: 'Lịch học', color: LEARN_COLOR })
  children.forEach((child, index) => {
    calendars.push({
      key: `child-${child.key}`,
      label: `Lịch của ${child.fullName}`,
      color: CHILD_COLORS[index % CHILD_COLORS.length],
      child,
    })
  })
  const isOn = (key) => !hidden.includes(key)

  function toggle(key) {
    const next = isOn(key) ? [...hidden, key] : hidden.filter((k) => k !== key)
    setHidden(next)
    saveHidden(next)
  }

  // ----- Gom các ca trong tuần thành 1 danh sách, mỗi ca gắn màu / tên / đường dẫn riêng -----
  let items = []
  let numbers = {}

  if (myClasses.length > 0 && isOn('teach')) {
    const shown = classFilter === 'all' ? myClasses : myClasses.filter((c) => c.id === classFilter)
    shown.forEach((c) => {
      numbers = { ...numbers, ...getSessionNumbers(db, c, range.end) }
    })
    listSessionsForClasses(db, shown, range.start, range.end).forEach((s) => {
      const classItem = myClasses.find((c) => c.id === s.classId)
      items.push({
        ...s,
        _key: `teach-${s.id}`,
        _title: classItem?.name,
        _color: TEACH_COLOR,
        _link: `/day-hoc/buoi/${s.id}`,
      })
    })
  }

  // Ca học của chính mình / của con: lấy theo các lớp mà hồ sơ đang học
  function addLearning(memberships, calendarKey, color, makeLink, prefix) {
    const classes = memberships.map((m) => m.classItem)
    listSessionsForClasses(db, classes, range.start, range.end).forEach((s) => {
      const membership = memberships.find((m) => m.classItem.id === s.classId)
      items.push({
        ...s,
        _key: `${calendarKey}-${s.id}`,
        _title: `${prefix}${membership.classItem.name}`,
        _color: color,
        _link: makeLink(s),
        _profileId: membership.profile.id,
      })
    })
  }
  if (myMemberships.length > 0 && isOn('learn')) {
    addLearning(myMemberships, 'learn', LEARN_COLOR, (s) => `/hoc-tap/buoi/${s.id}`, '')
  }
  calendars
    .filter((cal) => cal.child && isOn(cal.key))
    .forEach((cal) => {
      const memberships = getMembershipsOfProfiles(db, cal.child.profiles)
      addLearning(memberships, cal.key, cal.color, (s) => `/con/buoi/${s.id}?con=${cal.child.key}`, `${cal.child.fullName} · `)
    })
  items = sortSessions(items)

  // Tài khoản chưa có lịch nào (chưa dạy, chưa học, chưa liên kết con)
  if (calendars.length === 0) {
    return (
      <>
        <PageHeader title="Lịch" />
        <EmptyState
          icon={CalendarDays}
          title="Bạn chưa có lịch nào"
          description="Tạo lớp để có lịch dạy, hoặc nhờ gia sư gửi link liên kết để xem lịch học của bạn / của con."
        />
      </>
    )
  }

  const emptyText = view === 'week' ? 'Tuần này không có buổi nào.' : 'Tháng này không có buổi nào.'
  // Danh sách trên điện thoại khi xem tháng: chỉ các buổi trong tháng (bỏ ngày của tháng trước / sau)
  const { from: monthFrom, to: monthTo } = monthRange(month)
  const listItems = view === 'week' ? items : items.filter((x) => x.date >= monthFrom && x.date <= monthTo)

  // Bấm 1 ngày trên lịch tháng -> xem tuần chứa ngày đó
  function pickDay(date) {
    setWeekStart(startOfWeek(date))
    setView('week')
  }

  // Đổi Tuần / Tháng: giữ khoảng thời gian đang xem
  function changeView(next) {
    if (next === 'month') setMonth(monthRange(weekStart).from)
    else setWeekStart(startOfWeek(month.slice(0, 7) === todayISO().slice(0, 7) ? todayISO() : month))
    setView(next)
  }

  return (
    <>
      <PageHeader
        title="Lịch"
        actions={
          activeClasses.length > 0 && (
            <Button onClick={() => setMakeupOpen(true)}>
              <Plus size={16} /> Thêm buổi học
            </Button>
          )
        }
      />

      {/* ----- Bộ lọc: bật / tắt từng lịch (kèm màu) ----- */}
      <div className="mb-3 flex flex-wrap gap-x-4 gap-y-2">
        {calendars.map((cal) => (
          <label key={cal.key} className="flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={isOn(cal.key)}
              onChange={() => toggle(cal.key)}
              className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
            <span className={`h-3 w-3 rounded-sm border-l-4 ${cal.color}`} />
            {cal.label}
          </label>
        ))}
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          {/* Chọn kiểu xem: Tuần / Tháng */}
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5" role="group" aria-label="Kiểu xem lịch">
            {[
              { value: 'week', label: 'Tuần' },
              { value: 'month', label: 'Tháng' },
            ].map((v) => (
              <button
                key={v.value}
                type="button"
                onClick={() => changeView(v.value)}
                aria-pressed={view === v.value}
                className={`rounded-md px-3 py-1.5 text-sm font-medium ${view === v.value ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-50'}`}
              >
                {v.label}
              </button>
            ))}
          </div>
          {view === 'week' ? (
            <PeriodNav
              label={`${formatShortDate(weekStart)} – ${formatShortDate(weekEnd)}/${weekEnd.slice(0, 4)}`}
              onPrev={() => setWeekStart(addDays(weekStart, -7))}
              onNext={() => setWeekStart(addDays(weekStart, 7))}
              onToday={() => setWeekStart(startOfWeek(todayISO()))}
              todayLabel="Tuần này"
            />
          ) : (
            <PeriodNav
              label={formatMonth(month)}
              onPrev={() => setMonth(addMonths(month, -1))}
              onNext={() => setMonth(addMonths(month, 1))}
              onToday={() => setMonth(monthRange(todayISO()).from)}
              todayLabel="Tháng này"
            />
          )}
        </div>
        {/* Lọc lớp dạy (chỉ khi đang xem Lịch dạy) */}
        {myClasses.length > 0 && isOn('teach') && (
          <Select value={classFilter} onChange={(e) => setClassFilter(e.target.value)} className="sm:w-64" aria-label="Lọc lớp dạy">
            <option value="all">Tất cả lớp dạy</option>
            {myClasses.map((c) => (
              <option key={c.id} value={c.id}>{c.name}{c.status === 'ended' ? ' (đã kết thúc)' : ''}</option>
            ))}
          </Select>
        )}
      </div>

      {/* Máy tính: lưới tuần hoặc lưới tháng */}
      <div className="hidden md:block">
        {view === 'week' ? (
          <WeekCalendar weekStart={weekStart} sessions={items} classes={myClasses} numbers={numbers} linkTo={(s) => s._link} />
        ) : (
          <MonthCalendar month={month} sessions={items} classes={myClasses} linkTo={(s) => s._link} onPickDay={pickDay} />
        )}
        {listItems.length === 0 && <p className="mt-3 text-center text-sm text-slate-500">{emptyText}</p>}
      </div>

      {/* Điện thoại: danh sách theo ngày */}
      <div className="md:hidden">
        <SessionList
          sessions={listItems}
          classes={myClasses}
          numbers={numbers}
          linkTo={(s) => s._link}
          emptyText={emptyText}
          renderExtra={(s) => (s._profileId ? <StudentAttendanceBadge db={db} session={s} profileId={s._profileId} /> : null)}
        />
      </div>

      {makeupOpen && (
        <SessionTimeModal mode="makeup" classOptions={activeClasses} onClose={() => setMakeupOpen(false)} />
      )}
    </>
  )
}
