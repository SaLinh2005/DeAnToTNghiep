// Phần dùng chung cho Danh sách và Chi tiết tài khoản (Admin – 19/11/2026):
// - AccountStatusBadge: nhãn trạng thái tài khoản
// - AccountLockDialog: hộp xác nhận Khóa / Mở khóa
// Khóa = người dùng không đăng nhập được (đang đăng nhập thì bị đăng xuất).
// Chỉ đổi trạng thái, KHÔNG xóa lớp học, học sinh, học phí... của tài khoản đó.
import { useState } from 'react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { wait, isLocked } from '../../utils/auth'
import { setUserLocked } from '../../utils/admin'
import Badge from '../../components/common/Badge'
import ConfirmDialog from '../../components/common/ConfirmDialog'

export function AccountStatusBadge({ user }) {
  return isLocked(user) ? <Badge color="red">Đã khóa</Badge> : <Badge color="green">Đang hoạt động</Badge>
}

// user: tài khoản cần khóa / mở khóa (null = đóng hộp thoại)
export default function AccountLockDialog({ user, onClose }) {
  const { db, setDb } = useData()
  const { showToast } = useToast()
  const [loading, setLoading] = useState(false)

  if (!user) return null
  const locked = isLocked(user)

  async function handleConfirm() {
    setLoading(true)
    await wait(400)
    setDb(setUserLocked(db, user.id, !locked))
    setLoading(false)
    showToast(locked ? 'Đã mở khóa tài khoản' : 'Đã khóa tài khoản')
    onClose()
  }

  return (
    <ConfirmDialog
      open
      title={locked ? `Mở khóa tài khoản ${user.fullName}?` : `Khóa tài khoản ${user.fullName}?`}
      message={
        locked
          ? 'Người dùng sẽ đăng nhập lại được.'
          : 'Người dùng sẽ không đăng nhập được cho tới khi được mở khóa. Dữ liệu của tài khoản vẫn được giữ.'
      }
      confirmText={locked ? 'Mở khóa' : 'Khóa'}
      danger={!locked}
      loading={loading}
      onConfirm={handleConfirm}
      onCancel={onClose}
    />
  )
}
