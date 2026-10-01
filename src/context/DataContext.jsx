// Kho dữ liệu chung của toàn website (thay cho Database thật)
// Nhắc hạn nộp tự động qua Zalo: kiểm tra khi mở web và mỗi 60 giây trong lúc web đang mở
// (hệ thống thật dùng bộ hẹn giờ ở Backend).
import { createContext, useContext, useEffect, useState } from 'react'
import { loadDb, saveDb, getInitialData, DB_KEY } from '../utils/storage'
import { runDeadlineReminders } from '../utils/zalo'

const REMINDER_INTERVAL_MS = 60 * 1000

const DataContext = createContext(null)

export function DataProvider({ children }) {
  const [db, setDb] = useState(() => runDeadlineReminders(loadDb()).db)

  // Mỗi khi dữ liệu thay đổi -> lưu vào LocalStorage
  useEffect(() => {
    saveDb(db)
  }, [db])

  // Khi một tab khác của trình duyệt sửa dữ liệu (ví dụ Admin khóa tài khoản)
  // -> nạp lại dữ liệu mới ở tab này
  useEffect(() => {
    function handleStorage(e) {
      if (e.key === DB_KEY) setDb(loadDb())
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  // Kiểm tra nhắc hạn nộp mỗi 60 giây (chỉ đổi dữ liệu khi có tin mới)
  useEffect(() => {
    const timer = setInterval(() => {
      setDb((old) => {
        const result = runDeadlineReminders(old)
        return result.count > 0 ? result.db : old
      })
    }, REMINDER_INTERVAL_MS)
    return () => clearInterval(timer)
  }, [])

  function resetDb() {
    setDb(runDeadlineReminders(getInitialData()).db)
  }

  return (
    <DataContext.Provider value={{ db, setDb, resetDb }}>
      {children}
    </DataContext.Provider>
  )
}

export function useData() {
  return useContext(DataContext)
}
