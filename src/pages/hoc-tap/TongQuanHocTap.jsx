// Tổng quan học tập của 1 học sinh trong 1 lớp (UC14 Theo dõi quá trình học tập – 25/10/2026).
// Tab Tổng quan của trang Học tập (TrangHocTap.jsx) – dùng chung cho học sinh và phụ huynh. CHỈ XEM, chỉ dữ liệu của chính học sinh đó.
// Bố cục đọc từ tổng quát -> chi tiết:
//   1. 4 thẻ số: Chuyên cần · Bài tập · Điểm trung bình (xu hướng) · Học phí
//   2. Lịch học (buổi sắp tới, số buổi đã học) | Kết quả học tập (điểm các bài gần đây, thanh điểm)
//   27/10/2026: bỏ khung "Nhận xét của gia sư" – nhận xét xem ở bảng Nhật ký học tập bên dưới (NhatKyXem.jsx).
// Số liệu tính ở utils/progress.js (learningOverview).
import { Link } from 'react-router-dom'
import { CalendarCheck, ClipboardList, TrendingUp, TrendingDown, Minus, Wallet, CalendarDays, Award } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { formatMoney, formatDate } from '../../utils/format'
import { formatSessionTime } from '../../utils/sessions'
import { ASSIGNMENT_TYPES } from '../../utils/assignments'
import { FEE_STATUS } from '../../utils/fee'
import { learningOverview } from '../../utils/progress'
import Card from '../../components/common/Card'
import Badge from '../../components/common/Badge'

// 1 thẻ số: biểu tượng, tên, số lớn, dòng phụ
function StatCard({ icon: Icon, label, value, sub, tone = 'text-ink' }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="flex items-center gap-2 text-sm text-slate-500">
        <Icon size={16} className="text-brand-600" /> {label}
      </p>
      <p className={`mt-1 text-2xl font-semibold ${tone}`}>{value}</p>
      {sub && <div className="mt-1 text-xs text-slate-500">{sub}</div>}
    </div>
  )
}

// Màu thanh điểm
function scoreColor(score) {
  if (score >= 8) return 'bg-brand-500'
  if (score >= 6.5) return 'bg-sky-500'
  if (score >= 5) return 'bg-amber-400'
  return 'bg-red-500'
}

const TREND = {
  up: { icon: TrendingUp, text: 'Đang tiến bộ', className: 'text-brand-700' },
  down: { icon: TrendingDown, text: 'Điểm đang giảm', className: 'text-red-600' },
  same: { icon: Minus, text: 'Giữ vững phong độ', className: 'text-slate-600' },
}

// feeLink: trang học phí của học sinh / của con
export default function LearningOverview({ classItem, profile, feeLink }) {
  const { db } = useData()
  const o = learningOverview(db, classItem, profile)
  const trend = o.results.trend ? TREND[o.results.trend] : null

  return (
    <div className="space-y-4">
      {/* ----- 1. Thẻ số ----- */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          icon={CalendarCheck}
          label="Chuyên cần"
          value={o.attendance.rate === null ? '–' : `${o.attendance.rate}%`}
          tone={o.attendance.rate !== null && o.attendance.rate < 80 ? 'text-red-600' : 'text-ink'}
          sub={
            o.attendance.total === 0
              ? 'Chưa có buổi điểm danh'
              : `Có mặt ${o.attendance.present} · Vắng ${o.attendance.absent}`
          }
        />
        <StatCard
          icon={ClipboardList}
          label="Bài tập"
          value={`${o.homework.submitted}/${o.homework.assigned}`}
          sub={
            o.homework.assigned === 0 ? (
              'Chưa có bài được giao'
            ) : (
              <>
                Đã nộp · Chưa nộp {o.homework.todo}
                {o.homework.overdue > 0 && <span className="text-red-600"> · Quá hạn {o.homework.overdue}</span>}
              </>
            )
          }
        />
        <StatCard
          icon={Award}
          label="Điểm trung bình"
          value={o.results.average === null ? '–' : `${String(o.results.average).replace('.', ',')}/10`}
          sub={
            trend ? (
              <span className={`inline-flex items-center gap-1 font-medium ${trend.className}`}>
                <trend.icon size={14} /> {trend.text}
              </span>
            ) : o.results.average === null ? (
              'Chưa có bài được chấm'
            ) : (
              'Cần thêm bài để xem xu hướng'
            )
          }
        />
        <StatCard
          icon={Wallet}
          label="Học phí còn nợ"
          value={o.fee.hasFee ? formatMoney(o.fee.debt) : '–'}
          tone={o.fee.debt > 0 ? 'text-red-600' : 'text-ink'}
          sub={
            !o.fee.hasFee ? (
              'Chưa phát sinh học phí'
            ) : (
              <span className="flex flex-wrap items-center gap-1">
                {o.fee.status !== 'none' && <Badge color={FEE_STATUS[o.fee.status].color}>{FEE_STATUS[o.fee.status].label}</Badge>}
                {feeLink && <Link to={feeLink} className="text-brand-700 hover:underline">Xem chi tiết</Link>}
              </span>
            )
          }
        />
      </div>

      {/* Dòng tóm tắt học phí */}
      {o.fee.hasFee && (
        <p className="text-sm text-slate-600">
          Học phí: phải đóng <strong className="text-ink">{formatMoney(o.fee.total)}</strong> · đã đóng{' '}
          <strong className="text-brand-700">{formatMoney(o.fee.paid)}</strong> · còn nợ{' '}
          <strong className={o.fee.debt > 0 ? 'text-red-600' : 'text-ink'}>{formatMoney(o.fee.debt)}</strong>
          {o.fee.provisional > 0 && <span className="text-slate-500"> (kỳ đang tạm tính: {formatMoney(o.fee.provisional)}, chưa chốt)</span>}
        </p>
      )}

      {/* ----- 2. Lịch học | Kết quả học tập ----- */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Lịch học">
          <p className="mb-3 text-sm text-slate-600">
            Đã học <strong className="text-ink">{o.pastCount}</strong> buổi từ {formatDate(o.from)}.
          </p>
          <p className="mb-2 text-sm font-medium">Buổi sắp tới</p>
          {o.upcoming.length === 0 ? (
            <p className="text-sm text-slate-500">Chưa có buổi học sắp tới.</p>
          ) : (
            <ul className="space-y-2">
              {o.upcoming.map((s) => (
                <li key={s.id} className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm">
                  <CalendarDays size={16} className="shrink-0 text-brand-600" />
                  {formatSessionTime(s)}
                  {s.type === 'makeup' && <Badge color="blue">Buổi thêm</Badge>}
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* ----- 3. Kết quả học tập ----- */}
        <Card title="Kết quả học tập">
          {o.results.recent.length === 0 ? (
            <p className="text-sm text-slate-500">Chưa có bài được chấm điểm.</p>
          ) : (
            <ul className="space-y-3">
              {o.results.recent.map(({ assignment, submission }) => (
                <li key={assignment.id} className="grid gap-1 text-sm sm:grid-cols-[1fr_12rem] sm:items-center sm:gap-4">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{assignment.title}</p>
                    <p className="text-xs text-slate-500">{ASSIGNMENT_TYPES[assignment.type].label}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-2 flex-1 rounded-full bg-slate-100">
                      <div className={`h-2 rounded-full ${scoreColor(submission.score)}`} style={{ width: `${submission.score * 10}%` }} />
                    </div>
                    <span className="w-12 text-right font-semibold">{String(submission.score).replace('.', ',')}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {o.results.recent.length > 0 && <p className="mt-3 text-xs text-slate-500">5 bài được chấm gần nhất, mới nhất ở trên.</p>}
        </Card>
      </div>
    </div>
  )
}
