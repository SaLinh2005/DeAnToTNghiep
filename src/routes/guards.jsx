// Các "cổng" kiểm tra quyền trước khi vào trang
import { Navigate } from 'react-router-dom'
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

// Trang của người dùng thường.
// Chưa đăng nhập -> về trang Đăng nhập. Admin vào đây -> chuyển về trang Admin.
export function RequireUser({ children }) {
  const { currentUser } = useAuth()
  if (!currentUser) return <Navigate to="/dang-nhap" replace />
  if (currentUser.isAdmin) return <Navigate to="/admin" replace />
  return children
}

// Trang chỉ dành cho Admin.
// Chưa đăng nhập -> về trang Đăng nhập. Người dùng thường -> trang 403.
export function RequireAdmin({ children }) {
  const { currentUser } = useAuth()
  if (!currentUser) return <Navigate to="/dang-nhap" replace />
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
