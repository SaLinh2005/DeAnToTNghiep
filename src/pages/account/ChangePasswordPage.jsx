// Trang Đổi mật khẩu – dùng chung cho người dùng thường (/doi-mat-khau)
// và Admin (/admin/doi-mat-khau). Đổi xong vẫn giữ đăng nhập.
import { useState } from 'react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { wait } from '../../utils/auth'
import { validatePassword, validateConfirmPassword, hasErrors } from '../../utils/validation'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import FormField from '../../components/common/FormField'
import PasswordInput from '../../components/common/PasswordInput'

const emptyForm = { currentPassword: '', newPassword: '', confirmPassword: '' }

export default function ChangePasswordPage() {
  const { db, setDb } = useData()
  const { currentUser } = useAuth()
  const { showToast } = useToast()

  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  function handleChange(e) {
    const { name, value } = e.target
    setForm({ ...form, [name]: value })
    setErrors({ ...errors, [name]: '' })
  }

  // Kiểm tra mật khẩu mới: đúng quy tắc và khác mật khẩu hiện tại
  function checkNewPassword() {
    const ruleError = validatePassword(form.newPassword)
    if (ruleError) return ruleError
    if (form.newPassword === form.currentPassword) return 'Mật khẩu mới phải khác mật khẩu hiện tại.'
    return ''
  }

  async function handleSubmit(e) {
    e.preventDefault()

    let currentError = ''
    if (!form.currentPassword) currentError = 'Vui lòng nhập mật khẩu hiện tại.'
    else if (form.currentPassword !== currentUser.password) currentError = 'Mật khẩu hiện tại không đúng.'

    const newErrors = {
      currentPassword: currentError,
      newPassword: checkNewPassword(),
      confirmPassword: validateConfirmPassword(form.newPassword, form.confirmPassword),
    }
    setErrors(newErrors)
    if (hasErrors(newErrors)) return

    setSaving(true)
    await wait(600)
    setDb({
      ...db,
      users: db.users.map((u) => (u.id === currentUser.id ? { ...u, password: form.newPassword } : u)),
    })
    setSaving(false)
    setForm(emptyForm) // xóa trắng form
    showToast('Đã đổi mật khẩu')
  }

  return (
    <>
      <PageHeader title="Đổi mật khẩu" description="Mật khẩu mới có ít nhất 8 ký tự, gồm cả chữ và số." />

      <Card className="max-w-lg">
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <FormField label="Mật khẩu hiện tại" htmlFor="currentPassword" required error={errors.currentPassword}>
            <PasswordInput
              id="currentPassword"
              name="currentPassword"
              value={form.currentPassword}
              onChange={handleChange}
              error={errors.currentPassword}
              autoComplete="current-password"
            />
          </FormField>

          <FormField
            label="Mật khẩu mới"
            htmlFor="newPassword"
            required
            error={errors.newPassword}
            hint="Ít nhất 8 ký tự, gồm cả chữ và số, khác mật khẩu hiện tại."
          >
            <PasswordInput
              id="newPassword"
              name="newPassword"
              value={form.newPassword}
              onChange={handleChange}
              error={errors.newPassword}
              autoComplete="new-password"
            />
          </FormField>

          <FormField label="Nhập lại mật khẩu mới" htmlFor="confirmPassword" required error={errors.confirmPassword}>
            <PasswordInput
              id="confirmPassword"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              error={errors.confirmPassword}
              autoComplete="new-password"
            />
          </FormField>

          <div className="flex justify-end pt-2">
            <Button type="submit" loading={saving} className="w-full sm:w-auto">
              Đổi mật khẩu
            </Button>
          </div>
        </form>
      </Card>
    </>
  )
}
