// Trang chủ – khối "Dạy học" (GĐ4): lịch dạy hôm nay, việc cần làm + BÁO CÁO THỐNG KÊ (25/10/2026 – gộp trang Báo cáo vào Trang chủ:
// bộ lọc Lớp / Học sinh / Khoảng thời gian + 3 tab Chuyên cần, Học phí, Kết quả học tập – pages/bao-cao/TrangBaoCao.jsx, tải bằng React.lazy).
// 31/10/2026: làm lại giao diện cho dễ nhìn: thẻ số có biểu tượng (Lớp đang dạy, Học sinh – 05/11/2026 bỏ Buổi học tuần này, Học phí tháng này),
// Lịch dạy hôm nay dạng dòng thời gian (giờ | vạch màu | tên lớp), "Cần xử lý" mỗi việc 1 dòng có biểu tượng + mũi tên, bấm để đi tới.
// 14/11/2026: 4 thẻ số (KPI): Lớp đang dạy · Học sinh (tổng + đang học) · Học phí còn nợ (các kỳ đã chốt, số học sinh còn nợ)
// · Tỷ lệ có mặt tháng này (thay tab Chuyên cần của báo cáo).
// Số liệu lấy từ utils/dashboard.js (tutorDashboard).
import { lazy, Suspense } from 'react'
import { Link } from 'react-router-dom'
import { CalendarCheck2, ChevronRight, UserCheck, ClipboardCheck, GraduationCap, Lock, Users, Wallet } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { formatMoney } from '../../utils/format'
import { formatSessionTime, sessionBadges } from '../../utils/sessions'
import { tutorDashboard } from '../../utils/dashboard'
import Badge from '../../components/common/Badge'
import Loading from '../../components/common/Loading'
import { EmptyLine } from './ThanhPhanTrangChu'

// Phần Báo cáo thống kê dùng thư viện biểu đồ recharts khá nặng -> chỉ tải khi gia sư vào Trang chủ
const ReportSection = lazy(() => import('../bao-cao/TrangBaoCao'))

// Màu vạch bên trái của từng buổi trong Lịch dạy hôm nay (lần lượt theo thứ tự)
const BAR_COLORS = ['bg-emerald-600', 'bg-sky-600', 'bg-amber-500', 'bg-violet-500']

// Số phút giữa 2 giờ 'HH:mm'
function minutesBetween(start, end) {
  const [h1, m1] = start.split(':').map(Number)
  const [h2, m2] = end.split(':').map(Number)
  return h2 * 60 + m2 - (h1 * 60 + m1)
}

// Khung trắng bo góc (giống ảnh mẫu): tiêu đề, dòng mô tả nhỏ, nút bên phải
function Panel({ title, subtitle, actions, children }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold">{title}</h2>
          {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
        </div>
        {actions}
      </div>
      {children}
    </section>
  )
}

// 1 thẻ số: chữ nhỏ + số to bên trái, ô biểu tượng có màu bên phải, dòng phụ nhỏ (không bắt buộc) bên dưới
function StatCard({ label, value, icon: Icon, color, sub, valueClass = '' }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm text-slate-500">{label}</p>
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${color}`}>
          <Icon size={20} />
        </span>
      </div>
      <p className={`mt-1 text-2xl font-bold sm:text-3xl ${valueClass}`}>{value}</p>
      {sub && <p className="mt-1 text-sm text-slate-500">{sub}</p>}
    </div>
  )
}

// 1 việc trong "Cần xử lý": biểu tượng, tiêu đề đậm, dòng phụ, mũi tên – bấm cả dòng để đi tới trang xử lý
function TodoRow({ icon: Icon, title, subtitle, to }) {
  return (
    <li>
      <Link to={to} className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-3 hover:bg-slate-50">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
          <Icon size={20} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{title}</p>
          <p className="truncate text-xs text-slate-500">{subtitle}</p>
        </div>
        <ChevronRight size={18} className="shrink-0 text-slate-400" />
      </Link>
    </li>
  )
}

export default function TutorBlock() {
  const { db } = useData()
  const { currentUser } = useAuth()
  const d = tutorDashboard(db, currentUser.id)
  const hasTodo = d.unmarkedSessions.length + d.pendingCount + d.unclosedClasses.length + d.debtorCount > 0
  const activeToday = d.todaySessions.filter(({ session }) => session.status !== 'cancelled').length

  return (
    <section>
      {/* ----- 4 thẻ số (KPI) ----- */}
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <StatCard label="Lớp đang dạy" value={d.summary.activeClassCount} icon={GraduationCap} color="bg-emerald-50 text-emerald-700" />
        <StatCard
          label="Học sinh"
          value={d.summary.profileCount}
          sub={`${d.summary.studentCount} đang học`}
          icon={Users}
          color="bg-sky-50 text-sky-700"
        />
        {/* Còn nợ = các kỳ ĐÃ CHỐT chưa đóng đủ (giống tab Công nợ ở trang Học phí) */}
        <StatCard
          label="Học phí còn nợ"
          value={formatMoney(d.debtTotal)}
          valueClass={d.debtTotal > 0 ? 'text-red-600' : ''}
          sub={d.debtorCount > 0 ? `${d.debtorCount} học sinh còn nợ` : 'Không ai còn nợ'}
          icon={Wallet}
          color="bg-amber-50 text-amber-700"
        />
        {/* Tỷ lệ có mặt tháng này: chỉ tính lượt đã điểm danh (buổi hủy, buổi chưa điểm danh không tính) */}
        <StatCard
          label="Tỷ lệ có mặt"
          value={d.summary.attendanceRate === null ? '–' : `${String(d.summary.attendanceRate).replace('.', ',')}%`}
          sub={d.summary.attendedCount === 0 ? 'Tháng này chưa điểm danh' : `Tháng này · ${d.summary.absentCount} lượt vắng`}
          icon={UserCheck}
          color="bg-violet-50 text-violet-700"
        />
      </div>

      {/* ----- Lịch dạy hôm nay | Cần xử lý ----- */}
      <div className="grid gap-4 lg:grid-cols-5">
        {/* ----- Lịch dạy hôm nay ----- */}
        <div className="lg:col-span-3">
          <Panel
            title="Lịch dạy hôm nay"
            subtitle={`${activeToday} buổi học đã lên lịch · Ngày mai: ${d.tomorrowCount} buổi`}
            actions={<Link to="/lich" className="shrink-0 text-sm font-semibold text-brand-700 hover:underline">Xem lịch</Link>}
          >
            {d.todaySessions.length === 0 ? (
              <EmptyLine>Hôm nay không có buổi dạy</EmptyLine>
            ) : (
              <ul className="divide-y divide-slate-100 border-t border-slate-100">
                {d.todaySessions.map(({ session, classItem, attended, present }, index) => {
                  const cancelled = session.status === 'cancelled'
                  const badges = sessionBadges(session)
                  return (
                    <li key={session.id}>
                      <Link to={`/day-hoc/buoi/${session.id}`} className="-mx-2 flex items-center gap-4 rounded-lg px-2 py-3 hover:bg-slate-50">
                        <span className={`w-12 shrink-0 font-semibold ${cancelled ? 'text-slate-400' : ''}`}>{session.start}</span>
                        <span className={`w-1 self-stretch rounded-full ${cancelled ? 'bg-slate-300' : BAR_COLORS[index % BAR_COLORS.length]}`} />
                        <div className="min-w-0 flex-1">
                          <p className={`font-semibold ${cancelled ? 'text-slate-400 line-through' : ''}`}>{classItem.name}</p>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1 text-xs text-slate-500">
                            <span>{minutesBetween(session.start, session.end)} phút</span>
                            {!cancelled && (
                              <span className={attended > 0 ? '' : 'text-amber-700'}>
                                · {attended > 0 ? `Đã điểm danh (có mặt ${present}/${attended})` : 'Chưa điểm danh'}
                              </span>
                            )}
                            {badges.map((b) => <Badge key={b.label} color={b.color}>{b.label}</Badge>)}
                          </div>
                        </div>
                        <ChevronRight size={18} className="shrink-0 text-slate-400" />
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
          </Panel>
        </div>

        {/* ----- Cần xử lý (trước 31/10/2026 tên "Việc cần làm") ----- */}
        <div className="lg:col-span-2">
          <Panel title="Cần xử lý" subtitle="Công việc của bạn">
            {!hasTodo ? (
              <EmptyLine>Không có việc tồn đọng</EmptyLine>
            ) : (
              <ul className="divide-y divide-slate-100 border-t border-slate-100">
                {d.unmarkedSessions.length > 0 && (
                  <TodoRow
                    icon={CalendarCheck2}
                    title={`${d.unmarkedSessions.length} buổi chưa điểm danh`}
                    subtitle={`Gần nhất: ${formatSessionTime(d.unmarkedSessions[0].session)} – ${d.unmarkedSessions[0].classItem.name}`}
                    // 14/11/2026: điểm danh ở tab Điểm danh của lớp (Chi tiết buổi học không còn điểm danh)
                    to={`/day-hoc/lop/${d.unmarkedSessions[0].classItem.id}?tab=diem-danh&ngay=${d.unmarkedSessions[0].session.date}`}
                  />
                )}
                {d.pendingCount > 0 && (
                  <TodoRow
                    icon={ClipboardCheck}
                    title={`${d.pendingCount} bài cần chấm`}
                    subtitle={`Ở ${d.pendingAssignments.length} bài tập đã giao`}
                    to="/day-hoc/bai-tap?tab=da-giao"
                  />
                )}
                {d.unclosedClasses.length > 0 && (
                  <TodoRow
                    icon={Lock}
                    title={`${d.unclosedClasses.length} lớp cần chốt học phí`}
                    subtitle={d.unclosedClasses
                      .map(({ classItem, level }) => (level === 'soon' ? `${classItem.name} (sắp đến lúc chốt)` : classItem.name))
                      .join(', ')}
                    to={`/day-hoc/hoc-phi?lop=${d.unclosedClasses[0].classItem.id}`}
                  />
                )}
                {d.debtorCount > 0 && (
                  <TodoRow
                    icon={Wallet}
                    title={`${d.debtorCount} học sinh còn nợ học phí`}
                    subtitle={`Tổng ${formatMoney(d.debtTotal)}`}
                    to="/day-hoc/hoc-phi?tab=cong-no"
                  />
                )}
              </ul>
            )}
          </Panel>
        </div>
      </div>

      {/* ----- Báo cáo thống kê (gộp từ trang Báo cáo – 25/10/2026) ----- */}
      <div className="mt-6">
        <Suspense fallback={<Loading text="Đang tải báo cáo..." />}>
          <ReportSection />
        </Suspense>
      </div>
    </section>
  )
}
