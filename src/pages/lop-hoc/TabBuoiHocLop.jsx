// Tab "Buổi học" trong trang chi tiết lớp: các buổi của lớp theo tháng
// (buổi theo lịch cố định, đã dời, đã hủy, buổi thêm) + số lượng điểm danh của từng buổi.
// Mỗi buổi ghi "Buổi số mấy"; sắp xếp thời gian GIẢM DẦN (buổi mới nhất lên trước).
import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { todayISO } from '../../utils/format'
import { monthRange, addMonths, formatMonth } from '../../utils/dates'
import { listClassSessions, getAttendanceMap, getSessionNumbers } from '../../utils/sessions'
import Button from '../../components/common/Button'
import PeriodNav from '../lich-buoi-hoc/ChuyenKy'
import SessionList from '../lich-buoi-hoc/DanhSachBuoiHoc'
import SessionTimeModal from '../lich-buoi-hoc/HopDoiThemLich'

export default function ClassSessionsTab({ classItem }) {
  const { db } = useData()
  const [month, setMonth] = useState(() => monthRange(todayISO()).from)
  const [makeupOpen, setMakeupOpen] = useState(false)

  const { from, to } = monthRange(month)
  const sessions = listClassSessions(db, classItem, from, to).reverse() // mới nhất lên trước
  const numbers = getSessionNumbers(db, classItem, to)
  const today = todayISO()

  // Bên phải mỗi buổi: đã điểm danh bao nhiêu học sinh có mặt
  function renderExtra(session) {
    if (session.status === 'cancelled') return null
    const statuses = Object.values(getAttendanceMap(db, session.id))
    if (statuses.length > 0) {
      const present = statuses.filter((s) => s === 'present').length
      return <span className="text-xs text-slate-600">Có mặt {present}/{statuses.length}</span>
    }
    return session.date <= today ? (
      <span className="text-xs font-medium text-amber-700">Chưa điểm danh</span>
    ) : (
      <span className="text-xs text-slate-400">Sắp tới</span>
    )
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <PeriodNav
          label={formatMonth(month)}
          onPrev={() => setMonth(addMonths(month, -1))}
          onNext={() => setMonth(addMonths(month, 1))}
          onToday={() => setMonth(monthRange(todayISO()).from)}
          todayLabel="Tháng này"
        />
        {classItem.status === 'active' && (
          <Button variant="secondary" onClick={() => setMakeupOpen(true)}>
            <Plus size={16} /> Thêm buổi học
          </Button>
        )}
      </div>

      <SessionList
        sessions={sessions}
        classes={[classItem]}
        showClass={false}
        numbers={numbers}
        linkTo={(s) => `/day-hoc/buoi/${s.id}`}
        renderExtra={renderExtra}
        emptyText="Tháng này lớp không có buổi học nào."
      />

      {makeupOpen && (
        <SessionTimeModal mode="makeup" classItem={classItem} onClose={() => setMakeupOpen(false)} />
      )}
    </>
  )
}
