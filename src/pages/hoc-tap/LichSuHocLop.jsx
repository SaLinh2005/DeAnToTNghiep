// Nhãn điểm danh của 1 học sinh ở 1 buổi – dùng ở trang buổi học (XemBuoiHoc.jsx) và Lịch chung (TrangLich.jsx).
// 27/10/2026: bỏ danh sách "Các buổi học" theo tháng – tab Tổng quan dùng bảng Nhật ký học tập (NhatKyXem.jsx).
// Chỉ hiện điểm danh của CHÍNH học sinh đó.
import { todayISO } from '../../utils/format'
import { getAttendanceMap, attendanceOption } from '../../utils/sessions'
import Badge from '../../components/common/Badge'

// Trạng thái điểm danh của 1 học sinh ở 1 buổi
export function StudentAttendanceBadge({ db, session, profileId }) {
  if (session.status === 'cancelled') return null
  const status = getAttendanceMap(db, session.id)[profileId]
  if (status) {
    const option = attendanceOption(status)
    return <Badge color={option.color}>{option.label}</Badge>
  }
  return session.date <= todayISO() ? (
    <span className="text-xs text-slate-400">Chưa điểm danh</span>
  ) : (
    <span className="text-xs text-slate-400">Sắp tới</span>
  )
}
