// Layout cho Admin: chỉ có menu quản trị, không có nút Tạo lớp
import { adminMenu } from './menuConfig'
import AppLayout from './AppLayout'

export default function AdminLayout() {
  return <AppLayout groups={adminMenu} showCreateClass={false} inviteCount={0} />
}
