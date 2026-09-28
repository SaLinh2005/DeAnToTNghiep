// Các phần dùng chung của Nhận xét giai đoạn (GĐ5g – UC13):
// - PeriodSummaryBox: khung "Tóm tắt giai đoạn" tự tính theo khoảng ngày
// - PeriodCommentBody: nội dung, điểm mạnh, cần cải thiện, "Đã sửa lúc ..."
import { useData } from '../../context/DataContext'
import { periodSummary, formatStamp, isEdited } from '../../utils/comments'

export function PeriodSummaryBox({ classId, studentId, fromDate, toDate }) {
  const { db } = useData()
  const ready = classId && studentId && fromDate && toDate && toDate >= fromDate
  const s = periodSummary(db, classId, studentId, fromDate, toDate)

  return (
    <div className="rounded-lg border border-sky-200 bg-sky-50 p-3 text-sm text-sky-900">
      <p className="font-medium">Tóm tắt giai đoạn</p>
      {!ready ? (
        <p className="mt-1">Chọn lớp, học sinh và khoảng ngày để xem tóm tắt.</p>
      ) : (
        <ul className="mt-1 space-y-0.5">
          <li>Điểm danh: Có mặt {s.present} · Vắng có phép {s.excused} · Vắng không phép {s.unexcused}</li>
          <li>Bài tập: đã nộp {s.submitted}/{s.assigned} bài được giao</li>
          <li>Điểm trung bình các bài đã chấm: {s.average === null ? 'Chưa có' : `${s.average}/10`}</li>
        </ul>
      )}
    </div>
  )
}

export function PeriodCommentBody({ comment }) {
  return (
    <div className="space-y-2 text-sm">
      <p className="whitespace-pre-line">{comment.content}</p>
      {comment.strengths && (
        <p className="whitespace-pre-line">
          <span className="font-medium text-brand-700">Điểm mạnh: </span>
          {comment.strengths}
        </p>
      )}
      {comment.improvements && (
        <p className="whitespace-pre-line">
          <span className="font-medium text-amber-700">Cần cải thiện: </span>
          {comment.improvements}
        </p>
      )}
      {isEdited(comment) && <p className="text-xs text-slate-400">Đã sửa lúc {formatStamp(comment.updatedAt)}</p>}
    </div>
  )
}
