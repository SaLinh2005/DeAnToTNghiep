// Con của tôi – Quá trình học tập (/con/qua-trinh?con=...):
// chọn con -> chọn lớp -> xem các buổi học theo tháng (điểm danh, nhận xét của con) + nhận xét giai đoạn (GĐ5g).
import { useState } from 'react'
import { BookOpen } from 'lucide-react'
import PageHeader from '../../components/common/PageHeader'
import EmptyState from '../../components/common/EmptyState'
import Card from '../../components/common/Card'
import Tabs from '../../components/common/Tabs'
import ChildPicker, { useSelectedChild } from './ChildPicker'
import ClassInfoCard from './ClassInfoCard'
import ClassHistory from './ClassHistory'
import PeriodCommentsView from '../comments/PeriodCommentsView'

export default function ChildProgressPage() {
  const { childList, child, memberships, selectChild } = useSelectedChild()
  const [classId, setClassId] = useState(null)

  // Lớp đang chọn: mặc định lớp đầu tiên của con
  const membership = memberships.find((m) => m.classItem.id === classId) || memberships[0]

  function handleSelectChild(key) {
    selectChild(key)
    setClassId(null)
  }

  return (
    <>
      <PageHeader title="Quá trình học tập" description="Điểm danh, nội dung đã học và nhận xét của gia sư theo từng buổi." />
      <ChildPicker childList={childList} child={child} onSelect={handleSelectChild} />

      {!membership ? (
        <EmptyState icon={BookOpen} title="Con chưa học lớp nào" />
      ) : (
        <>
          {memberships.length > 1 && (
            <Tabs
              className="mb-4"
              value={membership.classItem.id}
              onChange={setClassId}
              tabs={memberships.map((m) => ({ value: m.classItem.id, label: m.classItem.name }))}
            />
          )}
          <ClassInfoCard classItem={membership.classItem} />
          <Card title="Các buổi học" className="mt-4">
            <ClassHistory
              key={`${child.key}-${membership.classItem.id}`}
              classItem={membership.classItem}
              profile={membership.profile}
              sessionLink={(s) => `/con/buoi/${s.id}?con=${child.key}`}
            />
          </Card>
          {/* Nhận xét giai đoạn của gia sư (GĐ5g) */}
          <PeriodCommentsView classItem={membership.classItem} profile={membership.profile} className="mt-4" />
        </>
      )}
    </>
  )
}
