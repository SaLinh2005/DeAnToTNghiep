// Trang Thông tin cá nhân – dùng chung cho người dùng thường (/tai-khoan)
// và Admin (/admin/tai-khoan-ca-nhan).
// - Chế độ xem: hiện Họ tên, Tên đăng nhập, SĐT, Email, Ngày tạo tài khoản
// - Bấm "Chỉnh sửa": sửa Họ tên, SĐT, Email (Tên đăng nhập KHÔNG được sửa)
import { useState } from 'react'
import { Pencil } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { wait } from '../../utils/auth'
import {
  validateFullName, validatePhone, validateEmail, hasErrors, FULL_NAME_MAX,
} from '../../utils/validation'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import FormField from '../../components/common/FormField'
import TextInput from '../../components/common/TextInput'
import Alert from '../../components/common/Alert'

// Đổi ngày '2026-05-10' -> '10/05/2026'
function formatDate(isoDate) {
  if (!isoDate) return '—'
  const [year, month, day] = isoDate.split('-')
  return `${day}/${month}/${year}`
}

// Lấy giá trị ban đầu của form từ tài khoản
function formFromUser(user) {
  return {
    fullName: user.fullName,
    phone: user.phone || '',
    email: user.email || '',
  }
}

// 1 dòng thông tin ở chế độ xem
function InfoRow({ label, value, note }) {
  return (
    <div className="grid gap-1 py-3 sm:grid-cols-3 sm:gap-4">
      <dt className="text-sm text-slate-500">{label}</dt>
      <dd className="text-sm font-medium sm:col-span-2">
        {value || <span className="font-normal text-slate-400">Chưa cập nhật</span>}
        {note && <p className="mt-0.5 text-xs font-normal text-slate-500">{note}</p>}
      </dd>
    </div>
  )
}

export default function ProfilePage() {
  const { db, setDb } = useData()
  const { currentUser } = useAuth()
  const { showToast } = useToast()

  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState(() => formFromUser(currentUser))
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  function handleChange(e) {
    const { name, value } = e.target
    setForm({ ...form, [name]: value })
    setErrors({ ...errors, [name]: '' })
  }

  function startEdit() {
    setForm(formFromUser(currentUser))
    setErrors({})
    setEditing(true)
  }

  // Hủy: trả lại giá trị cũ và thoát chế độ sửa
  function handleCancel() {
    setForm(formFromUser(currentUser))
    setErrors({})
    setEditing(false)
  }

  async function handleSave(e) {
    e.preventDefault()

    // Kiểm tra giống Đăng ký, bỏ qua chính tài khoản đang sửa khi kiểm tra trùng
    const newErrors = {
      fullName: validateFullName(form.fullName),
      phone: validatePhone(form.phone, db.users, currentUser.id),
      email: validateEmail(form.email, db.users, currentUser.id),
    }
    setErrors(newErrors)
    if (hasErrors(newErrors)) return

    setSaving(true)
    await wait(600)
    setDb({
      ...db,
      users: db.users.map((u) =>
        u.id === currentUser.id
          ? {
              ...u,
              fullName: form.fullName.trim(),
              phone: form.phone.trim() || null, // đổi SĐT không cần OTP
              email: form.email.trim() || null,
            }
          : u
      ),
    })
    setSaving(false)
    setEditing(false)
    showToast('Đã lưu thông tin cá nhân')
  }

  return (
    <>
      <PageHeader
        title="Thông tin cá nhân"
        description="Xem và cập nhật thông tin tài khoản của bạn."
        actions={
          !editing && (
            <Button variant="secondary" onClick={startEdit}>
              <Pencil size={16} /> Chỉnh sửa
            </Button>
          )
        }
      />

      <Card className="max-w-2xl">
        {!editing ? (
          // ----- CHẾ ĐỘ XEM -----
          <dl className="-my-3 divide-y divide-slate-100">
            <InfoRow label="Họ tên" value={currentUser.fullName} />
            <InfoRow label="Tên đăng nhập" value={currentUser.username} note="Tên đăng nhập không thể thay đổi." />
            <InfoRow label="Số điện thoại" value={currentUser.phone} />
            <InfoRow label="Email" value={currentUser.email} />
            <InfoRow label="Ngày tạo tài khoản" value={formatDate(currentUser.createdAt)} />
          </dl>
        ) : (
          // ----- CHẾ ĐỘ SỬA -----
          <form onSubmit={handleSave} noValidate className="space-y-4">
            <FormField label="Họ tên" htmlFor="fullName" required error={errors.fullName}>
              <TextInput
                id="fullName"
                name="fullName"
                value={form.fullName}
                onChange={handleChange}
                error={errors.fullName}
                maxLength={FULL_NAME_MAX}
                autoFocus
              />
            </FormField>

            <FormField label="Tên đăng nhập" htmlFor="username" hint="Tên đăng nhập không thể thay đổi.">
              <TextInput id="username" value={currentUser.username} disabled />
            </FormField>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Số điện thoại" htmlFor="phone" error={errors.phone}>
                <TextInput
                  id="phone"
                  name="phone"
                  type="tel"
                  inputMode="numeric"
                  value={form.phone}
                  onChange={handleChange}
                  error={errors.phone}
                  maxLength={10}
                  placeholder="vd: 0905123456"
                />
              </FormField>
              <FormField label="Email" htmlFor="email" error={errors.email}>
                <TextInput
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  error={errors.email}
                  placeholder="vd: an@gmail.com"
                />
              </FormField>
            </div>

            {!form.phone.trim() && (
              <Alert type="warning">
                Nếu không nhập số điện thoại, sau này bạn chỉ khôi phục được mật khẩu qua số điện
                thoại của phụ huynh đã liên kết.
              </Alert>
            )}

            <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
              <Button variant="secondary" onClick={handleCancel} disabled={saving}>
                Hủy
              </Button>
              <Button type="submit" loading={saving}>
                Lưu thay đổi
              </Button>
            </div>
          </form>
        )}
      </Card>
    </>
  )
}
