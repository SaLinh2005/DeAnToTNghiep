// Các "cổng" kiểm tra quyền trước khi vào trang
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import { getRelations } from '../utils/relations'
import ForbiddenPage from '../pages/TrangKhongCoQuyen'

// Trang Đăng nhập / Đăng ký: chỉ dành cho người CHƯA đăng nhập.
// Đã đăng nhập -> chuyển vào Trang chủ (Admin -> trang Quản trị).
export function GuestOnly({ children }) {
  const { currentUser } = useAuth()
  if (currentUser) return <Navigate to={currentUser.isAdmin ? '/admin' : '/'} replace />
  return children
}

// Trang của Admin (19/11/2026). Chưa đăng nhập -> Đăng nhập; tài khoản thường -> trang 403.
export function RequireAdmin({ children }) {
  const { currentUser } = useAuth()
  if (!currentUser) return <Navigate to="/dang-nhap" replace />
  if (!currentUser.isAdmin) return <ForbiddenPage />
  return children
}

// Trang chỉ cần đăng nhập – dùng cho trang mở link /lien-ket/:code.
// Chưa đăng nhập -> về trang Đăng nhập, đăng nhập (hoặc đăng ký) xong quay lại đúng link.
export function RequireLogin({ children }) {
  const { currentUser } = useAuth()
  const location = useLocation()
  if (!currentUser) return <Navigate to="/dang-nhap" replace state={{ from: location.pathname }} />
  if (currentUser.isAdmin) return <Navigate to="/admin" replace /> // Admin không liên kết hồ sơ
  return children
}

// Trang của người dùng thường.
// Chưa đăng nhập -> về trang Đăng nhập (ghi nhớ trang đang mở để đăng nhập xong quay lại,
// vd bấm link liên kết /lien-ket/<mã> gia sư gửi). Admin vào trang người dùng -> chuyển về trang Quản trị.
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

// Trang yêu cầu có mối quan hệ: 'tutor' | 'student' | 'parent'
export function RequireRelation({ relation, children }) {
  const { currentUser } = useAuth()
  const { db } = useData()
  if (!relation) return children
  const relations = getRelations(db, currentUser.id)
  if (!relations[relation]) return <ForbiddenPage />
  return children
}
