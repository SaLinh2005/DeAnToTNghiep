// Bảng "Nhận xét" – phía học sinh / phụ huynh, CHỈ XEM (27/10/2026; trước gọi là Nhật ký học tập – đổi tên theo yêu cầu).
// Cùng bảng gia sư ghi ở Dạy học – Nhận xét (NhatKyHocTap.jsx): mỗi buổi 1 dòng
//   Buổi | Ngày | Nội dung (đã dạy + BTVN) | BTVN (Đã làm / Chưa làm) | Điểm | Điểm danh | Ý thức | Nhận xét
// + khung "Nhận xét giai đoạn" (20/11/2026 – thay Tổng kết tháng): các giai đoạn có ngày nằm trong tháng đang xem – CHỈ HIỆN khi gia sư đã ghi.
// Xem nhận xét KHÔNG cần bấm vào từng buổi.
// Bấm ngày của buổi -> mở trang buổi học (tài liệu, bài tập xem ở đó – bảng không hiện tài liệu).
// Chỉ dữ liệu của chính học sinh đó (profile).
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useData } from '../../context/DataContext'
import { todayISO } from '../../utils/format'
import { formatDayDate, monthRange, addMonths, formatMonth } from '../../utils/dates'
import { studentJournal, getPeriodCommentsInMonth, periodLabel, isEdited, formatStamp } from '../../utils/comments'
import MonthAttendance from '../nhan-xet/ChuyenCanThang'
import ShortContent from '../nhan-xet/NoiDungRutGon'
import PeriodNav from '../lich-buoi-hoc/ChuyenKy'
import { homeworkDoneStyle, homeworkScoreStyle } from '../nhan-xet/NhatKyHocTap'

// Chữ + màu của cột Điểm danh
const ATTENDANCE_STYLE = { present: 'text-brand-700', absent: 'text-red-600' }

export default function StudentJournalView({ classItem, profile, sessionLink }) {
  const { db } = useData()
  const [month, setMonth] = useState(() => todayISO().slice(0, 7)) // 'YYYY-MM'
  const member = db.classMembers.find((m) => m.classId === classItem.id && m.studentId === profile.id)
  const rows = member ? studentJournal(db, classItem, member, month) : []
  const periodComments = getPeriodCommentsInMonth(db, classItem.id, profile.id, month)

  function shift(n) {
    setMonth(addMonths(`${month}-01`, n).slice(0, 7))
  }

  return (
    <div>
      <div className="mb-3">
        <PeriodNav
          label={formatMonth(month)}
          onPrev={() => shift(-1)}
          onNext={() => shift(1)}
          onToday={() => setMonth(monthRange(todayISO()).from.slice(0, 7))}
          todayLabel="Tháng này"
        />
      </div>

      {rows.length === 0 ? (
        <p className="text-sm text-slate-500">Tháng này không có buổi học nào.</p>
      ) : (
        // Bảng rộng: điện thoại cuộn ngang trong khung
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          {/* Chuyên cần trong tháng (14/11/2026) */}
          <div className="min-w-[780px]"><MonthAttendance rows={rows} /></div>
          <table className="w-full min-w-[780px] border-collapse text-sm">
            <thead>
              <tr className="bg-brand-700 text-xs text-white">
                <th className="w-20 border border-brand-600 px-2 py-2">Buổi</th>
                <th className="w-20 border border-brand-600 px-2 py-2">Ngày</th>
                <th className="border border-brand-600 px-2 py-2">Nội dung</th>
                <th className="w-20 border border-brand-600 px-2 py-2">BTVN</th>
                <th className="w-16 border border-brand-600 px-2 py-2">Điểm</th>
                <th className="w-24 border border-brand-600 px-2 py-2">Điểm danh</th>
                <th className="w-20 border border-brand-600 px-2 py-2">Ý thức</th>
                <th className="w-56 border border-brand-600 px-2 py-2">Nhận xét</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.session.id} className="align-top">
                  <td className="border border-slate-200 px-2 py-2 text-center text-xs">
                    <p className="text-sm font-medium">{r.number ? `Buổi ${r.number}` : r.session.type === 'makeup' ? 'Buổi thêm' : '–'}</p>
                    <p className="text-slate-500">{r.session.start} - {r.session.end}</p>
                  </td>
                  <td className="border border-slate-200 px-2 py-2 text-center text-xs">
                    {/* Bấm ngày -> mở buổi học (nội dung, tài liệu) */}
                    <Link to={sessionLink(r.session)} className="text-brand-700 hover:underline">
                      <p className="font-medium">{formatDayDate(r.session.date).split(',')[0]}</p>
                      <p>{r.session.date.slice(8, 10)}/{r.session.date.slice(5, 7)}</p>
                    </Link>
                  </td>
                  <td className="border border-slate-200 px-2 py-2 text-xs">
                    {r.content ? (
                      <ShortContent text={r.content} />
                    ) : (
                      <p className="text-slate-400">{r.started ? 'Chưa ghi nội dung.' : 'Sắp tới'}</p>
                    )}
                    {r.assignments.length > 0 && (
                      <div className="mt-1.5">
                        <p className="font-semibold">BTVN:</p>
                        {r.assignments.map((a) => (
                          <p key={a.id}>{a.title}</p>
                        ))}
                      </div>
                    )}
                  </td>
                  <td className="border border-slate-200 px-2 py-2 text-center align-middle">
                    <span className={`inline-block rounded-md px-2 py-1 text-xs font-semibold ${homeworkDoneStyle(r.homework)}`}>
                      {r.homework.doneLabel}
                    </span>
                  </td>
                  <td className="border border-slate-200 px-2 py-2 text-center align-middle">
                    <span className={`inline-block rounded-md px-2 py-1 text-xs font-semibold ${homeworkScoreStyle(r.homework.score)}`}>
                      {r.homework.scoreLabel}
                    </span>
                  </td>
                  <td className={`border border-slate-200 px-2 py-2 text-center text-xs ${ATTENDANCE_STYLE[r.attendance] || 'text-slate-400'}`}>
                    {r.attendanceLabel || (r.started ? 'Chưa điểm danh' : '-')}
                  </td>
                  <td className="border border-slate-200 px-2 py-2 text-center text-xs">
                    {r.absent ? <span className="text-slate-400">Vắng</span> : r.attitudeLabel || '-'}
                  </td>
                  <td className="border border-slate-200 px-2 py-2 text-xs whitespace-pre-line">
                    {r.comment?.content || <span className="text-slate-400">-</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ----- Nhận xét giai đoạn có ngày trong tháng đang xem (chỉ hiện khi gia sư đã ghi) ----- */}
      {periodComments.length > 0 && (
        <div className="mt-4 space-y-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
          <p className="text-sm font-semibold">Nhận xét giai đoạn</p>
          {periodComments.map((c) => (
            <div key={c.id}>
              <p className="text-xs font-medium text-brand-700">{periodLabel(c)}</p>
              <p className="text-sm whitespace-pre-line">{c.content}</p>
              {isEdited(c) && <p className="mt-1 text-xs text-slate-400">Đã sửa lúc {formatStamp(c.updatedAt)}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
