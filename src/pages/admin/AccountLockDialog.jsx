// Phần dùng chung cho trang Danh sách và Chi tiết tài khoản (Admin):
// - AccountStatusBadge: nhãn trạng thái tài khoản
// - AccountLockDialog: hộp xác nhận Khóa / Mở khóa
//
// Khóa = khóa toàn bộ tài khoản (không đăng nhập được).
// Chỉ đổi trường status, KHÔNG xóa lớp học, học sinh... của tài khoản đó.
import { useState } from 'react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { wait } from '../../utils/auth'
import Badge from '../../components/common/Badge'
import ConfirmDialog from '../../components/common/ConfirmDialog'

export function AccountStatusBadge({ status }) {
  return status === 'locked'
    ? <Badge color="red">Đã khóa</Badge>
    : <Badge color="green">Đang hoạt động</Badge>
}

// user: tài khoản cần khóa/mở khóa (null = đóng hộp thoại)
export default function AccountLockDialog({ user, onClose }) {
  const { db, setDb } = useData()
  const { showToast } = useToast()
  const [loading, setLoading] = useState(false)

  if (!user) return null
  const isLocked = user.status === 'locked'

  async function handleConfirm() {
    setLoading(true)
    await wait(400)
    setDb({
      ...db,
      users: db.users.map((u) =>
        u.id === user.id ? { ...u, status: isLocked ? 'active' : 'locked' } : u
      ),
    })
    setLoading(false)
    showToast(isLocked ? 'Đã mở khóa tài khoản' : 'Đã khóa tài khoản')
    onClose()
  }

  return (
    <ConfirmDialog
      open
      title={isLocked ? 'Mở khóa tài khoản' : 'Khóa tài khoản'}
      message={
        isLocked
          ? `Mở khóa tài khoản ${user.fullName}? Người dùng sẽ đăng nhập lại được.`
          : `Khóa tài khoản ${user.fullName}? Người dùng sẽ không đăng nhập được cho tới khi được mở khóa.`
      }
      confirmText={isLocked ? 'Mở khóa' : 'Khóa tài khoản'}
      danger={!isLocked}
      loading={loading}
      onConfirm={handleConfirm}
      onCancel={onClose}
    />
  )
}
