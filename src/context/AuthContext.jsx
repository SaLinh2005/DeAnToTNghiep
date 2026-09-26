// Quản lý người dùng đang đăng nhập.
// GIAI ĐOẠN 1: chưa có màn hình đăng nhập, nên dùng tạm "Tài khoản demo" trên header.
// GIAI ĐOẠN 2: sẽ thay bằng đăng nhập / đăng xuất thật (mô phỏng).
import { createContext, useContext, useEffect, useState } from 'react'
import { useData } from './DataContext'

const AuthContext = createContext(null)
const USER_KEY = 'sogiasu_current_user'

export function AuthProvider({ children }) {
  const { db } = useData()
  const [currentUserId, setCurrentUserId] = useState(
    () => localStorage.getItem(USER_KEY) || 'u4'
  )

  useEffect(() => {
    localStorage.setItem(USER_KEY, currentUserId)
  }, [currentUserId])

  const currentUser = db.users.find((u) => u.id === currentUserId) || null

  return (
    <AuthContext.Provider value={{ currentUser, setCurrentUserId }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
