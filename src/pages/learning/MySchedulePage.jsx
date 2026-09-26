// Học tập – Lịch học (/hoc-tap/lich): lịch học theo tuần của các lớp mình đang học
// (có buổi dời / hủy / học bù). Chỉ xem.
import { useState } from 'react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { todayISO } from '../../utils/format'
import { addDays, startOfWeek, formatShortDate } from '../../utils/dates'
import { listSessionsForClasses } from '../../utils/sessions'
import { getMyMemberships } from '../../utils/relations'
import PageHeader from '../../components/common/PageHeader'
import PeriodNav from '../sessions/PeriodNav'
import SessionList from '../sessions/SessionList'
import { StudentAttendanceBadge } from './ClassHistory'

// Lịch theo tuần cho 1 nhóm lớp (dùng chung cho học sinh và phụ huynh)
export function WeekSchedule({ memberships, sessionLink }) {
  const { db } = useData()
  const [weekStart, setWeekStart] = useState(() => startOfWeek(todayISO()))
  const weekEnd = addDays(weekStart, 6)
  const classes = memberships.map((m) => m.classItem)
  const sessions = listSessionsForClasses(db, classes, weekStart, weekEnd)

  return (
    <>
      <div className="mb-4">
        <PeriodNav
          label={`${formatShortDate(weekStart)} – ${formatShortDate(weekEnd)}/${weekEnd.slice(0, 4)}`}
          onPrev={() => setWeekStart(addDays(weekStart, -7))}
          onNext={() => setWeekStart(addDays(weekStart, 7))}
          onToday={() => setWeekStart(startOfWeek(todayISO()))}
          todayLabel="Tuần này"
        />
      </div>
      <SessionList
        sessions={sessions}
        classes={classes}
        linkTo={sessionLink}
        emptyText="Tuần này không có buổi học nào."
        renderExtra={(session) => {
          const membership = memberships.find((m) => m.classItem.id === session.classId)
          return <StudentAttendanceBadge db={db} session={session} profileId={membership.profile.id} />
        }}
      />
    </>
  )
}

export default function MySchedulePage() {
  const { db } = useData()
  const { currentUser } = useAuth()
  const memberships = getMyMemberships(db, currentUser.id)

  return (
    <>
      <PageHeader title="Lịch học" description="Lịch học các lớp của bạn, gồm buổi dời, buổi hủy và buổi học bù." />
      <WeekSchedule memberships={memberships} sessionLink={(s) => `/hoc-tap/buoi/${s.id}`} />
    </>
  )
}
