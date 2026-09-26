// Con của tôi – Lịch học của con (/con/lich?con=...): lịch học theo tuần của con đang chọn.
// Chỉ thấy lớp của con đã liên kết. Chỉ xem.
import { CalendarDays } from 'lucide-react'
import PageHeader from '../../components/common/PageHeader'
import EmptyState from '../../components/common/EmptyState'
import ChildPicker, { useSelectedChild } from './ChildPicker'
import { WeekSchedule } from './MySchedulePage'

export default function ChildSchedulePage() {
  const { childList, child, memberships, selectChild } = useSelectedChild()

  return (
    <>
      <PageHeader title="Lịch học của con" description="Gồm buổi dời, buổi hủy và buổi học bù." />
      <ChildPicker childList={childList} child={child} onSelect={selectChild} />
      {memberships.length === 0 ? (
        <EmptyState icon={CalendarDays} title="Con chưa học lớp nào" />
      ) : (
        // key: đổi con thì hiện lại tuần hiện tại
        <WeekSchedule key={child.key} memberships={memberships} sessionLink={(s) => `/con/buoi/${s.id}?con=${child.key}`} />
      )}
    </>
  )
}
