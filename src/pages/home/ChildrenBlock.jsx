// Trang chủ – khối "Con của tôi" (GĐ4): mỗi con 1 thẻ (các hồ sơ cùng 1 tài khoản gộp thành 1 con – getChildren).
// Link tới các trang Con của tôi đã chọn sẵn đúng con (?con=<key>).
import { Link } from 'react-router-dom'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { formatMoney } from '../../utils/format'
import { formatSessionTime } from '../../utils/sessions'
import { getChildren } from '../../utils/relations'
import { resultText } from '../../utils/assignments'
import { childDashboard } from '../../utils/dashboard'
import Card from '../../components/common/Card'
import { SectionTitle, formatRate } from './HomeParts'

function Row({ label, children }) {
  return (
    <div className="flex items-start justify-between gap-3 py-1.5 text-sm">
      <dt className="text-slate-500">{label}</dt>
      <dd className="text-right font-medium">{children}</dd>
    </div>
  )
}

export default function ChildrenBlock() {
  const { db } = useData()
  const { currentUser } = useAuth()
  const children = getChildren(db, currentUser.id)

  return (
    <section>
      <SectionTitle>Con của tôi</SectionTitle>
      <div className="grid gap-4 lg:grid-cols-2">
        {children.map((child) => {
          const d = childDashboard(db, child)
          const query = `?con=${child.key}`
          return (
            <Card key={child.key} title={child.fullName}>
              {d.classCount === 0 ? (
                <p className="text-sm text-slate-500">Con chưa học lớp nào</p>
              ) : (
                <dl className="-my-1.5 divide-y divide-slate-100">
                  <Row label="Buổi học sắp tới">
                    {d.nextSession ? (
                      <>
                        {formatSessionTime(d.nextSession.session)}
                        <span className="block text-xs font-normal text-slate-500">{d.nextSession.classItem.name}</span>
                      </>
                    ) : (
                      <span className="font-normal text-slate-400">Không có trong 7 ngày tới</span>
                    )}
                  </Row>
                  <Row label="Tỷ lệ có mặt tháng này">{formatRate(d.attendanceRate)}</Row>
                  <Row label="Bài chưa nộp">
                    <span className={d.todoCount > 0 ? 'text-amber-700' : ''}>{d.todoCount}</span>
                  </Row>
                  <Row label="Điểm mới nhất">
                    {d.latestGraded ? (
                      <>
                        {resultText(d.latestGraded.assignment, d.latestGraded.submission)}
                        <span className="block text-xs font-normal text-slate-500">{d.latestGraded.assignment.title}</span>
                      </>
                    ) : (
                      <span className="font-normal text-slate-400">Chưa có</span>
                    )}
                  </Row>
                  <Row label="Học phí còn nợ">
                    <span className={d.debt > 0 ? 'text-red-600' : ''}>{formatMoney(d.debt)}</span>
                  </Row>
                </dl>
              )}
              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-slate-100 pt-3 text-sm">
                <Link to={`/con/lich${query}`} className="text-brand-700 hover:underline">Lịch học</Link>
                <Link to={`/con/qua-trinh${query}`} className="text-brand-700 hover:underline">Quá trình học tập</Link>
                <Link to={`/con/bai-tap${query}`} className="text-brand-700 hover:underline">Bài tập</Link>
                <Link to={`/con/hoc-phi${query}`} className="text-brand-700 hover:underline">Học phí</Link>
              </div>
            </Card>
          )
        })}
      </div>
    </section>
  )
}
