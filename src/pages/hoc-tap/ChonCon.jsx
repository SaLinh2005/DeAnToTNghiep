// Bộ chọn con cho nhóm menu "Con của tôi".
// Con đang chọn lưu trên đường dẫn (?con=<key>) để chuyển trang vẫn giữ đúng con.
// - Các hồ sơ gắn cùng 1 tài khoản học sinh gộp thành 1 con (xem getChildren).
import { useSearchParams } from 'react-router-dom'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { getChildren, getMembershipsOfProfiles } from '../../utils/relations'

// Lấy danh sách con + con đang chọn (mặc định con đầu tiên)
export function useSelectedChild() {
  const { db } = useData()
  const { currentUser } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const children = getChildren(db, currentUser.id)
  const child = children.find((c) => c.key === searchParams.get('con')) || children[0] || null
  const memberships = child ? getMembershipsOfProfiles(db, child.profiles) : []

  function selectChild(key) {
    setSearchParams({ con: key })
  }
  return { childList: children, child, memberships, selectChild }
}

export default function ChildPicker({ childList, child, onSelect }) {
  if (childList.length <= 1) {
    return child ? (
      <p className="mb-4 text-sm text-slate-600">
        Đang xem: <strong className="text-ink">{child.fullName}</strong>
      </p>
    ) : null
  }
  return (
    <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Chọn con">
      {childList.map((c) => (
        <button
          key={c.key}
          role="tab"
          aria-selected={c.key === child?.key}
          onClick={() => onSelect(c.key)}
          className={`rounded-full px-4 py-1.5 text-sm font-medium ${
            c.key === child?.key
              ? 'bg-brand-600 text-white'
              : 'border border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
          }`}
        >
          {c.fullName}
        </button>
      ))}
    </div>
  )
}
