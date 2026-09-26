// UC5 – Thêm hồ sơ (/day-hoc/hoc-sinh/moi) và Sửa hồ sơ (/day-hoc/hoc-sinh/:id/sua)
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, SearchX } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { wait } from '../../utils/auth'
import { hasErrors } from '../../utils/validation'
import { addProfileWithLinks } from '../../utils/inviteLinks'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import Button, { LinkButton } from '../../components/common/Button'
import EmptyState from '../../components/common/EmptyState'
import StudentProfileFields, {
  emptyProfileForm, formFromProfile, validateProfileForm, profileDataFromForm,
} from './StudentProfileFields'

export default function StudentFormPage() {
  const { id } = useParams() // có id = đang sửa
  const { db, setDb } = useData()
  const { currentUser } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  // Chỉ sửa được hồ sơ của chính mình
  const profile = id ? db.studentProfiles.find((p) => p.id === id && p.tutorId === currentUser.id) : null

  const [form, setForm] = useState(() => (profile ? formFromProfile(profile) : emptyProfileForm))
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  if (id && !profile) {
    return (
      <EmptyState
        icon={SearchX}
        title="Không tìm thấy hồ sơ học sinh"
        description="Hồ sơ không tồn tại hoặc không thuộc về bạn."
        action={<LinkButton to="/day-hoc/hoc-sinh" variant="secondary">Về danh sách học sinh</LinkButton>}
      />
    )
  }

  const backTo = profile ? `/day-hoc/hoc-sinh/${profile.id}` : '/day-hoc/hoc-sinh'

  function handleChange(e) {
    const { name, value } = e.target
    setForm({ ...form, [name]: value })
    setErrors({ ...errors, [name]: '' })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const newErrors = validateProfileForm(form)
    setErrors(newErrors)
    if (hasErrors(newErrors)) return

    setSaving(true)
    await wait()
    const data = profileDataFromForm(form)

    if (profile) {
      setDb({
        ...db,
        studentProfiles: db.studentProfiles.map((p) => (p.id === profile.id ? { ...p, ...data } : p)),
      })
      showToast('Đã lưu hồ sơ học sinh')
      navigate(`/day-hoc/hoc-sinh/${profile.id}`)
    } else {
      const newProfile = { id: `p${Date.now()}`, tutorId: currentUser.id, userId: null, ...data }
      setDb(addProfileWithLinks(db, newProfile).db) // lưu hồ sơ + tạo link hồ sơ, link phụ huynh
      showToast('Đã thêm hồ sơ học sinh')
      navigate(`/day-hoc/hoc-sinh/${newProfile.id}`)
    }
  }

  return (
    <>
      <Link to={backTo} className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-ink">
        <ArrowLeft size={16} /> Quay lại
      </Link>
      <PageHeader
        title={profile ? 'Sửa hồ sơ học sinh' : 'Thêm hồ sơ học sinh'}
        description="Chỉ bắt buộc Họ tên. Hồ sơ dùng được để xếp lớp, điểm danh, tính học phí dù học sinh chưa có tài khoản."
      />
      <Card className="max-w-2xl">
        <form onSubmit={handleSubmit} noValidate>
          <StudentProfileFields form={form} errors={errors} onChange={handleChange} />
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <LinkButton to={backTo} variant="secondary">Hủy</LinkButton>
            <Button type="submit" loading={saving}>{profile ? 'Lưu thay đổi' : 'Thêm hồ sơ'}</Button>
          </div>
        </form>
      </Card>
    </>
  )
}
