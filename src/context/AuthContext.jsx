// Quản lý người dùng đang đăng nhập (mô phỏng, lưu id tài khoản vào LocalStorage).
// - login(userId): ghi nhận đăng nhập
// - logout(): đăng xuất
// - currentUser: tài khoản đang đăng nhập, null nếu chưa đăng nhập
//   (tài khoản bị khóa giữa chừng cũng coi như đã đăng xuất)
import { createContext, useContext, useEffect, useState } from 'react'
import { useData } from './DataContext'
import { isLocked } from '../utils/auth'

const AuthContext = createContext(null)
const USER_KEY = 'sogiasu_current_user'

export function AuthProvider({ children }) {
  const { db } = useData()
  const [currentUserId, setCurrentUserId] = useState(() => localStorage.getItem(USER_KEY))

  // Lưu / xóa id người dùng trong LocalStorage mỗi khi thay đổi
  useEffect(() => {
    if (currentUserId) localStorage.setItem(USER_KEY, currentUserId)
    else localStorage.removeItem(USER_KEY)
  }, [currentUserId])

  const foundUser = db.users.find((u) => u.id === currentUserId)
  // Chỉ tính là đang đăng nhập khi tài khoản còn tồn tại và KHÔNG bị khóa (19/11/2026: có lại Admin khóa tài khoản)
  const currentUser = foundUser && !isLocked(foundUser) ? foundUser : null

  // Tài khoản không còn tồn tại / vừa bị khóa -> tự đăng xuất
  useEffect(() => {
    if (currentUserId && !currentUser) setCurrentUserId(null)
  }, [currentUserId, currentUser])

  function login(userId) {
    setCurrentUserId(userId)
  }

  function logout() {
    setCurrentUserId(null)
  }

  return (
    <AuthContext.Provider value={{ currentUser, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
