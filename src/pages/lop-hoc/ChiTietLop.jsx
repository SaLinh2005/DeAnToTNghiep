// UC4 – Chi tiết lớp (/day-hoc/lop/:id)
// Chỉ gia sư tạo lớp mới xem được; lớp của gia sư khác -> "không tìm thấy".
// Nút: Sửa lớp học, Kết thúc lớp (lớp đang dạy) / Mở lại lớp (lớp đã kết thúc).
import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Pencil, Flag, RotateCcw, SearchX } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { formatDate, formatSchedule, formatFee, FEE_TYPES, todayISO } from '../../utils/format'
import { classPolicies } from '../../utils/feePolicies'
import { addDays } from '../../utils/dates'
import { findScheduleConflict, describeAbsenceRule } from '../../utils/classes'
import { keepPastSessions } from '../../utils/sessions'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import Button, { LinkButton } from '../../components/common/Button'
import EmptyState from '../../components/common/EmptyState'
import Badge from '../../components/common/Badge'
import Alert from '../../components/common/Alert'
import Tabs from '../../components/common/Tabs'
import InfoRow from '../../components/common/InfoRow'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import OnlineLinkText from '../../components/common/OnlineLinkText'
import ClassStudentsTab from './TabHocSinhLop'
import ClassSessionsTab from './TabBuoiHocLop'
import ClassAttendanceTab from './TabDiemDanhLop'

export default function ClassDetailPage() {
  const { id } = useParams()
  const { db, setDb } = useData()
  const { currentUser } = useAuth()
  const { showToast } = useToast()

  // 21/10/2026: bỏ tab Bài tập (chuyển ra menu "Bài tập" – xem mọi lớp)
  // 14/11/2026: ?tab=diem-danh (&ngay=YYYY-MM-DD) -> mở sẵn tab Điểm danh đúng tháng (nút "Điểm danh" ở Chi tiết buổi học, Trang chủ)
  const [searchParams] = useSearchParams()
  const [tab, setTab] = useState(searchParams.get('tab') === 'diem-danh' ? 'attendance' : 'students')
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
      setReopenError(`Không mở lại được. ${conflict}`)
      return
    }
    setReopenError('')
    // Giữ các buổi tới ngày kết thúc cũ; buổi theo lịch chỉ sinh lại từ hôm nay (không sinh buổi trong thời gian lớp đã kết thúc)
    const kept = keepPastSessions(db, classItem, classItem.endDate)
    setDb({
      ...kept,
      classes: kept.classes.map((c) => (c.id === classItem.id ? { ...c, status: 'active', endDate: null, scheduleFrom: todayISO() } : c)),
    })
    showToast(`Đã mở lại lớp ${classItem.name}`)
  }

  const rules = classItem.feeRules
  // Các chính sách học phí trước đây (đổi học phí thì mức cũ vẫn dùng cho buổi / tháng trước ngày đổi – 21/11/2026)
  const policies = classPolicies(db, classItem.id)
  const oldPolicies = policies.slice(0, -1).map((p, i) => ({ ...p, toDate: addDays(policies[i + 1].fromDate, -1) })).reverse()

  return (
    <>
      <Link to="/day-hoc/lop" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-ink">
        <ArrowLeft size={16} /> Danh sách lớp
      </Link>

      <PageHeader
        title={classItem.name}
        actions={
          isActive ? (
            <>
              <LinkButton to={`/day-hoc/lop/${classItem.id}/sua`} variant="secondary">
                <Pencil size={16} /> Sửa lớp học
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
        <Alert type="info" className="mb-4">Lớp đã kết thúc, chỉ xem được.</Alert>
      )}

      {/* ----- Thông tin lớp ----- */}
      <Card title="Thông tin lớp" actions={isActive ? <Badge color="green">Đang dạy</Badge> : <Badge color="gray">Đã kết thúc</Badge>}>
        <dl className="-my-3 grid divide-y divide-slate-100 lg:grid-cols-2 lg:gap-x-8 lg:divide-y-0">
          <InfoRow label="Lịch cố định" value={formatSchedule(classItem.schedule)} />
          <InfoRow label="Học phí" value={`${FEE_TYPES[classItem.feeType].label} – ${formatFee(classItem.feeType, classItem.feeAmount)}`} />
          {classItem.feeType === 'per_session' && rules && (
            <InfoRow label="Tính phí khi vắng" value={describeAbsenceRule(rules.absent)} />
          )}
          {oldPolicies.length > 0 && (
            <InfoRow label="Học phí trước đây">
              <ul className="space-y-0.5">
                {oldPolicies.map((p) => (
                  <li key={p.id}>
                    {formatDate(p.fromDate)} – {formatDate(p.toDate)}: {FEE_TYPES[p.feeType].label} – {formatFee(p.feeType, p.feeAmount)}
                  </li>
                ))}
              </ul>
            </InfoRow>
          )}
          <InfoRow label="Ngày bắt đầu" value={formatDate(classItem.startDate)} />
          <InfoRow label="Kết thúc dự kiến" value={classItem.expectedEndDate ? formatDate(classItem.expectedEndDate) : null} />
          {!isActive && <InfoRow label="Ngày kết thúc" value={formatDate(classItem.endDate)} />}
          <InfoRow label="Link học online">
            {/* Chỉ hiện đường link + nút Sao chép (không bấm mở trang) */}
            {classItem.onlineLink ? <OnlineLinkText link={classItem.onlineLink} /> : null}
          </InfoRow>
          <InfoRow label="Ghi chú" value={classItem.note} />
        </dl>
      </Card>

      {/* ----- Các tab ----- */}
      <Tabs
        className="mb-4 mt-6"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: 'students', label: 'Học sinh' },
          { value: 'sessions', label: 'Buổi học' },
          { value: 'attendance', label: 'Điểm danh' },
          // 14/11/2026: bỏ tab Học phí (xem học phí ở menu Học phí, lọc theo lớp)
        ]}
      />
      {tab === 'students' ? (
        <ClassStudentsTab classItem={classItem} />
      ) : tab === 'sessions' ? (
        <ClassSessionsTab classItem={classItem} />
      ) : (
        <ClassAttendanceTab classItem={classItem} initialDate={searchParams.get('ngay')} />
      )}

      <ConfirmDialog
        open={confirm === 'end'}
        title="Kết thúc lớp"
        message={`Kết thúc lớp ${classItem.name}?`}
        confirmText="Kết thúc lớp"
        danger
        onConfirm={handleEnd}
        onCancel={() => setConfirm(null)}
      />
      <ConfirmDialog
        open={confirm === 'reopen'}
        title="Mở lại lớp"
        message={`Mở lại lớp ${classItem.name}?`}
        confirmText="Mở lại lớp"
        onConfirm={handleReopen}
        onCancel={() => setConfirm(null)}
      />
    </>
  )
}
