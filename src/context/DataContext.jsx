// Kho dữ liệu chung của toàn website (thay cho Database thật)
import { createContext, useContext, useEffect, useState } from 'react'
import { loadDb, saveDb, getInitialData } from '../utils/storage'

const DataContext = createContext(null)

export function DataProvider({ children }) {
  const [db, setDb] = useState(() => loadDb())

  // Mỗi khi dữ liệu thay đổi -> lưu vào LocalStorage
  useEffect(() => {
    saveDb(db)
  }, [db])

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
