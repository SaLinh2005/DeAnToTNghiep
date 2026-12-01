// Layout cho người dùng thường: menu tự hiện theo mối quan hệ của tài khoản
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { getRelations } from '../../utils/relations'
import { userMenu } from './menuConfig'
import AppLayout from './AppLayout'

export default function UserLayout() {
  const { db } = useData()
  const { currentUser } = useAuth()
  const relations = getRelations(db, currentUser.id)

  // Chỉ giữ các nhóm menu mà tài khoản có quan hệ tương ứng.
  // 14/11/2026: mọi tài khoản đều là gia sư -> Trang chủ + nhóm "Dạy học" luôn hiện;
  // "Học tập của tôi" / "Học tập của con" chỉ hiện khi tài khoản đã liên kết hồ sơ học sinh / con.
  const groups = userMenu.filter((g) => g.relation === null || relations[g.relation])

  return (
    <AppLayout
      groups={groups}
      showCreateClass={true}
    />
  )
}
