// Trang chủ – khối "Học tập" (GĐ4): buổi học 7 ngày tới, bài tập cần làm, kết quả mới, học phí còn nợ.
// Số liệu lấy từ utils/dashboard.js (cùng hàm với các trang Học tập).
import { Link } from 'react-router-dom'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { formatMoney } from '../../utils/format'
import { formatSessionTime, sessionBadges } from '../../utils/sessions'
import { getMyMemberships } from '../../utils/relations'
import { formatDue, resultText } from '../../utils/assignments'
import { learningDashboard } from '../../utils/dashboard'
import Card from '../../components/common/Card'
import Badge from '../../components/common/Badge'
import { LinkButton } from '../../components/common/Button'
import { SectionTitle, EmptyLine } from './HomeParts'

export default function LearningBlock() {
  const { db } = useData()
  const { currentUser } = useAuth()
  const d = learningDashboard(db, getMyMemberships(db, currentUser.id))

  return (
    <section>
      <SectionTitle>Học tập</SectionTitle>
      <div className="grid gap-4 lg:grid-cols-2">
        {/* ----- Buổi học sắp tới (7 ngày, tối đa 5) ----- */}
        <Card title="Buổi học sắp tới" actions={<Link to="/hoc-tap/lich" className="text-sm text-brand-700 hover:underline">Lịch học</Link>}>
          {d.upcoming.length === 0 ? (
            <EmptyLine>Không có buổi học nào trong 7 ngày tới.</EmptyLine>
          ) : (
            <ul className="-my-2 divide-y divide-slate-100">
              {d.upcoming.map(({ session, classItem }) => (
                <li key={session.id}>
                  <Link to={`/hoc-tap/buoi/${session.id}`} className="block py-2 hover:bg-slate-50">
                    <p className={`text-sm font-medium ${session.status === 'cancelled' ? 'text-slate-400 line-through' : ''}`}>{formatSessionTime(session)}</p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1 text-xs text-slate-500">
                      <span>{classItem.name}</span>
                      {sessionBadges(session).map((b) => <Badge key={b.label} color={b.color}>{b.label}</Badge>)}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* ----- Bài tập cần làm (hạn gần nhất trước; còn <= 3 ngày tô cảnh báo) ----- */}
        <Card title="Bài tập cần làm" actions={<Link to="/hoc-tap/bai-tap" className="text-sm text-brand-700 hover:underline">Tất cả</Link>}>
          {d.todo.length === 0 ? (
            <EmptyLine>Không có bài tập cần làm.</EmptyLine>
          ) : (
            <ul className="-my-2 divide-y divide-slate-100">
              {d.todo.slice(0, 5).map(({ assignment, classItem, urgent }) => (
                <li key={assignment.id} className={`flex items-center justify-between gap-2 py-2 ${urgent ? '-mx-2 rounded-lg bg-amber-50 px-2' : ''}`}>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{assignment.title}</p>
                    <p className={`text-xs ${urgent ? 'font-medium text-amber-700' : 'text-slate-500'}`}>
                      {classItem.name} · Hạn nộp: {formatDue(assignment)}{urgent ? ' · Sắp hết hạn' : ''}
                    </p>
                  </div>
                  <LinkButton to={`/hoc-tap/bai-tap/${assignment.id}`} className="shrink-0 px-3 py-1.5">Làm bài</LinkButton>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* ----- Kết quả mới: 3 bài được chấm gần nhất ----- */}
        <Card title="Kết quả mới">
          {d.recentResults.length === 0 ? (
            <EmptyLine>Chưa có bài nào được chấm.</EmptyLine>
          ) : (
            <ul className="-my-2 divide-y divide-slate-100">
              {d.recentResults.map(({ assignment, classItem, submission }) => (
                <li key={assignment.id}>
                  <Link to={`/hoc-tap/bai-tap/${assignment.id}`} className="block py-2 hover:bg-slate-50">
                    <div className="flex items-start justify-between gap-2">
                      <p className="min-w-0 truncate text-sm font-medium">{assignment.title}</p>
                      <span className="shrink-0 text-sm font-semibold text-brand-700">{resultText(assignment, submission)}</span>
                    </div>
                    <p className="text-xs text-slate-500">{classItem.name}</p>
                    {submission.comment && <p className="mt-0.5 truncate text-xs text-slate-600">Nhận xét: {submission.comment}</p>}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* ----- Học phí còn nợ ----- */}
        <Card title="Học phí còn nợ">
          <p className={`text-2xl font-semibold ${d.debt > 0 ? 'text-red-600' : 'text-brand-700'}`}>{formatMoney(d.debt)}</p>
          <p className="mt-1 text-xs text-slate-500">Tổng còn nợ các tháng đã chốt.</p>
          <Link to="/hoc-tap/hoc-phi" className="mt-3 inline-block text-sm text-brand-700 hover:underline">Xem Học phí của tôi</Link>
        </Card>
      </div>
    </section>
  )
}
