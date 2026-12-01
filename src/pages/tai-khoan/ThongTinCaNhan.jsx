// Trang Thông tin cá nhân (/tai-khoan; Admin dùng chung ở /admin/thong-tin-ca-nhan – 19/11/2026, không có tài khoản nhận học phí).
// - Chế độ xem: hiện Họ tên, Tên đăng nhập, Email, Ngày tạo tài khoản (17/11/2026: bỏ SĐT của tài khoản)
// - Bấm "Chỉnh sửa": sửa Họ tên, Email (Tên đăng nhập KHÔNG được sửa)
// - Gia sư (đã tạo >= 1 lớp): phần "Tài khoản nhận học phí" (mã QR tự tạo) – 31/10/2026 GỘP vào cùng khung:
//   chế độ xem hiện mã QR + thông tin tài khoản; "Chỉnh sửa" sửa luôn 3 ô ngân hàng, lưu chung nút "Lưu" (để trống cả 3 ô = bỏ tài khoản).
import { useState } from 'react'
import { Pencil } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { wait } from '../../utils/auth'
import { formatDate } from '../../utils/format'
import { getRelations } from '../../utils/relations'
import {
  validateFullName, validateEmail, hasErrors, FULL_NAME_MAX, EMAIL_MAX,
} from '../../utils/validation'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import FormField from '../../components/common/FormField'
import TextInput from '../../components/common/TextInput'
import { BankAccountView, BankAccountFields, emptyBankForm } from '../hoc-phi/MaQrNhanHocPhi'
import { validateBankForm, bankFromForm } from '../../utils/bankQr'

// Lấy giá trị ban đầu của form từ tài khoản
function formFromUser(user) {
  return {
    fullName: user.fullName,
    email: user.email || '',
    bank: user.bankAccount ? { ...user.bankAccount } : emptyBankForm,
  }
}

// Cả 3 ô tài khoản ngân hàng đều trống -> không có tài khoản nhận học phí
function isBankEmpty(bank) {
  return !bank.bankBin && !bank.accountNumber.trim() && !bank.accountName.trim()
}

// Tiêu đề nhỏ của 1 phần trong khung
function PartTitle({ children }) {
  return <h3 className="mb-3 mt-6 border-t border-slate-100 pt-5 font-semibold">{children}</h3>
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

  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState(() => formFromUser(currentUser))
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const isTutor = getRelations(db, currentUser.id).tutor

  function handleChange(e) {
    const { name, value } = e.target
    setForm({ ...form, [name]: value })
    setErrors({ ...errors, [name]: '' })
  }

  // Đổi 1 ô của tài khoản ngân hàng (lỗi lưu chung trong errors.bank)
  function handleBankChange(name, value) {
    setForm({ ...form, bank: { ...form.bank, [name]: value } })
    setErrors({ ...errors, bank: { ...errors.bank, [name]: '' } })
  }

  function startEdit() {
    setForm(formFromUser(currentUser))
    setErrors({})
    setEditing(true)
  }

  async function handleSave(e) {
    e.preventDefault()

    // Kiểm tra giống Đăng ký, bỏ qua chính tài khoản đang sửa khi kiểm tra trùng
    const newErrors = {
      fullName: validateFullName(form.fullName),
      email: validateEmail(form.email, db.users, currentUser.id),
    }
    // Tài khoản ngân hàng: chỉ kiểm tra khi đã nhập ít nhất 1 ô
    const bankErrors = isTutor && !isBankEmpty(form.bank) ? validateBankForm(form.bank) : {}
    setErrors({ ...newErrors, bank: bankErrors })
    if (hasErrors(newErrors) || Object.keys(bankErrors).length > 0) return

    setSaving(true)
    await wait(600)
    setDb({
      ...db,
      users: db.users.map((u) =>
        u.id === currentUser.id
          ? {
              ...u,
              fullName: form.fullName.trim(),
              email: form.email.trim().toLowerCase() || null,
              // Gia sư: lưu luôn tài khoản nhận học phí (trống cả 3 ô = bỏ)
              ...(isTutor ? { bankAccount: isBankEmpty(form.bank) ? null : bankFromForm(form.bank) } : {}),
            }
          : u
      ),
    })
    setSaving(false)
    setEditing(false)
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
          <>
            <dl className="-my-3 divide-y divide-slate-100">
              <InfoRow label="Họ tên" value={currentUser.fullName} />
              <InfoRow label="Tên đăng nhập" value={currentUser.username} note="Tên đăng nhập không thể thay đổi." />
              <InfoRow label="Email" value={currentUser.email} />
              <InfoRow label="Ngày tạo tài khoản" value={formatDate(currentUser.createdAt)} />
            </dl>
            {isTutor && (
              <>
                <PartTitle>Tài khoản nhận học phí</PartTitle>
                <BankAccountView bank={currentUser.bankAccount || null} />
              </>
            )}
          </>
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

            <FormField label="Email" htmlFor="email" error={errors.email}>
              <TextInput
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                error={errors.email}
                maxLength={EMAIL_MAX}
                placeholder="vd: an.nguyen@gmail.com"
              />
            </FormField>

            {isTutor && (
              <>
                <PartTitle>Tài khoản nhận học phí</PartTitle>
                <BankAccountFields form={form.bank} errors={errors.bank || {}} onChange={handleBankChange} />
              </>
            )}

            <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
              <Button type="submit" loading={saving}>
                Lưu
              </Button>
            </div>
          </form>
        )}
      </Card>
    </>
  )
}
