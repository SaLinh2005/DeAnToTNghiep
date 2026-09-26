// Layout cho người dùng thường: menu tự hiện theo mối quan hệ của tài khoản
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { getRelations, countPendingInvitations } from '../../utils/relations'
import { userMenu } from './menuConfig'
import AppLayout from './AppLayout'

export default function UserLayout() {
  const { db } = useData()
  const { currentUser } = useAuth()
  const relations = getRelations(db, currentUser.id)

  // Chỉ giữ các nhóm menu mà tài khoản có quan hệ tương ứng
  const groups = userMenu.filter((g) => g.relation === null || relations[g.relation])

  return (
    <AppLayout
      groups={groups}
      showCreateClass={true}
      inviteCount={countPendingInvitations(db, currentUser.id)}
    />
  )
}
