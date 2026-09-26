// Các "cổng" kiểm tra quyền trước khi vào trang
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import { getRelations } from '../utils/relations'
import ForbiddenPage from '../pages/ForbiddenPage'

// Trang của người dùng thường. Admin vào đây sẽ bị chuyển về trang Admin.
export function RequireUser({ children }) {
  const { currentUser } = useAuth()
  if (!currentUser) return <ForbiddenPage />
  if (currentUser.isAdmin) return <Navigate to="/admin" replace />
  return children
}

// Trang chỉ dành cho Admin
export function RequireAdmin({ children }) {
  const { currentUser } = useAuth()
  if (!currentUser?.isAdmin) return <ForbiddenPage standalone />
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
