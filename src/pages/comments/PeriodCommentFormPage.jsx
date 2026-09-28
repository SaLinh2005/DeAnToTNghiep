// Thêm / Sửa nhận xét giai đoạn (UC13 – 13.2 Nhận xét giai đoạn, 13.3 Cập nhật nhận xét)
//   /day-hoc/nhan-xet/moi?lop=<id lớp>&hs=<id hồ sơ>  (chọn sẵn lớp / học sinh khi mở từ trang lớp, hồ sơ học sinh)
//   /day-hoc/nhan-xet/:id/sua
// - Bắt buộc: Lớp (đang dạy), Học sinh (đang trong lớp), Từ ngày, Đến ngày (>= Từ ngày), Nội dung.
// - Không bắt buộc: Điểm mạnh, Cần cải thiện. Khung "Tóm tắt giai đoạn" tự tính theo khoảng ngày.
// - KHÔNG có chức năng xóa nhận xét.
import { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, SearchX, School, Lock } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { wait } from '../../utils/auth'
import { todayISO } from '../../utils/format'
import { monthRange } from '../../utils/dates'
import { PERIOD_CONTENT_MAX, PERIOD_NOTE_MAX, validatePeriodForm, savePeriodComment } from '../../utils/comments'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import Button, { LinkButton } from '../../components/common/Button'
import FormField from '../../components/common/FormField'
import TextInput from '../../components/common/TextInput'
import TextArea from '../../components/common/TextArea'
import Select from '../../components/common/Select'
import EmptyState from '../../components/common/EmptyState'
import { PeriodSummaryBox } from './CommentParts'

// Hồ sơ học sinh đang trong lớp
function studentsOfClass(db, classId) {
  const ids = db.classMembers.filter((m) => m.classId === classId && m.status === 'active').map((m) => m.studentId)
  return db.studentProfiles.filter((p) => ids.includes(p.id))
}

export default function PeriodCommentFormPage() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { db, setDb } = useData()
  const { currentUser } = useAuth()
  const { showToast } = useToast()

  const editing = !!id
  const comment = editing ? db.periodComments.find((c) => c.id === id && c.tutorId === currentUser.id) : null
  const activeClasses = db.classes.filter((c) => c.tutorId === currentUser.id && c.status === 'active')

  // Giá trị ban đầu: nhận xét đang sửa, hoặc form trống (chọn sẵn lớp / học sinh từ đường dẫn nếu hợp lệ)
  const [form, setForm] = useState(() => {
    if (comment) {
      return {
        classId: comment.classId,
        studentId: comment.studentId,
        fromDate: comment.fromDate,
        toDate: comment.toDate,
        content: comment.content,
        strengths: comment.strengths || '',
        improvements: comment.improvements || '',
      }
    }
    const studentId = searchParams.get('hs') || ''
    let presetClass = activeClasses.find((c) => c.id === searchParams.get('lop'))
    if (!presetClass && studentId) presetClass = activeClasses.find((c) => studentsOfClass(db, c.id).some((p) => p.id === studentId))
    const inClass = presetClass && studentsOfClass(db, presetClass.id).some((p) => p.id === studentId)
    return {
      classId: presetClass?.id || '',
      studentId: inClass ? studentId : '',
      fromDate: monthRange(todayISO()).from,
      toDate: todayISO(),
      content: '',
      strengths: '',
      improvements: '',
    }
  })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  // ----- Không tìm thấy / không được sửa -----
  if (editing && !comment) {
    return (
      <EmptyState
        icon={SearchX}
        title="Không tìm thấy nhận xét"
        description="Nhận xét không tồn tại hoặc không thuộc lớp của bạn."
        action={<LinkButton to="/day-hoc/nhan-xet" variant="secondary">Về danh sách nhận xét</LinkButton>}
      />
    )
  }
  if (editing && db.classes.find((c) => c.id === comment.classId)?.status !== 'active') {
    return (
      <EmptyState
        icon={Lock}
        title="Lớp đã kết thúc nên nhận xét chỉ xem được."
        action={<LinkButton to={`/day-hoc/nhan-xet/${comment.id}`} variant="secondary">Xem nhận xét</LinkButton>}
      />
    )
  }
  if (!editing && activeClasses.length === 0) {
    return (
      <EmptyState
        icon={School}
        title="Bạn chưa có lớp đang dạy nào"
        action={<LinkButton to="/day-hoc/lop" variant="secondary">Về danh sách lớp</LinkButton>}
      />
    )
  }

  // Học sinh của lớp đang chọn (khi sửa: giữ cả học sinh của nhận xét dù đã rời lớp)
  let students = form.classId ? studentsOfClass(db, form.classId) : []
  if (comment && !students.some((p) => p.id === comment.studentId)) {
    const old = db.studentProfiles.find((p) => p.id === comment.studentId)
    if (old) students = [...students, old]
  }

  function setField(name, value) {
    setForm((old) => ({ ...old, [name]: value }))
    setErrors((old) => ({ ...old, [name]: '' }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const newErrors = validatePeriodForm(form)
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return
    setSaving(true)
    await wait(400)
    const result = savePeriodComment(db, currentUser.id, form, comment)
    setDb(result.db)
    setSaving(false)
    showToast(editing ? 'Đã cập nhật nhận xét giai đoạn' : 'Đã lưu nhận xét giai đoạn')
    // Lưu xong -> trang chi tiết có nút "Gửi qua Zalo" và "Tải nhận xét"
    navigate(`/day-hoc/nhan-xet/${result.comment.id}`, { replace: true })
  }

  return (
    <>
      <button onClick={() => navigate(-1)} className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-ink">
        <ArrowLeft size={16} /> Quay lại
      </button>
      <PageHeader title={editing ? 'Sửa nhận xét giai đoạn' : 'Thêm nhận xét giai đoạn'} />

      <form onSubmit={handleSubmit} noValidate className="max-w-3xl space-y-4">
        <Card title="Học sinh và giai đoạn">
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Lớp" htmlFor="classId" required error={errors.classId}>
                <Select
                  id="classId"
                  value={form.classId}
                  onChange={(e) => {
                    setField('classId', e.target.value)
                    setField('studentId', '')
                  }}
                  error={errors.classId}
                  disabled={editing}
                >
                  <option value="">-- Chọn lớp --</option>
                  {(editing ? db.classes.filter((c) => c.id === comment.classId) : activeClasses).map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </Select>
              </FormField>
              <FormField label="Học sinh" htmlFor="studentId" required error={errors.studentId}>
                <Select
                  id="studentId"
                  value={form.studentId}
                  onChange={(e) => setField('studentId', e.target.value)}
                  error={errors.studentId}
                  disabled={editing || !form.classId}
                >
                  <option value="">-- Chọn học sinh --</option>
                  {students.map((p) => (
                    <option key={p.id} value={p.id}>{p.fullName}</option>
                  ))}
                </Select>
              </FormField>
              <FormField label="Từ ngày" htmlFor="fromDate" required error={errors.fromDate}>
                <TextInput id="fromDate" type="date" value={form.fromDate} onChange={(e) => setField('fromDate', e.target.value)} error={errors.fromDate} />
              </FormField>
              <FormField label="Đến ngày" htmlFor="toDate" required error={errors.toDate}>
                <TextInput id="toDate" type="date" min={form.fromDate || undefined} value={form.toDate} onChange={(e) => setField('toDate', e.target.value)} error={errors.toDate} />
              </FormField>
            </div>
            <PeriodSummaryBox classId={form.classId} studentId={form.studentId} fromDate={form.fromDate} toDate={form.toDate} />
          </div>
        </Card>

        <Card title="Nội dung nhận xét">
          <div className="space-y-4">
            <FormField label="Nội dung" htmlFor="content" required error={errors.content}>
              <TextArea
                id="content"
                rows={5}
                maxLength={PERIOD_CONTENT_MAX}
                value={form.content}
                onChange={(e) => setField('content', e.target.value)}
                error={errors.content}
                placeholder="Nhận xét chung về quá trình học của học sinh trong giai đoạn này..."
              />
            </FormField>
            <FormField label="Điểm mạnh" htmlFor="strengths" hint="Không bắt buộc.">
              <TextArea id="strengths" rows={2} maxLength={PERIOD_NOTE_MAX} value={form.strengths} onChange={(e) => setField('strengths', e.target.value)} />
            </FormField>
            <FormField label="Cần cải thiện" htmlFor="improvements" hint="Không bắt buộc.">
              <TextArea id="improvements" rows={2} maxLength={PERIOD_NOTE_MAX} value={form.improvements} onChange={(e) => setField('improvements', e.target.value)} />
            </FormField>
          </div>
        </Card>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => navigate(-1)} disabled={saving}>Hủy</Button>
          <Button type="submit" loading={saving}>{editing ? 'Lưu thay đổi' : 'Lưu nhận xét'}</Button>
        </div>
      </form>
    </>
  )
}
