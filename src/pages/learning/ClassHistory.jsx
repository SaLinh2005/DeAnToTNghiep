// Quá trình học của 1 học sinh (1 hồ sơ) trong 1 lớp, xem theo tháng.
// Dùng cho "Lớp tôi học" (học sinh) và "Quá trình học tập" (phụ huynh). Chỉ xem.
// Chỉ hiện điểm danh / nhận xét của CHÍNH học sinh đó, không hiện của bạn khác.
import { useState } from 'react'
import { MessageSquareText } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { todayISO } from '../../utils/format'
import { monthRange, addMonths, formatMonth } from '../../utils/dates'
import { listClassSessions, getAttendanceMap, getComment, attendanceOption, ATTENDANCE_OPTIONS, getSessionNumbers } from '../../utils/sessions'
import Badge from '../../components/common/Badge'
import PeriodNav from '../sessions/PeriodNav'
import SessionList from '../sessions/SessionList'

// Trạng thái điểm danh của 1 học sinh ở 1 buổi
export function StudentAttendanceBadge({ db, session, profileId }) {
  if (session.status === 'cancelled') return null
  const status = getAttendanceMap(db, session.id)[profileId]
  if (status) {
    const option = attendanceOption(status)
    return <Badge color={option.color}>{option.label}</Badge>
  }
  return session.date <= todayISO() ? (
    <span className="text-xs text-slate-400">Chưa điểm danh</span>
  ) : (
    <span className="text-xs text-slate-400">Sắp tới</span>
  )
}

export default function ClassHistory({ classItem, profile, sessionLink }) {
  const { db } = useData()
  const [month, setMonth] = useState(() => monthRange(todayISO()).from)
  const { from, to } = monthRange(month)
  const sessions = listClassSessions(db, classItem, from, to).reverse() // mới nhất lên trước
  const numbers = getSessionNumbers(db, classItem, to)

  // Tổng hợp điểm danh trong tháng
  const counts = ATTENDANCE_OPTIONS.map((o) => ({
    ...o,
    count: sessions.filter((s) => getAttendanceMap(db, s.id)[profile.id] === o.value).length,
  }))

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <PeriodNav
          label={formatMonth(month)}
          onPrev={() => setMonth(addMonths(month, -1))}
          onNext={() => setMonth(addMonths(month, 1))}
          onToday={() => setMonth(monthRange(todayISO()).from)}
          todayLabel="Tháng này"
        />
        <div className="flex flex-wrap gap-2">
          {counts.map((c) => (
            <Badge key={c.value} color={c.color}>{c.label}: {c.count}</Badge>
          ))}
        </div>
      </div>

      <SessionList
        sessions={sessions}
        classes={[classItem]}
        showClass={false}
        numbers={numbers}
        linkTo={sessionLink}
        emptyText="Tháng này không có buổi học nào."
        renderExtra={(session) => (
          <div className="flex items-center gap-2 sm:justify-end">
            {getComment(db, session.id, profile.id)?.content && (
              <span className="inline-flex items-center gap-1 text-xs text-brand-700">
                <MessageSquareText size={14} /> Có nhận xét
              </span>
            )}
            <StudentAttendanceBadge db={db} session={session} profileId={profile.id} />
          </div>
        )}
      />
    </div>
  )
}
