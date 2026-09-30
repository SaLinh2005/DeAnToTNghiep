// Thẻ thông tin lớp cho học sinh / phụ huynh: gia sư, môn, lịch cố định, link học online.
import { Link } from 'react-router-dom'
import { CalendarDays, User, Video } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { formatSchedule } from '../../utils/format'
import Badge from '../../components/common/Badge'

// Nút vào link học online (mở tab mới)
export function OnlineLinkButton({ classItem }) {
  if (!classItem.onlineLink || classItem.status !== 'active') return null
  return (
    <a
      href={classItem.onlineLink}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()}
      className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-700"
    >
      <Video size={16} /> Vào học online
    </a>
  )
}

export default function ClassInfoCard({ classItem, to }) {
  const { db } = useData()
  const tutor = db.users.find((u) => u.id === classItem.tutorId)

  const body = (
    <>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          {classItem.subject && <p className="text-xs font-medium text-brand-600">{classItem.subject}</p>}
          <h2 className="font-semibold">{classItem.name}</h2>
        </div>
        {classItem.status === 'ended' && <Badge color="gray">Đã kết thúc</Badge>}
      </div>
      <div className="mt-3 space-y-1.5 text-sm text-slate-600">
        <p className="flex items-center gap-2">
          <User size={16} className="shrink-0 text-slate-400" /> Gia sư {tutor?.fullName}
        </p>
        <p className="flex items-start gap-2">
          <CalendarDays size={16} className="mt-0.5 shrink-0 text-slate-400" /> {formatSchedule(classItem.schedule)}
        </p>
      </div>
      {classItem.onlineLink && classItem.status === 'active' && (
        <div className="mt-3">
          <OnlineLinkButton classItem={classItem} />
        </div>
      )}
    </>
  )

  if (!to) return <div className="rounded-xl border border-slate-200 bg-white p-5">{body}</div>
  return (
    <Link to={to} className="block h-full rounded-xl border border-slate-200 bg-white p-5 hover:border-brand-200 hover:shadow-md">
      {body}
    </Link>
  )
}
