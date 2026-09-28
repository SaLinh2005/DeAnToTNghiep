// Chi tiết nhận xét giai đoạn – phía gia sư (/day-hoc/nhan-xet/:id)
// Sau khi lưu có nút "Gửi qua Zalo" (mẫu Gửi nhận xét) và "Tải nhận xét" (mở trang in). Có nút Sửa (lớp đang dạy).
// KHÔNG có chức năng xóa nhận xét.
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, SearchX, Pencil, Send, Download } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { formatStamp, periodLabel } from '../../utils/comments'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import Button, { LinkButton } from '../../components/common/Button'
import EmptyState from '../../components/common/EmptyState'
import InfoRow from '../../components/common/InfoRow'
import ZaloSendModal from '../../components/common/ZaloSendModal'
import { PeriodSummaryBox, PeriodCommentBody } from './CommentParts'

export default function PeriodCommentDetailPage() {
  const { id } = useParams()
  const { db } = useData()
  const { currentUser } = useAuth()
  const [zaloOpen, setZaloOpen] = useState(false)

  const comment = db.periodComments.find((c) => c.id === id && c.tutorId === currentUser.id)
  const classItem = comment && db.classes.find((c) => c.id === comment.classId && c.tutorId === currentUser.id)
  const profile = comment && db.studentProfiles.find((p) => p.id === comment.studentId)

  if (!comment || !classItem || !profile) {
    return (
      <EmptyState
        icon={SearchX}
        title="Không tìm thấy nhận xét"
        description="Nhận xét không tồn tại hoặc không thuộc lớp của bạn."
        action={<LinkButton to="/day-hoc/nhan-xet" variant="secondary">Về danh sách nhận xét</LinkButton>}
      />
    )
  }

  return (
    <>
      <Link to="/day-hoc/nhan-xet" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-ink">
        <ArrowLeft size={16} /> Nhận xét
      </Link>
      <PageHeader
        title={`Nhận xét giai đoạn – ${profile.fullName}`}
        description={`${classItem.name} · ${periodLabel(comment)}`}
        actions={
          <>
            {classItem.status === 'active' && (
              <LinkButton to={`/day-hoc/nhan-xet/${comment.id}/sua`} variant="secondary">
                <Pencil size={16} /> Sửa
              </LinkButton>
            )}
            <Button variant="secondary" onClick={() => setZaloOpen(true)}>
              <Send size={16} /> Gửi qua Zalo
            </Button>
            <LinkButton to={`/day-hoc/nhan-xet/${comment.id}/in`}>
              <Download size={16} /> Tải nhận xét
            </LinkButton>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Thông tin" className="lg:col-span-1">
          <dl className="-my-3 divide-y divide-slate-100">
            <InfoRow label="Học sinh" value={profile.fullName} />
            <InfoRow label="Lớp" value={classItem.name} />
            <InfoRow label="Giai đoạn" value={periodLabel(comment)} />
            <InfoRow label="Ngày lập" value={formatStamp(comment.createdAt)} />
          </dl>
        </Card>
        <Card title="Nhận xét" className="lg:col-span-2">
          <div className="space-y-4">
            <PeriodSummaryBox classId={comment.classId} studentId={comment.studentId} fromDate={comment.fromDate} toDate={comment.toDate} />
            <PeriodCommentBody comment={comment} />
          </div>
        </Card>
      </div>

      {zaloOpen && (
        <ZaloSendModal
          template="comment"
          classItem={classItem}
          target={{ kind: 'period', comment }}
          profileIds={[profile.id]}
          onClose={() => setZaloOpen(false)}
        />
      )}
    </>
  )
}
