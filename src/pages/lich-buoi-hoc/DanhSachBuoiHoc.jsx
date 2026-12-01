// Danh sách buổi học, nhóm theo ngày (dùng cho lịch dạy, lịch học, tab Buổi học của lớp...)
// Props:
//   sessions   : danh sách buổi (đã sắp xếp)
//   classes    : danh sách lớp để lấy tên lớp
//   linkTo     : hàm (session) => đường dẫn trang chi tiết buổi
//   showClass  : có hiện tên lớp không (lịch tổng hợp nhiều lớp)
//   renderExtra: hàm (session) => nội dung thêm bên phải (vd trạng thái điểm danh)
//   numbers    : { [sessionId]: số buổi } để hiện "Buổi 5" (không bắt buộc)
//   emptyText  : câu hiện khi không có buổi nào
// Lịch chung (UC15): mỗi buổi có thể có _key, _title (tên hiển thị), _color (chấm màu theo vai trò).
import { Link } from 'react-router-dom'
import { CalendarX2 } from 'lucide-react'
import { todayISO } from '../../utils/format'
import { formatDayDate } from '../../utils/dates'
import { sessionBadges } from '../../utils/sessions'
import Badge from '../../components/common/Badge'
import EmptyState from '../../components/common/EmptyState'

export default function SessionList({ sessions, classes, linkTo, showClass = true, renderExtra, numbers = {}, emptyText = 'Không có buổi học nào.' }) {
  if (sessions.length === 0) {
    return <EmptyState icon={CalendarX2} title={emptyText} />
  }

  const today = todayISO()
  // Nhóm theo ngày: [{ date, items: [...] }]
  const groups = []
  sessions.forEach((s) => {
    const group = groups.find((g) => g.date === s.date)
    if (group) group.items.push(s)
    else groups.push({ date: s.date, items: [s] })
  })

  return (
    <div className="space-y-4">
      {groups.map((group) => (
        <section key={group.date}>
          <h3 className={`mb-2 text-sm font-semibold ${group.date === today ? 'text-brand-700' : 'text-slate-600'}`}>
            {formatDayDate(group.date)}
            {group.date === today && <span className="ml-2 rounded-full bg-brand-100 px-2 py-0.5 text-xs">Hôm nay</span>}
          </h3>
          <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
            {group.items.map((session) => {
              const classItem = classes.find((c) => c.id === session.classId)
              const title = session._title || classItem?.name
              const cancelled = session.status === 'cancelled'
              return (
                <li key={session._key || session.id}>
                  <Link
                    to={linkTo(session)}
                    className="flex flex-col gap-2 px-4 py-3 hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      {session._color && <span className={`mt-1 h-3 w-3 shrink-0 rounded-sm border-l-4 ${session._color}`} />}
                      <span className={`w-24 shrink-0 text-sm font-semibold ${cancelled ? 'text-slate-400 line-through' : ''}`}>
                        {session.start}-{session.end}
                      </span>
                      <div className="min-w-0">
                        {(showClass || numbers[session.id]) && (
                          <p className={`truncate text-sm font-medium ${cancelled ? 'text-slate-400' : ''}`}>
                            {[showClass ? title : null, numbers[session.id] ? `Buổi ${numbers[session.id]}` : null]
                              .filter(Boolean)
                              .join(' · ')}
                          </p>
                        )}
                        <div className="mt-0.5 flex flex-wrap gap-1">
                          {sessionBadges(session).map((b) => (
                            <Badge key={b.label} color={b.color}>{b.label}</Badge>
                          ))}
                          {session.note && <span className="text-xs text-slate-500">Lý do: {session.note}</span>}
                        </div>
                      </div>
                    </div>
                    {renderExtra && <div className="shrink-0 sm:text-right">{renderExtra(session)}</div>}
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}
