// Trang Quên mật khẩu – 3 bước:
//   Bước 1: nhập tên đăng nhập / SĐT -> tìm số điện thoại nhận mã
//   Bước 2: nhập mã xác thực 6 số (mô phỏng, KHÔNG hiện mã trên giao diện)
//   Bước 3: đặt mật khẩu mới
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { DEMO_OTP, findUserByLogin, findRecoveryPhone, maskPhone, wait } from '../../utils/auth'
import { validatePassword, validateConfirmPassword, hasErrors } from '../../utils/validation'
import FormField from '../../components/common/FormField'
import TextInput from '../../components/common/TextInput'
import PasswordInput from '../../components/common/PasswordInput'
import Alert from '../../components/common/Alert'
import Button from '../../components/common/Button'

const steps = ['Tài khoản', 'Mã xác thực', 'Mật khẩu mới']

// Thanh hiển thị đang ở bước mấy
function StepBar({ current }) {
  return (
    <ol className="mt-6 grid grid-cols-3 gap-2">
      {steps.map((label, index) => {
        const stepNumber = index + 1
        const active = stepNumber <= current
        return (
          <li key={label}>
            <div className={`h-1.5 rounded-full ${active ? 'bg-brand-600' : 'bg-slate-200'}`} />
            <p className={`mt-1.5 text-xs ${stepNumber === current ? 'font-medium text-brand-700' : 'text-slate-400'}`}>
              {stepNumber}. {label}
            </p>
          </li>
        )
      })}
    </ol>
  )
}

export default function ForgotPasswordPage() {
  const { db, setDb } = useData()
  const navigate = useNavigate()

  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)

  // Bước 1
  const [identifier, setIdentifier] = useState('')
  const [user, setUser] = useState(null) // tài khoản cần khôi phục
  const [recovery, setRecovery] = useState(null) // { phone, parentName }

  // Bước 2
  const [otp, setOtp] = useState('')
  const [resendMessage, setResendMessage] = useState('')

  // Bước 3
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('') // lỗi chung hiện trong khung đỏ

  // ----- Bước 1: tìm tài khoản và số điện thoại nhận mã -----
  async function handleFindAccount(e) {
    e.preventDefault()
    setFormError('')
    if (!identifier.trim()) {
      setErrors({ identifier: 'Vui lòng nhập tên đăng nhập hoặc số điện thoại.' })
      return
    }

    setLoading(true)
    await wait()
    setLoading(false)

    const found = findUserByLogin(db.users, identifier)
    if (!found) {
      setFormError('Không tìm thấy tài khoản với tên đăng nhập/SĐT này.')
      return
    }
    if (found.status === 'locked') {
      setFormError('Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên.')
      return
    }
    const phoneInfo = findRecoveryPhone(db, found)
    if (!phoneInfo) {
      setFormError(
        'Không thể khôi phục mật khẩu: tài khoản chưa có số điện thoại và chưa liên kết với phụ huynh nào có số điện thoại.'
      )
      return
    }

    // Mô phỏng gửi mã OTP -> sang bước 2
    setUser(found)
    setRecovery(phoneInfo)
    setStep(2)
  }

  // ----- Bước 2: kiểm tra mã xác thực -----
  async function handleCheckOtp(e) {
    e.preventDefault()
    setFormError('')
    setResendMessage('')
    if (otp.length !== 6) {
      setErrors({ otp: 'Vui lòng nhập đủ 6 chữ số.' })
      return
    }

    setLoading(true)
    await wait()
    setLoading(false)

    if (otp !== DEMO_OTP) {
      setFormError('Mã xác thực không đúng.')
      return
    }
    setStep(3)
  }

  // Gửi lại mã: chỉ hiện thông báo (mô phỏng)
  function handleResend() {
    setFormError('')
    setOtp('')
    setResendMessage(`Đã gửi lại mã xác thực tới số ${maskPhone(recovery.phone)}.`)
  }

  // ----- Bước 3: lưu mật khẩu mới -----
  async function handleResetPassword(e) {
    e.preventDefault()
    const newErrors = {
      password: validatePassword(password),
      confirmPassword: validateConfirmPassword(password, confirmPassword),
    }
    setErrors(newErrors)
    if (hasErrors(newErrors)) return

    setLoading(true)
    await wait()
    setDb({
      ...db,
      users: db.users.map((u) => (u.id === user.id ? { ...u, password } : u)),
    })
    setLoading(false)

    navigate('/dang-nhap', {
      state: {
        username: user.username,
        message: 'Đặt lại mật khẩu thành công. Vui lòng đăng nhập bằng mật khẩu mới.',
      },
    })
  }

  // Quay lại bước 1 để nhập tài khoản khác
  function backToStep1() {
    setStep(1)
    setOtp('')
    setErrors({})
    setFormError('')
    setResendMessage('')
  }

  return (
    <>
      <Link to="/dang-nhap" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-ink">
        <ArrowLeft size={16} /> Quay lại đăng nhập
      </Link>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight">Quên mật khẩu</h1>
      <StepBar current={step} />

      {formError && <Alert type="error" className="mt-6">{formError}</Alert>}

      {/* ----- BƯỚC 1 ----- */}
      {step === 1 && (
        <form onSubmit={handleFindAccount} noValidate className="mt-6 space-y-4">
          <p className="text-sm text-slate-500">
            Nhập tên đăng nhập hoặc số điện thoại. Mã xác thực sẽ được gửi tới số điện thoại của tài
            khoản, hoặc của phụ huynh đã liên kết nếu tài khoản không có số điện thoại.
          </p>
          <FormField label="Tên đăng nhập hoặc số điện thoại" htmlFor="identifier" error={errors.identifier}>
            <TextInput
              id="identifier"
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value)
                setErrors({})
              }}
              error={errors.identifier}
              placeholder="vd: giabao2011 hoặc 0905123456"
              autoFocus
            />
          </FormField>
          <Button type="submit" loading={loading} className="w-full">
            Gửi mã xác thực
          </Button>
        </form>
      )}

      {/* ----- BƯỚC 2 ----- */}
      {step === 2 && (
        <form onSubmit={handleCheckOtp} noValidate className="mt-6 space-y-4">
          <Alert type="info">
            Mã xác thực đã được gửi tới số <strong>{maskPhone(recovery.phone)}</strong>
            {recovery.parentName && <> (số của phụ huynh {recovery.parentName})</>}.
          </Alert>
          {resendMessage && <Alert type="success">{resendMessage}</Alert>}

          <FormField label="Mã xác thực (6 số)" htmlFor="otp" error={errors.otp}>
            <TextInput
              id="otp"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={otp}
              onChange={(e) => {
                // Chỉ giữ lại chữ số
                setOtp(e.target.value.replace(/\D/g, ''))
                setErrors({})
              }}
              error={errors.otp}
              placeholder="••••••"
              className="text-center text-lg tracking-[0.5em]"
              autoFocus
            />
          </FormField>

          <Button type="submit" loading={loading} className="w-full">
            Xác nhận
          </Button>

          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <button type="button" onClick={backToStep1} className="text-slate-500 hover:text-ink">
              Nhập tài khoản khác
            </button>
            <button type="button" onClick={handleResend} className="font-medium text-brand-600 hover:underline">
              Gửi lại mã
            </button>
          </div>
        </form>
      )}

      {/* ----- BƯỚC 3 ----- */}
      {step === 3 && (
        <form onSubmit={handleResetPassword} noValidate className="mt-6 space-y-4">
          <p className="text-sm text-slate-500">
            Đặt mật khẩu mới cho tài khoản <strong className="text-ink">{user.username}</strong>.
          </p>
          <FormField
            label="Mật khẩu mới"
            htmlFor="password"
            required
            error={errors.password}
            hint="Ít nhất 8 ký tự, gồm cả chữ và số."
          >
            <PasswordInput
              id="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                setErrors({ ...errors, password: '' })
              }}
              error={errors.password}
              autoComplete="new-password"
              autoFocus
            />
          </FormField>
          <FormField label="Nhập lại mật khẩu mới" htmlFor="confirmPassword" required error={errors.confirmPassword}>
            <PasswordInput
              id="confirmPassword"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value)
                setErrors({ ...errors, confirmPassword: '' })
              }}
              error={errors.confirmPassword}
              autoComplete="new-password"
            />
          </FormField>
          <Button type="submit" loading={loading} className="w-full">
            Đặt lại mật khẩu
          </Button>
        </form>
      )}
    </>
  )
}
