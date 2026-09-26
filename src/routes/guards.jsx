// Các "cổng" kiểm tra quyền trước khi vào trang
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import { getRelations } from '../utils/relations'
import ForbiddenPage from '../pages/ForbiddenPage'

// Trang Đăng nhập / Đăng ký / Quên mật khẩu: chỉ dành cho người CHƯA đăng nhập.
// Đã đăng nhập -> chuyển vào trong (Admin vào /admin, người dùng thường vào /).
export function GuestOnly({ children }) {
  const { currentUser } = useAuth()
  if (currentUser) return <Navigate to={currentUser.isAdmin ? '/admin' : '/'} replace />
  return children
}

// Trang chỉ cần đăng nhập (mọi loại tài khoản, kể cả Admin) – dùng cho trang mở link /lien-ket/:code.
// Chưa đăng nhập -> về trang Đăng nhập, đăng nhập (hoặc đăng ký) xong quay lại đúng link.
export function RequireLogin({ children }) {
  const { currentUser } = useAuth()
  const location = useLocation()
  if (!currentUser) return <Navigate to="/dang-nhap" replace state={{ from: location.pathname }} />
  return children
}

// Trang của người dùng thường.
// Chưa đăng nhập -> về trang Đăng nhập (ghi nhớ trang đang mở để đăng nhập xong quay lại,
// vd bấm link liên kết /lien-ket/<mã> gia sư gửi). Admin vào đây -> chuyển về trang Admin.
export function RequireUser({ children }) {
  const { currentUser } = useAuth()
  const location = useLocation()
  if (!currentUser) {
    // Trang chủ "/" là trang mặc định nên không cần ghi nhớ
    const from = location.pathname === '/' ? undefined : location.pathname
    return <Navigate to="/dang-nhap" replace state={from ? { from } : undefined} />
  }
  if (currentUser.isAdmin) return <Navigate to="/admin" replace />
  return children
}

// Trang chỉ dành cho Admin.
// Chưa đăng nhập -> về trang Đăng nhập. Người dùng thường -> trang 403.
export function RequireAdmin({ children }) {
  const { currentUser } = useAuth()
  const location = useLocation()
  if (!currentUser) return <Navigate to="/dang-nhap" replace state={{ from: location.pathname }} />
  if (!currentUser.isAdmin) return <ForbiddenPage standalone />
  return children
}

// Trang yêu cầu có mối quan hệ: 'tutor' | 'student' | 'parent'
export function RequireRelation({ relation, children }) {
  const { currentUser } = useAuth()
  const { db } = useData()
  if (!relation) return children
  const relations = getRelations(db, currentUser.id)
  if (!relations[relation]) return <ForbiddenPage />
  return children
}
