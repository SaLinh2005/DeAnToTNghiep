// Kho dữ liệu chung của toàn website (thay cho Database thật)
import { createContext, useContext, useEffect, useState } from 'react'
import { loadDb, saveDb, getInitialData, DB_KEY } from '../utils/storage'

const DataContext = createContext(null)

export function DataProvider({ children }) {
  const [db, setDb] = useState(() => loadDb())

  // Mỗi khi dữ liệu thay đổi -> lưu vào LocalStorage
  useEffect(() => {
    saveDb(db)
  }, [db])

  // Khi một tab khác của trình duyệt sửa dữ liệu (ví dụ đăng ký tài khoản mới ở tab khác)
  // -> nạp lại dữ liệu mới ở tab này
  useEffect(() => {
    function handleStorage(e) {
      if (e.key === DB_KEY) setDb(loadDb())
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  function resetDb() {
    setDb(getInitialData())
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
