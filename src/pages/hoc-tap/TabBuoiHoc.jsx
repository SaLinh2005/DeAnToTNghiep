// Tab "Buổi học" của trang Học tập (học sinh / phụ huynh) – 27/10/2026.
// Giống tab Buổi học của gia sư (lop-hoc/TabBuoiHocLop.jsx): các buổi của lớp theo tháng (buổi dời, hủy, buổi thêm),
// mới nhất lên trước, mỗi buổi ghi "Buổi số mấy"; bên phải là điểm danh CỦA CHÍNH học sinh đó. CHỈ XEM.
// Bấm buổi -> trang buổi học (XemBuoiHoc.jsx: tab Điểm danh / Nội dung buổi học).
import { useState } from 'react'
import { useData } from '../../context/DataContext'
import { todayISO } from '../../utils/format'
import { monthRange, addMonths, formatMonth } from '../../utils/dates'
import { listClassSessions, getSessionNumbers } from '../../utils/sessions'
import PeriodNav from '../lich-buoi-hoc/ChuyenKy'
import SessionList from '../lich-buoi-hoc/DanhSachBuoiHoc'
import { StudentAttendanceBadge } from './LichSuHocLop'

export default function StudentSessionsTab({ classItem, profile, sessionLink }) {
  const { db } = useData()
  const [month, setMonth] = useState(() => monthRange(todayISO()).from)
  const { from, to } = monthRange(month)
  const sessions = listClassSessions(db, classItem, from, to).reverse() // mới nhất lên trước
  const numbers = getSessionNumbers(db, classItem, to)

  return (
    <>
      <div className="mb-4">
        <PeriodNav
          label={formatMonth(month)}
          onPrev={() => setMonth(addMonths(month, -1))}
          onNext={() => setMonth(addMonths(month, 1))}
          onToday={() => setMonth(monthRange(todayISO()).from)}
          todayLabel="Tháng này"
        />
      </div>
      <SessionList
        sessions={sessions}
        classes={[classItem]}
        showClass={false}
        numbers={numbers}
        linkTo={sessionLink}
        renderExtra={(session) => <StudentAttendanceBadge db={db} session={session} profileId={profile.id} />}
        emptyText="Tháng này không có buổi học nào."
      />
    </>
  )
}
