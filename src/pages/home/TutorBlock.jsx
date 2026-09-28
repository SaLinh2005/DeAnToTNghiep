// Trang chủ – khối "Dạy học" (GĐ4): lịch dạy hôm nay, việc cần làm, tóm tắt tháng này.
// Số liệu lấy từ utils/dashboard.js (dùng chung hàm tính của các trang chi tiết).
import { Link } from 'react-router-dom'
import { CalendarCheck2, ClipboardCheck, Lock, Wallet } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { formatMoney } from '../../utils/format'
import { formatSessionTime, sessionBadges } from '../../utils/sessions'
import { monthLabel } from '../../utils/fee'
import { tutorDashboard } from '../../utils/dashboard'
import Card from '../../components/common/Card'
import Badge from '../../components/common/Badge'
import { LinkButton } from '../../components/common/Button'
import { SectionTitle, MiniStats, EmptyLine, formatRate } from './HomeParts'

const SHOW_MAX = 3 // số dòng chi tiết tối đa dưới mỗi mục việc cần làm

// 1 mục "Việc cần làm": biểu tượng, tiêu đề + số, vài dòng chi tiết có link
function TodoItem({ icon: Icon, title, count, extra, rows }) {
  return (
    <li className="py-3">
      <p className="flex items-center gap-2 text-sm font-medium">
        <Icon size={16} className="shrink-0 text-amber-600" />
        {title}: <span className="text-amber-700">{count}</span>
        {extra && <span className="font-normal text-slate-500">{extra}</span>}
      </p>
      <ul className="mt-1 space-y-0.5 pl-6 text-sm">
        {rows.slice(0, SHOW_MAX).map((r) => (
          <li key={r.key}>
            <Link to={r.to} className="text-brand-700 hover:underline">{r.label}</Link>
          </li>
        ))}
        {rows.length > SHOW_MAX && <li className="text-xs text-slate-500">... và {rows.length - SHOW_MAX} mục khác</li>}
      </ul>
    </li>
  )
}

export default function TutorBlock() {
  const { db } = useData()
  const { currentUser } = useAuth()
  const d = tutorDashboard(db, currentUser.id)
  const hasTodo = d.unmarkedSessions.length + d.pendingCount + d.unclosedClasses.length + d.debtorCount > 0

  return (
    <section>
      <SectionTitle>Dạy học</SectionTitle>
      <div className="grid gap-4 lg:grid-cols-2">
        {/* ----- Lịch dạy hôm nay ----- */}
        <Card title="Lịch dạy hôm nay" actions={<Link to="/day-hoc/lich" className="text-sm text-brand-700 hover:underline">Lịch dạy</Link>}>
          {d.todaySessions.length === 0 ? (
            <EmptyLine>Hôm nay không có buổi dạy</EmptyLine>
          ) : (
            <ul className="-my-2 divide-y divide-slate-100">
              {d.todaySessions.map(({ session, classItem, attended, present }) => {
                const cancelled = session.status === 'cancelled'
                const badges = sessionBadges(session)
                return (
                  <li key={session.id} className="flex flex-col gap-2 py-2 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className={`text-sm font-medium ${cancelled ? 'text-slate-400 line-through' : ''}`}>
                        {session.start}-{session.end} · {classItem.name}
                      </p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1 text-xs">
                        {badges.length === 0 ? <Badge color="gray">Bình thường</Badge> : badges.map((b) => <Badge key={b.label} color={b.color}>{b.label}</Badge>)}
                        {!cancelled && (
                          <span className={attended > 0 ? 'text-slate-600' : 'text-amber-700'}>
                            {attended > 0 ? `Đã điểm danh (có mặt ${present}/${attended})` : 'Chưa điểm danh'}
                          </span>
                        )}
                      </div>
                    </div>
                    <LinkButton to={`/day-hoc/buoi/${session.id}`} variant={!cancelled && attended === 0 ? 'primary' : 'secondary'} className="shrink-0 px-3 py-1.5">
                      {!cancelled && attended === 0 ? 'Điểm danh' : 'Xem'}
                    </LinkButton>
                  </li>
                )
              })}
            </ul>
          )}
          <p className="mt-3 text-xs text-slate-500">Ngày mai: {d.tomorrowCount} buổi</p>
        </Card>

        {/* ----- Việc cần làm ----- */}
        <Card title="Việc cần làm">
          {!hasTodo ? (
            <EmptyLine>Không có việc tồn đọng</EmptyLine>
          ) : (
            <ul className="-my-3 divide-y divide-slate-100">
              {d.unmarkedSessions.length > 0 && (
                <TodoItem
                  icon={CalendarCheck2}
                  title="Buổi đã qua chưa điểm danh"
                  count={d.unmarkedSessions.length}
                  rows={d.unmarkedSessions.map(({ session, classItem }) => ({
                    key: session.id,
                    to: `/day-hoc/buoi/${session.id}`,
                    label: `${formatSessionTime(session)} – ${classItem.name}`,
                  }))}
                />
              )}
              {d.pendingCount > 0 && (
                <TodoItem
                  icon={ClipboardCheck}
                  title="Bài nộp chờ chấm"
                  count={d.pendingCount}
                  rows={d.pendingAssignments.map(({ assignment, classItem, pending }) => ({
                    key: assignment.id,
                    to: `/day-hoc/bai-tap/${assignment.id}`,
                    label: `${assignment.title} – ${classItem.name} (${pending} bài)`,
                  }))}
                />
              )}
              {d.unclosedClasses.length > 0 && (
                <TodoItem
                  icon={Lock}
                  title={`Lớp chưa chốt học phí ${monthLabel(d.lastMonth).toLowerCase()}`}
                  count={d.unclosedClasses.length}
                  rows={d.unclosedClasses.map(({ classItem, count }) => ({
                    key: classItem.id,
                    to: `/day-hoc/hoc-phi?thang=${d.lastMonth}&lop=${classItem.id}`,
                    label: `${classItem.name} (${count} học sinh chưa chốt)`,
                  }))}
                />
              )}
              {d.debtorCount > 0 && (
                <TodoItem
                  icon={Wallet}
                  title="Học sinh còn nợ học phí"
                  count={d.debtorCount}
                  extra={` · tổng ${formatMoney(d.debtTotal)}`}
                  rows={d.debtors.map(({ classItem, profile, debt }) => ({
                    key: `${classItem.id}-${profile.id}`,
                    to: `/day-hoc/hoc-phi/${classItem.id}/${profile.id}`,
                    label: `${profile.fullName} – ${classItem.name}: ${formatMoney(debt)}`,
                  }))}
                />
              )}
            </ul>
          )}
        </Card>
      </div>

      {/* ----- Tóm tắt tháng này ----- */}
      <p className="mt-4 mb-2 text-sm font-medium text-slate-600">Tóm tắt tháng này</p>
      <MiniStats
        items={[
          { label: 'Lớp đang dạy', value: d.summary.activeClassCount },
          { label: 'Tổng học sinh', value: d.summary.studentCount },
          { label: 'Tỷ lệ có mặt', value: formatRate(d.summary.attendanceRate) },
          { label: 'Đã thu / Phải thu', value: `${formatMoney(d.summary.paid)} / ${formatMoney(d.summary.total)}` },
        ]}
      />
    </section>
  )
}
