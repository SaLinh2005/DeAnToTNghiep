// Lịch tuần dạng lưới giờ (giống Google Calendar):
//   - 7 cột = Thứ 2 ... Chủ nhật, hàng = giờ trong ngày
//   - Mỗi buổi học là 1 ô màu đặt đúng vị trí giờ bắt đầu, cao theo thời lượng
//   - Mỗi lớp 1 màu; buổi hủy màu xám gạch ngang; buổi thêm viền nét đứt; buổi dời có nhãn "Đã dời"
//   - Đường đỏ = giờ hiện tại (nếu tuần đang xem có hôm nay)
// Props:
//   weekStart : ngày Thứ 2 của tuần ('YYYY-MM-DD')
//   sessions  : các buổi trong tuần
//   classes   : các lớp (để lấy tên + màu theo thứ tự lớp)
//   numbers   : { [sessionId]: số buổi } (không bắt buộc)
//   linkTo    : (session) => đường dẫn chi tiết buổi
// Lịch chung (UC15) có thể gắn thêm vào từng buổi: _key (khóa riêng), _title (tên hiển thị), _color (màu theo vai trò).
import { Link } from 'react-router-dom'
import { todayISO, dayLabel } from '../../utils/format'
import { addDays, weekDayOf, formatShortDate } from '../../utils/dates'
import { isMoved } from '../../utils/sessions'

const HOUR_HEIGHT = 48 // chiều cao 1 giờ (px)

// Bảng màu cho các lớp (lớp thứ 1 màu 1, lớp thứ 2 màu 2...)
const CLASS_COLORS = [
  'border-brand-500 bg-brand-50 text-brand-800',
  'border-sky-500 bg-sky-50 text-sky-800',
  'border-amber-500 bg-amber-50 text-amber-900',
  'border-violet-500 bg-violet-50 text-violet-800',
  'border-rose-500 bg-rose-50 text-rose-800',
  'border-teal-500 bg-teal-50 text-teal-800',
]
export function classColor(classes, classId) {
  const index = classes.findIndex((c) => c.id === classId)
  return CLASS_COLORS[(index < 0 ? 0 : index) % CLASS_COLORS.length]
}

// '18:30' -> 1110 (số phút tính từ 0 giờ)
function toMinutes(time) {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

// Chia "làn" cho các buổi chồng giờ trong cùng 1 ngày (vd buổi đã hủy và buổi thêm cùng giờ)
function assignLanes(daySessions) {
  const laneEnds = [] // giờ kết thúc của buổi cuối cùng ở mỗi làn
  const placed = [...daySessions]
    .sort((a, b) => a.start.localeCompare(b.start))
    .map((s) => {
      let lane = laneEnds.findIndex((end) => end <= s.start)
      if (lane === -1) {
        lane = laneEnds.length
        laneEnds.push(s.end)
      } else {
        laneEnds[lane] = s.end
      }
      return { session: s, lane }
    })
  return { placed, laneCount: Math.max(1, laneEnds.length) }
}

export default function WeekCalendar({ weekStart, sessions, classes, numbers = {}, linkTo }) {
  const today = todayISO()
  const days = [0, 1, 2, 3, 4, 5, 6].map((i) => addDays(weekStart, i))

  // Khung giờ hiển thị: mặc định 7h – 22h, nới rộng nếu có buổi ngoài khung
  let firstHour = 7
  let lastHour = 22
  sessions.forEach((s) => {
    firstHour = Math.min(firstHour, Math.floor(toMinutes(s.start) / 60))
    lastHour = Math.max(lastHour, Math.ceil(toMinutes(s.end) / 60))
  })
  const hours = []
  for (let h = firstHour; h < lastHour; h++) hours.push(h)
  const gridHeight = hours.length * HOUR_HEIGHT

  // Vị trí đường "giờ hiện tại"
  const now = new Date()
  const nowMinutes = now.getHours() * 60 + now.getMinutes()
  const nowTop = ((nowMinutes - firstHour * 60) / 60) * HOUR_HEIGHT

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <div className="min-w-[760px]">
        {/* ----- Hàng tiêu đề: thứ + ngày ----- */}
        <div className="grid grid-cols-[3.5rem_repeat(7,minmax(0,1fr))] border-b border-slate-200">
          <div />
          {days.map((date) => (
            <div key={date} className={`py-2 text-center ${date === today ? 'text-brand-700' : 'text-slate-600'}`}>
              <p className="text-xs">{dayLabel(weekDayOf(date))}</p>
              <p
                className={`mx-auto mt-0.5 grid h-8 w-12 place-items-center rounded-full text-sm font-semibold ${
                  date === today ? 'bg-brand-600 text-white' : ''
                }`}
              >
                {formatShortDate(date)}
              </p>
            </div>
          ))}
        </div>

        {/* ----- Lưới giờ ----- */}
        <div className="grid grid-cols-[3.5rem_repeat(7,minmax(0,1fr))]">
          {/* Cột giờ */}
          <div className="relative" style={{ height: gridHeight }}>
            {hours.map((h, i) => (
              <span
                key={h}
                className={`absolute right-2 text-[11px] text-slate-400 ${i === 0 ? '' : '-translate-y-1/2'}`}
                style={{ top: i * HOUR_HEIGHT }}
              >
                {String(h).padStart(2, '0')}:00
              </span>
            ))}
          </div>

          {/* 7 cột ngày */}
          {days.map((date) => {
            const { placed, laneCount } = assignLanes(sessions.filter((s) => s.date === date))
            return (
              <div
                key={date}
                className={`relative border-l border-slate-100 ${date === today ? 'bg-brand-50/40' : ''}`}
                style={{ height: gridHeight }}
              >
                {/* Kẻ ngang mỗi giờ */}
                {hours.map((h, i) => (
                  <div key={h} className="absolute inset-x-0 border-t border-slate-100" style={{ top: i * HOUR_HEIGHT }} />
                ))}

                {/* Đường giờ hiện tại */}
                {date === today && nowTop >= 0 && nowTop <= gridHeight && (
                  <div className="absolute inset-x-0 z-20 border-t-2 border-red-500" style={{ top: nowTop }}>
                    <span className="absolute -left-1 -top-[5px] h-2 w-2 rounded-full bg-red-500" />
                  </div>
                )}

                {/* Các buổi học */}
                {placed.map(({ session, lane }) => {
                  const top = ((toMinutes(session.start) - firstHour * 60) / 60) * HOUR_HEIGHT
                  const height = Math.max(22, ((toMinutes(session.end) - toMinutes(session.start)) / 60) * HOUR_HEIGHT - 2)
                  const cancelled = session.status === 'cancelled'
                  const classItem = classes.find((c) => c.id === session.classId)
                  const title = session._title || classItem?.name
                  const color = cancelled ? 'border-slate-300 bg-slate-100 text-slate-500' : session._color || classColor(classes, session.classId)
                  return (
                    <Link
                      key={session._key || session.id}
                      to={linkTo(session)}
                      title={`${title} · ${session.start}-${session.end}`}
                      className={`absolute z-10 overflow-hidden rounded-md border-l-4 px-1.5 py-1 text-[11px] leading-tight shadow-sm hover:z-30 hover:shadow-md ${color} ${
                        session.type === 'makeup' ? 'border-y border-r border-dashed' : ''
                      }`}
                      style={{
                        top,
                        height,
                        left: `calc(${(lane / laneCount) * 100}% + 2px)`,
                        width: `calc(${100 / laneCount}% - 4px)`,
                      }}
                    >
                      <p className={`truncate font-semibold ${cancelled ? 'line-through' : ''}`}>{title}</p>
                      <p className="truncate">
                        {session.start}-{session.end}
                        {numbers[session.id] ? ` · Buổi ${numbers[session.id]}` : ''}
                      </p>
                      <p className="truncate font-medium">
                        {cancelled ? 'Đã hủy' : session.type === 'makeup' ? 'Buổi thêm' : isMoved(session) ? 'Đã dời' : ''}
                      </p>
                    </Link>
                  )
                })}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
