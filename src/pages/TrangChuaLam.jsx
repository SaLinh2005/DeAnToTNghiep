// Trang tạm cho các chức năng chưa làm. Sẽ được thay dần qua từng giai đoạn.
import { Hammer } from 'lucide-react'
import PageHeader from '../components/common/PageHeader'
import EmptyState from '../components/common/EmptyState'

export default function PlaceholderPage({ title, phase }) {
  return (
    <>
      <PageHeader title={title} />
      <EmptyState
        icon={Hammer}
        title="Màn hình đang được xây dựng"
        description={`Chức năng "${title}" sẽ được làm ở Giai đoạn ${phase}.`}
      />
    </>
  )
}
