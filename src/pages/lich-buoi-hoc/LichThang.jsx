// Lịch THÁNG (15/10/2026 – UC15 Xem lịch): lưới 7 cột (Thứ 2 ... Chủ nhật) × các tuần của tháng.
//   - Mỗi ô 1 ngày: tối đa 3 ca (giờ bắt đầu + tên lớp, màu theo vai trò / lớp), còn nhiều hơn thì "+n ca nữa".
//   - Bấm 1 ca -> mở chi tiết buổi; bấm số ngày hoặc "+n ca nữa" -> chuyển sang lịch tuần chứa ngày đó (onPickDay).
//   - Ngày ngoài tháng tô mờ; hôm nay khoanh tròn. Buổi hủy gạch ngang, buổi thêm viền nét đứt.
// Props:
//   month     : ngày đầu tháng ('YYYY-MM-01')
//   sessions  : các buổi trong khoảng hiển thị (đã gắn _key, _title, _color, _link như lịch tuần)
//   classes   : các lớp (để lấy màu khi buổi không có _color)
//   linkTo    : (session) => đường dẫn chi tiết buổi
//   onPickDay : (date) => void
import { Link } from 'react-router-dom'
import { todayISO } from '../../utils/format'
import { addDays, startOfWeek, monthRange } from '../../utils/dates'
import { classColor } from './LichTuan'

const WEEK_DAYS = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'CN']
const MAX_PER_DAY = 3

// Các ngày hiện trên lưới tháng: từ Thứ 2 của tuần chứa ngày 1 tới Chủ nhật của tuần chứa ngày cuối tháng
export function monthGridRange(month) {
  const { from, to } = monthRange(month)
  const start = startOfWeek(from)
  const end = addDays(startOfWeek(to), 6)
  return { start, end }
}

export default function MonthCalendar({ month, sessions, classes, linkTo, onPickDay }) {
  const today = todayISO()
  const { start, end } = monthGridRange(month)
  const days = []
  for (let d = start; d <= end; d = addDays(d, 1)) days.push(d)
  const inMonth = (date) => date.slice(0, 7) === month.slice(0, 7)

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <div className="min-w-[760px]">
        {/* Hàng tên thứ */}
        <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50 text-center text-xs font-medium text-slate-500">
          {WEEK_DAYS.map((d) => (
            <div key={d} className="py-2">{d}</div>
          ))}
        </div>

        {/* Các ô ngày */}
        <div className="grid grid-cols-7">
          {days.map((date, index) => {
            const daySessions = sessions.filter((s) => s.date === date).sort((a, b) => a.start.localeCompare(b.start))
            const more = daySessions.length - MAX_PER_DAY
            return (
              <div
                key={date}
                className={`min-h-[7rem] border-slate-100 p-1.5 ${index % 7 === 0 ? '' : 'border-l'} ${index >= 7 ? 'border-t' : ''} ${
                  inMonth(date) ? '' : 'bg-slate-50/70'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onPickDay(date)}
                  className={`mb-1 grid h-6 min-w-6 place-items-center rounded-full px-1 text-xs font-semibold hover:bg-slate-100 ${
                    date === today ? 'bg-brand-600 text-white hover:bg-brand-700' : inMonth(date) ? 'text-ink' : 'text-slate-400'
                  }`}
                  title="Xem tuần này"
                >
                  {Number(date.slice(8, 10))}
                </button>
                <div className="space-y-1">
                  {daySessions.slice(0, MAX_PER_DAY).map((s) => {
                    const cancelled = s.status === 'cancelled'
                    const title = s._title || classes.find((c) => c.id === s.classId)?.name
                    const color = cancelled ? 'border-slate-300 bg-slate-100 text-slate-500' : s._color || classColor(classes, s.classId)
                    return (
                      <Link
                        key={s._key || s.id}
                        to={linkTo(s)}
                        title={`${title} · ${s.start}-${s.end}${cancelled ? ' · Đã hủy' : ''}`}
                        className={`block truncate rounded border-l-4 px-1.5 py-0.5 text-[11px] leading-tight hover:shadow-sm ${color} ${
                          s.type === 'makeup' ? 'border-y border-r border-dashed' : ''
                        } ${cancelled ? 'line-through' : ''}`}
                      >
                        <span className="font-semibold">{s.start}</span> {title}
                      </Link>
                    )
                  })}
                  {more > 0 && (
                    <button type="button" onClick={() => onPickDay(date)} className="text-[11px] font-medium text-brand-700 hover:underline">
                      +{more} ca nữa
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
