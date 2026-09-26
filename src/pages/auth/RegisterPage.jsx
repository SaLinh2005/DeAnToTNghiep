// Trang Đăng ký tài khoản (tài khoản chung: dạy, học, làm phụ huynh đều dùng được)
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useData } from '../../context/DataContext'
import { createUser, wait } from '../../utils/auth'
import {
  validateFullName, validateUsername, validatePassword, validateConfirmPassword,
  validatePhone, validateEmail, hasErrors, FULL_NAME_MAX,
} from '../../utils/validation'
import FormField from '../../components/common/FormField'
import TextInput from '../../components/common/TextInput'
import PasswordInput from '../../components/common/PasswordInput'
import Alert from '../../components/common/Alert'
import Button from '../../components/common/Button'

const emptyForm = {
  fullName: '',
  username: '',
  phone: '',
  email: '',
  password: '',
  confirmPassword: '',
}

export default function RegisterPage() {
  const { db, setDb } = useData()
  const navigate = useNavigate()
  const location = useLocation()
  // Trang đang mở trước đó (vd link liên kết) -> đăng ký, đăng nhập xong quay lại
  const from = location.state?.from

  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  // Cập nhật 1 ô và xóa lỗi cũ của ô đó
  function handleChange(e) {
    const { name, value } = e.target
    setForm({ ...form, [name]: value })
    setErrors({ ...errors, [name]: '' })
  }

  async function handleSubmit(e) {
    e.preventDefault()

    // 1. Kiểm tra từng ô
    const newErrors = {
      fullName: validateFullName(form.fullName),
      username: validateUsername(form.username, db.users),
      phone: validatePhone(form.phone, db.users),
      email: validateEmail(form.email, db.users),
      password: validatePassword(form.password),
      confirmPassword: validateConfirmPassword(form.password, form.confirmPassword),
    }
    setErrors(newErrors)
    if (hasErrors(newErrors)) return

    // 2. Lưu tài khoản mới
    setLoading(true)
    await wait()
    const newUser = createUser(form)
    setDb({ ...db, users: [...db.users, newUser] })
    setLoading(false)

    // 3. Chuyển về Đăng nhập, điền sẵn tên đăng nhập
    navigate('/dang-nhap', {
      state: {
        username: newUser.username,
        message: 'Đăng ký thành công! Vui lòng đăng nhập để bắt đầu sử dụng.',
        from,
      },
    })
  }

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Tạo tài khoản</h1>
      <p className="mt-1 text-sm text-slate-500">
        Một tài khoản dùng chung để dạy, học hoặc theo dõi việc học của con.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <FormField label="Họ tên" htmlFor="fullName" required error={errors.fullName}>
          <TextInput
            id="fullName"
            name="fullName"
            value={form.fullName}
            onChange={handleChange}
            error={errors.fullName}
            maxLength={FULL_NAME_MAX}
            placeholder="vd: Nguyễn Văn An"
            autoComplete="name"
            autoFocus
          />
        </FormField>

        <FormField
          label="Tên đăng nhập"
          htmlFor="username"
          required
          error={errors.username}
          hint="4-30 ký tự: chữ thường không dấu, số, dấu chấm, gạch dưới."
        >
          <TextInput
            id="username"
            name="username"
            value={form.username}
            onChange={handleChange}
            error={errors.username}
            maxLength={30}
            placeholder="vd: an.nguyen"
            autoComplete="username"
          />
        </FormField>

        {/* SĐT và Email không bắt buộc: xếp 2 cột trên màn hình rộng */}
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
              autoComplete="tel"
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
              autoComplete="email"
            />
          </FormField>
        </div>

        {!form.phone.trim() && (
          <Alert type="warning">
            Nếu không nhập số điện thoại, sau này bạn chỉ khôi phục được mật khẩu qua số điện
            thoại của phụ huynh đã liên kết.
          </Alert>
        )}

        <FormField
          label="Mật khẩu"
          htmlFor="password"
          required
          error={errors.password}
          hint="Ít nhất 8 ký tự, gồm cả chữ và số."
        >
          <PasswordInput
            id="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            error={errors.password}
            autoComplete="new-password"
          />
        </FormField>

        <FormField label="Nhập lại mật khẩu" htmlFor="confirmPassword" required error={errors.confirmPassword}>
          <PasswordInput
            id="confirmPassword"
            name="confirmPassword"
            value={form.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
            autoComplete="new-password"
          />
        </FormField>

        <Button type="submit" loading={loading} className="w-full">
          Đăng ký
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Đã có tài khoản?{' '}
        <Link to="/dang-nhap" state={from ? { from } : undefined} className="font-medium text-brand-600 hover:underline">
          Đăng nhập
        </Link>
      </p>
    </>
  )
}
