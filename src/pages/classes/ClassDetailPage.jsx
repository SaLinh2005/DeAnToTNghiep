// UC4 – Chi tiết lớp (/day-hoc/lop/:id)
// Chỉ gia sư tạo lớp mới xem được; lớp của gia sư khác -> "không tìm thấy".
// Nút: Sửa, Kết thúc lớp (lớp đang dạy) / Mở lại lớp (lớp đã kết thúc).
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil, Flag, RotateCcw, SearchX, Hammer } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { formatDate, formatSchedule, formatFee, FEE_TYPES, todayISO } from '../../utils/format'
import { findScheduleConflict, describeAbsenceRule } from '../../utils/classes'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import Button, { LinkButton } from '../../components/common/Button'
import EmptyState from '../../components/common/EmptyState'
import Badge from '../../components/common/Badge'
import Alert from '../../components/common/Alert'
import Tabs from '../../components/common/Tabs'
import InfoRow from '../../components/common/InfoRow'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import ClassStudentsTab from './ClassStudentsTab'
import ClassSessionsTab from './ClassSessionsTab'
import InviteLinkBox from '../links/InviteLinkBox'
import ClassAssignmentsTab from '../assignments/ClassAssignmentsTab'

// Các tab chưa làm: hiện thông báo giai đoạn sẽ làm
const LATER_TABS = {
  fees: { label: 'Học phí', phase: '5f' },
}

export default function ClassDetailPage() {
  const { id } = useParams()
  const { db, setDb } = useData()
  const { currentUser } = useAuth()
  const { showToast } = useToast()

  const [tab, setTab] = useState('students')
  const [confirm, setConfirm] = useState(null) // 'end' | 'reopen' | null
  const [reopenError, setReopenError] = useState('')

  const classItem = db.classes.find((c) => c.id === id && c.tutorId === currentUser.id)

  if (!classItem) {
    return (
      <EmptyState
        icon={SearchX}
        title="Không tìm thấy lớp học"
        description="Lớp không tồn tại hoặc không thuộc về bạn."
        action={<LinkButton to="/day-hoc/lop" variant="secondary">Về danh sách lớp</LinkButton>}
      />
    )
  }

  const isActive = classItem.status === 'active'

  // Kết thúc lớp: status 'ended', endDate = hôm nay
  function handleEnd() {
    setDb({
      ...db,
      classes: db.classes.map((c) => (c.id === classItem.id ? { ...c, status: 'ended', endDate: todayISO() } : c)),
    })
    setConfirm(null)
    showToast(`Đã kết thúc lớp ${classItem.name}`)
  }

  // Mở lại lớp: kiểm tra trùng lịch như khi tạo/sửa lớp
  function handleReopen() {
    const conflict = findScheduleConflict(db, currentUser.id, classItem.schedule, classItem.id)
    setConfirm(null)
    if (conflict) {
      setReopenError(`Không thể mở lại lớp. ${conflict} Hãy sửa lịch của lớp đang dạy bị trùng trước.`)
      return
    }
    setReopenError('')
    setDb({
      ...db,
      classes: db.classes.map((c) => (c.id === classItem.id ? { ...c, status: 'active', endDate: null } : c)),
    })
    showToast(`Đã mở lại lớp ${classItem.name}`)
  }

  const rules = classItem.feeRules

  return (
    <>
      <Link to="/day-hoc/lop" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-ink">
        <ArrowLeft size={16} /> Danh sách lớp
      </Link>

      <PageHeader
        title={classItem.name}
        description={classItem.subject}
        actions={
          isActive ? (
            <>
              <LinkButton to={`/day-hoc/lop/${classItem.id}/sua`} variant="secondary">
                <Pencil size={16} /> Sửa
              </LinkButton>
              <Button variant="danger" onClick={() => setConfirm('end')}>
                <Flag size={16} /> Kết thúc lớp
              </Button>
            </>
          ) : (
            <Button onClick={() => setConfirm('reopen')}>
              <RotateCcw size={16} /> Mở lại lớp
            </Button>
          )
        }
      />

      {reopenError && <Alert type="error" className="mb-4">{reopenError}</Alert>}
      {!isActive && (
        <Alert type="info" className="mb-4">Lớp đã kết thúc nên chỉ xem được. Bấm "Mở lại lớp" nếu muốn tiếp tục dạy.</Alert>
      )}

      {/* ----- Thông tin lớp ----- */}
      <Card title="Thông tin lớp" actions={isActive ? <Badge color="green">Đang dạy</Badge> : <Badge color="gray">Đã kết thúc</Badge>}>
        <dl className="-my-3 grid divide-y divide-slate-100 lg:grid-cols-2 lg:gap-x-8 lg:divide-y-0">
          <InfoRow label="Môn học" value={classItem.subject} />
          <InfoRow label="Lịch cố định" value={formatSchedule(classItem.schedule)} />
          <InfoRow label="Học phí" value={`${FEE_TYPES[classItem.feeType].label} – ${formatFee(classItem.feeType, classItem.feeAmount)}`} />
          {classItem.feeType === 'per_session' && rules && (
            <InfoRow label="Tính phí khi vắng">
              <span className="block">Có phép: {describeAbsenceRule(rules.excused)}</span>
              <span className="block">Không phép: {describeAbsenceRule(rules.unexcused)}</span>
            </InfoRow>
          )}
          <InfoRow label="Ngày bắt đầu" value={formatDate(classItem.startDate)} />
          <InfoRow label="Kết thúc dự kiến" value={classItem.expectedEndDate ? formatDate(classItem.expectedEndDate) : null} />
          {!isActive && <InfoRow label="Ngày kết thúc" value={formatDate(classItem.endDate)} />}
          <InfoRow label="Link học online">
            {classItem.onlineLink ? (
              <a
                href={classItem.onlineLink}
                target="_blank"
                rel="noopener noreferrer"
                className="break-all text-brand-700 hover:underline"
              >
                {classItem.onlineLink}
              </a>
            ) : null}
          </InfoRow>
          <InfoRow label="Ghi chú" value={classItem.note} />
        </dl>
      </Card>

      {/* ----- Link tham gia lớp (ẩn khi lớp đã kết thúc) ----- */}
      {isActive && (
        <Card title="Link tham gia lớp" className="mt-4">
          <p className="mb-3 text-sm text-slate-500">
            Gửi link này cho học sinh đã có tài khoản (hoặc sẽ đăng ký). Học sinh đăng nhập, bấm Xác nhận là vào lớp.
            Học sinh đã có hồ sơ chưa liên kết thì dùng "Link liên kết tài khoản" trong tab Học sinh.
          </p>
          <InviteLinkBox type="class" classItem={classItem} />
        </Card>
      )}

      {/* ----- Các tab ----- */}
      <Tabs
        className="mb-4 mt-6"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: 'students', label: 'Học sinh' },
          { value: 'sessions', label: 'Buổi học' },
          { value: 'homework', label: 'Bài tập' },
          ...Object.entries(LATER_TABS).map(([value, t]) => ({ value, label: t.label })),
        ]}
      />
      {tab === 'students' ? (
        <ClassStudentsTab classItem={classItem} />
      ) : tab === 'sessions' ? (
        <ClassSessionsTab classItem={classItem} />
      ) : tab === 'homework' ? (
        <ClassAssignmentsTab classItem={classItem} />
      ) : (
        <EmptyState
          icon={Hammer}
          title={`Sẽ làm ở giai đoạn ${LATER_TABS[tab].phase}`}
          description={`Chức năng "${LATER_TABS[tab].label}" của lớp đang được xây dựng.`}
        />
      )}

      <ConfirmDialog
        open={confirm === 'end'}
        title="Kết thúc lớp"
        message={`Kết thúc lớp ${classItem.name}? Lớp sẽ chỉ xem được, không sửa, thêm hay gỡ học sinh được nữa. Bạn có thể mở lại lớp sau.`}
        confirmText="Kết thúc lớp"
        danger
        onConfirm={handleEnd}
        onCancel={() => setConfirm(null)}
      />
      <ConfirmDialog
        open={confirm === 'reopen'}
        title="Mở lại lớp"
        message={`Mở lại lớp ${classItem.name}? Lớp sẽ trở lại trạng thái đang dạy.`}
        confirmText="Mở lại lớp"
        onConfirm={handleReopen}
        onCancel={() => setConfirm(null)}
      />
    </>
  )
}
