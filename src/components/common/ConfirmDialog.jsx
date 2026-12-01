// Hộp thoại xác nhận trước khi thực hiện thao tác quan trọng (xóa, khóa, kết thúc lớp...)
// 25/10/2026: hộp XÓA chỉ có tiêu đề + nút "Xóa" (không truyền message, có hideCancel) – đóng bằng nút X.
import Modal from './Modal'
import Button from './Button'

export default function ConfirmDialog({
  open,
  title = 'Xác nhận',
  message,
  confirmText = 'Xác nhận',
  cancelText = 'Hủy',
  hideCancel = false, // true: không có nút Hủy, đóng hộp bằng nút X (vd các hộp Xóa – 25/10/2026)
  danger = false,
  loading = false,
  confirmDisabled = false, // true: khóa nút xác nhận (vd Xóa buổi học còn bài tập đã giao)
  onConfirm,
  onCancel,
}) {
  return (
    <Modal
      open={open}
      title={title}
      onClose={onCancel}
      size="sm"
      footer={
        <>
          {!hideCancel && (
            <Button variant="secondary" onClick={onCancel} disabled={loading}>
              {cancelText}
            </Button>
          )}
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} loading={loading} disabled={confirmDisabled}>
            {confirmText}
          </Button>
        </>
      }
    >
      {message && <p className="text-sm text-slate-600">{message}</p>}
    </Modal>
  )
}
