// Hộp thoại "Thêm học sinh" vào lớp (UC4 – 4.5, mở rộng UC5 – 5.1 Thêm hồ sơ)
// 2 cách:
//   (1) Chọn từ hồ sơ có sẵn của gia sư (ẩn hồ sơ đã có trong lớp), chọn được nhiều
//   (2) Tạo hồ sơ mới ngay (form rút gọn, chỉ bắt buộc Họ tên)
// Học sinh vào lớp NGAY (confirmed = false).
// Hồ sơ đã liên kết tài khoản -> TỰ tạo lời mời vào lớp gửi tới tài khoản đó.
import { useState } from 'react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { wait } from '../../utils/auth'
import { hasErrors } from '../../utils/validation'
import { todayISO } from '../../utils/format'
import { findPendingJoinInvitation } from '../../utils/classes'
import { createInvitation } from '../../utils/invitations'
import Modal from '../../components/common/Modal'
import Button from '../../components/common/Button'
import Tabs from '../../components/common/Tabs'
import StudentProfileFields, {
  emptyProfileForm, validateProfileForm, profileDataFromForm,
} from '../students/StudentProfileFields'

export default function AddStudentsModal({ classItem, onClose }) {
  const { db, setDb } = useData()
  const { currentUser } = useAuth()
  const { showToast } = useToast()

  const [tab, setTab] = useState('existing')
  const [selectedIds, setSelectedIds] = useState([])
  const [form, setForm] = useState(emptyProfileForm)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  // Hồ sơ có sẵn chưa từng ở trong lớp này
  // (hồ sơ đã bị gỡ thì dùng nút "Thêm lại" trong mục "Đã gỡ khỏi lớp")
  const memberIds = db.classMembers.filter((m) => m.classId === classItem.id).map((m) => m.studentId)
  const availableProfiles = db.studentProfiles.filter(
    (p) => p.tutorId === currentUser.id && !memberIds.includes(p.id)
  )

  function toggleSelect(id) {
    setSelectedIds(selectedIds.includes(id) ? selectedIds.filter((x) => x !== id) : [...selectedIds, id])
  }

  function handleFormChange(e) {
    const { name, value } = e.target
    setForm({ ...form, [name]: value })
    setErrors({ ...errors, [name]: '' })
  }

  // Thêm các hồ sơ vào lớp + tự tạo lời mời cho hồ sơ đã liên kết tài khoản
  function addProfilesToClass(baseDb, profiles) {
    const today = todayISO()
    const newMembers = profiles.map((p, index) => ({
      id: `m${Date.now()}_${index}`,
      classId: classItem.id,
      studentId: p.id,
      confirmed: false,
      status: 'active',
      customFee: null,
      joinedAt: today,
    }))
    const newInvitations = profiles
      .filter((p) => {
        const account = baseDb.users.find((u) => u.id === p.userId)
        return account && account.status === 'active' && !findPendingJoinInvitation(baseDb, p.id, classItem.id)
      })
      .map((p) =>
        createInvitation({
          type: 'join_class',
          tutorId: currentUser.id,
          studentId: p.id,
          classId: classItem.id,
          toUserId: p.userId,
        })
      )
    return {
      nextDb: {
        ...baseDb,
        classMembers: [...baseDb.classMembers, ...newMembers],
        invitations: [...baseDb.invitations, ...newInvitations],
      },
      inviteCount: newInvitations.length,
    }
  }

  function toastResult(addedCount, inviteCount) {
    let message = `Đã thêm ${addedCount} học sinh vào lớp.`
    if (inviteCount > 0) message += ` Đã gửi lời mời vào lớp tới ${inviteCount} tài khoản đã liên kết.`
    showToast(message)
  }

  async function handleAddExisting() {
    setSaving(true)
    await wait(400)
    const profiles = availableProfiles.filter((p) => selectedIds.includes(p.id))
    const { nextDb, inviteCount } = addProfilesToClass(db, profiles)
    setDb(nextDb)
    setSaving(false)
    toastResult(profiles.length, inviteCount)
    onClose()
  }

  async function handleCreateNew(e) {
    e.preventDefault()
    const newErrors = validateProfileForm(form)
    setErrors(newErrors)
    if (hasErrors(newErrors)) return

    setSaving(true)
    await wait(400)
    const newProfile = { id: `p${Date.now()}`, tutorId: currentUser.id, userId: null, birthYear: null, school: null, note: null, ...profileDataFromForm(form) }
    const withProfile = { ...db, studentProfiles: [...db.studentProfiles, newProfile] }
    const { nextDb } = addProfilesToClass(withProfile, [newProfile])
    setDb(nextDb)
    setSaving(false)
    toastResult(1, 0)
    onClose()
  }

  const footer =
    tab === 'existing' ? (
      <>
        <Button variant="secondary" onClick={onClose} disabled={saving}>Hủy</Button>
        <Button onClick={handleAddExisting} loading={saving} disabled={selectedIds.length === 0}>
          Thêm {selectedIds.length > 0 ? selectedIds.length : ''} học sinh
        </Button>
      </>
    ) : (
      <>
        <Button variant="secondary" onClick={onClose} disabled={saving}>Hủy</Button>
        <Button type="submit" form="new-profile-form" loading={saving}>Tạo hồ sơ và thêm vào lớp</Button>
      </>
    )

  return (
    <Modal open title={`Thêm học sinh vào lớp ${classItem.name}`} onClose={onClose} size="lg" footer={footer}>
      <Tabs
        className="mb-4"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: 'existing', label: 'Chọn hồ sơ có sẵn', count: availableProfiles.length },
          { value: 'new', label: 'Tạo hồ sơ mới' },
        ]}
      />

      {tab === 'existing' &&
        (availableProfiles.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            Không còn hồ sơ nào để thêm. Hãy chuyển sang "Tạo hồ sơ mới".
          </p>
        ) : (
          <ul className="max-h-80 divide-y divide-slate-100 overflow-y-auto rounded-lg border border-slate-200">
            {availableProfiles.map((p) => (
              <li key={p.id}>
                <label className="flex cursor-pointer items-center gap-3 px-4 py-3 hover:bg-slate-50">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(p.id)}
                    onChange={() => toggleSelect(p.id)}
                    className="h-4 w-4 accent-brand-600"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{p.fullName}</span>
                    <span className="block text-xs text-slate-500">
                      {p.grade || 'Chưa cập nhật lớp/khối'}
                      {p.userId ? ' · Đã liên kết tài khoản (sẽ tự gửi lời mời vào lớp)' : ''}
                    </span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        ))}

      {tab === 'new' && (
        <form id="new-profile-form" onSubmit={handleCreateNew} noValidate>
          <StudentProfileFields form={form} errors={errors} onChange={handleFormChange} compact />
        </form>
      )}
    </Modal>
  )
}
