// Dòng "Chuyên cần" của 1 học sinh trong tháng – 1 dòng chữ gọn ngay trên bảng Nhận xét (14/11/2026).
// Vd: Chuyên cần: Đã học 4/9 buổi · Có mặt 2 · Vắng 2 · Tỷ lệ có mặt 50%
// Dùng ở bảng của gia sư (NhatKyHocTap.jsx – có trong ảnh "Tải nhận xét") và bảng chỉ xem của HS / PH (hoc-tap/NhatKyXem.jsx).
// Props: rows (kết quả studentJournal)
import { journalAttendance } from '../../utils/comments'

export default function MonthAttendance({ rows }) {
  const a = journalAttendance(rows)
  const rateText = a.rate === null ? '–' : `${String(a.rate).replace('.', ',')}%`
  const rateColor = a.rate === null ? 'text-slate-400' : a.rate >= 80 ? 'text-brand-700' : 'text-red-600'
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 border-b border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600">
      <span className="font-semibold text-ink">Chuyên cần:</span>
      <span>Đã học <strong className="text-ink">{a.started}/{a.total}</strong> buổi</span>
      <span className="text-slate-300">·</span>
      <span>Có mặt <strong className="text-brand-700">{a.present}</strong></span>
      <span className="text-slate-300">·</span>
      <span>Vắng <strong className={a.absent > 0 ? 'text-red-600' : 'text-ink'}>{a.absent}</strong></span>
      {a.unmarked > 0 && (
        <>
          <span className="text-slate-300">·</span>
          <span>Chưa điểm danh <strong className="text-amber-700">{a.unmarked}</strong></span>
        </>
      )}
      <span className="text-slate-300">·</span>
      <span>Tỷ lệ có mặt <strong className={rateColor}>{rateText}</strong></span>
    </p>
  )
}
