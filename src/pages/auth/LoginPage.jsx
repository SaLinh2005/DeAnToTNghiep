// Trang Đăng nhập: tên đăng nhập HOẶC số điện thoại + mật khẩu
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { checkLogin, wait } from '../../utils/auth'
import { hasErrors } from '../../utils/validation'
import FormField from '../../components/common/FormField'
import TextInput from '../../components/common/TextInput'
import PasswordInput from '../../components/common/PasswordInput'
import Alert from '../../components/common/Alert'
import Button from '../../components/common/Button'

export default function LoginPage() {
  const { db } = useData()
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  // Trang Đăng ký / Quên mật khẩu chuyển sang đây sẽ gửi kèm tên đăng nhập + lời nhắn.
  // fromState.from: trang người dùng đang mở trước khi bị chuyển về Đăng nhập (vd /lien-ket/<mã>).
  const fromState = location.state || {}
  const from = fromState.from || ''
  const isLinkPage = from.startsWith('/lien-ket/') // đang mở link liên kết của gia sư

  const [identifier, setIdentifier] = useState(fromState.username || '')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [loginError, setLoginError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoginError('')

    // 1. Kiểm tra bỏ trống
    const newErrors = {
      identifier: identifier.trim() ? '' : 'Vui lòng nhập tên đăng nhập hoặc số điện thoại.',
      password: password ? '' : 'Vui lòng nhập mật khẩu.',
    }
    setErrors(newErrors)
    if (hasErrors(newErrors)) return

    // 2. Kiểm tra thông tin đăng nhập
    setLoading(true)
    await wait()
    const result = checkLogin(db.users, identifier, password)
    setLoading(false)

    if (result.error) {
      setLoginError(result.error)
      return
    }

    // 3. Đăng nhập thành công:
    //    - Đang mở link liên kết -> quay lại đúng link (mọi tài khoản)
    //    - Trang khác -> quay lại nếu đúng khu vực của tài khoản
    //    - Còn lại: Admin vào /admin, người dùng thường vào /
    login(result.user.id)
    const isAdminPage = from.startsWith('/admin')
    let target = result.user.isAdmin ? '/admin' : '/'
    if (isLinkPage || (from && isAdminPage === result.user.isAdmin)) target = from
    navigate(target, { replace: true })
  }

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Đăng nhập</h1>
      <p className="mt-1 text-sm text-slate-500">Chào mừng bạn quay lại Sổ Gia Sư.</p>

      {from && !fromState.message && !loginError && (
        <Alert type="info" className="mt-6">
          {isLinkPage
            ? 'Vui lòng đăng nhập (hoặc đăng ký tài khoản) để mở link liên kết.'
            : 'Vui lòng đăng nhập để tiếp tục.'}
        </Alert>
      )}
      {fromState.message && !loginError && (
        <Alert type="success" className="mt-6">{fromState.message}</Alert>
      )}
      {loginError && <Alert type="error" className="mt-6">{loginError}</Alert>}

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <FormField label="Tên đăng nhập hoặc số điện thoại" htmlFor="identifier" error={errors.identifier}>
          <TextInput
            id="identifier"
            value={identifier}
            onChange={(e) => {
              setIdentifier(e.target.value)
              setErrors({ ...errors, identifier: '' })
            }}
            error={errors.identifier}
            placeholder="vd: lan.nguyen hoặc 0905123456"
            autoComplete="username"
            autoFocus={!fromState.username}
          />
        </FormField>

        <FormField label="Mật khẩu" htmlFor="password" error={errors.password}>
          <PasswordInput
            id="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              setErrors({ ...errors, password: '' })
            }}
            error={errors.password}
            placeholder="Nhập mật khẩu"
            autoComplete="current-password"
            autoFocus={!!fromState.username}
          />
        </FormField>

        <div className="flex justify-end">
          <Link to="/quen-mat-khau" className="text-sm font-medium text-brand-600 hover:underline">
            Quên mật khẩu?
          </Link>
        </div>

        <Button type="submit" loading={loading} className="w-full">
          Đăng nhập
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Chưa có tài khoản?{' '}
        <Link to="/dang-ky" state={from ? { from } : undefined} className="font-medium text-brand-600 hover:underline">
          Đăng ký
        </Link>
      </p>
    </>
  )
}
