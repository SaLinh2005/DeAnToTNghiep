// Nhận xét giai đoạn phía học sinh / phụ huynh (UC14 – 14.4 Xem nhận xét của gia sư) – CHỈ XEM.
// Chỉ nhận xét của chính học sinh đó trong lớp đang xem, mới nhất trước.
import { useData } from '../../context/DataContext'
import { getPeriodComments, periodLabel } from '../../utils/comments'
import Card from '../../components/common/Card'
import { PeriodCommentBody } from './CommentParts'

export default function PeriodCommentsView({ classItem, profile, className = '' }) {
  const { db } = useData()
  const comments = getPeriodComments(db, classItem.id, profile.id)

  return (
    <Card title="Nhận xét giai đoạn" className={className}>
      {comments.length === 0 ? (
        <p className="text-sm text-slate-500">Chưa có nhận xét giai đoạn.</p>
      ) : (
        <ul className="space-y-4">
          {comments.map((c) => (
            <li key={c.id} className="rounded-lg border border-slate-200 p-4">
              <p className="mb-2 text-sm font-semibold">{periodLabel(c)}</p>
              <PeriodCommentBody comment={c} />
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
