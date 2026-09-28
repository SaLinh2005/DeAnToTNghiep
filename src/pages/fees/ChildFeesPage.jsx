// Con của tôi – Học phí của con (/con/hoc-phi?con=...): phụ huynh chỉ xem (UC17 Theo dõi học phí)
import PageHeader from '../../components/common/PageHeader'
import ChildPicker, { useSelectedChild } from '../learning/ChildPicker'
import FeeViewList from './FeeViewList'

export default function ChildFeesPage() {
  const { childList, child, memberships, selectChild } = useSelectedChild()

  return (
    <>
      <PageHeader title="Học phí của con" description="Học phí theo tháng của các lớp con đang học." />
      <ChildPicker childList={childList} child={child} onSelect={selectChild} />
      <FeeViewList memberships={memberships} />
    </>
  )
}
