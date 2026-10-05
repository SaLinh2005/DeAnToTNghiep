// Mã QR nhận học phí của gia sư (mỗi gia sư 1 mã, dùng chung mọi lớp) – lưu ở users[].paymentQr = { dataUrl, name, uploadedAt } | null.
// - PaymentQrCard: gia sư tải lên / đổi / xóa ở trang Học phí (/day-hoc/hoc-phi).
// - PaymentQrView: học sinh / phụ huynh xem mã QR của gia sư các lớp mình học để quét chuyển khoản (chỉ xem).
// Tin Zalo "Nhắc học phí" tự kèm ảnh QR nếu gia sư đã tải lên (utils/zalo.js).
// KHÔNG có thanh toán online: chuyển khoản xong gia sư tự ghi nhận thanh toán.
import { useRef, useState } from 'react'
import { QrCode, Upload, Trash2 } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { checkImageFile, readUploadedFile, READ_ERROR_MESSAGE } from '../../utils/files'
import { formatDateTime } from '../../utils/dates'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import Alert from '../../components/common/Alert'
import ConfirmDialog from '../../components/common/ConfirmDialog'

// Ảnh QR (khung trắng, kích thước vừa để quét)
export function QrImage({ qr, alt }) {
  return <img src={qr.dataUrl} alt={alt} className="h-44 w-44 rounded-lg border border-slate-200 bg-white object-contain p-2" />
}

// ----- Gia sư: tải lên / đổi / xóa -----
export function PaymentQrCard() {
  const { db, setDb } = useData()
  const { currentUser } = useAuth()
  const { showToast } = useToast()
  const inputRef = useRef(null)
  const [error, setError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)

  const me = db.users.find((u) => u.id === currentUser.id)
  const qr = me?.paymentQr || null

  function saveQr(value) {
    setDb((old) => ({ ...old, users: old.users.map((u) => (u.id === currentUser.id ? { ...u, paymentQr: value } : u)) }))
  }

  async function handleFile(e) {
    const file = e.target.files[0]
    e.target.value = '' // chọn lại cùng tệp vẫn nhận
    if (!file) return
    const message = checkImageFile(file)
    if (message) {
      setError(message)
      return
    }
    try {
      const uploaded = await readUploadedFile(file)
      saveQr({ dataUrl: uploaded.dataUrl, name: uploaded.name, uploadedAt: uploaded.uploadedAt })
      setError('')
      showToast(qr ? 'Đã đổi mã QR' : 'Đã lưu mã QR')
    } catch (err) {
      setError(READ_ERROR_MESSAGE)
    }
  }

  return (
    <Card title="Mã QR nhận học phí" className="mb-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        {qr ? (
          <QrImage qr={qr} alt="Mã QR nhận học phí của bạn" />
        ) : (
          <div className="grid h-44 w-44 place-items-center rounded-lg border border-dashed border-slate-300 text-slate-400">
            <QrCode size={40} />
          </div>
        )}
        <div className="space-y-3 text-sm">
          <p className="text-slate-600">Tải ảnh mã QR ngân hàng để nhận học phí.</p>
          {qr && <p className="text-xs text-slate-500">Tệp: {qr.name} · Tải lên lúc {formatDateTime(qr.uploadedAt)}</p>}
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => inputRef.current.click()}>
              <Upload size={16} /> {qr ? 'Đổi ảnh QR' : 'Tải ảnh QR'}
            </Button>
            {qr && (
              <Button variant="secondary" className="text-red-600" onClick={() => setConfirmDelete(true)}>
                <Trash2 size={16} /> Xóa mã QR
              </Button>
            )}
          </div>
          <input ref={inputRef} type="file" accept=".png,.jpg,.jpeg" className="hidden" onChange={handleFile} aria-label="Chọn ảnh mã QR" />
          <p className="text-xs text-slate-500">Ảnh PNG, JPG. Bản demo tối đa 1 MB.</p>
          {error && <Alert type="error">{error}</Alert>}
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Xóa mã QR"
        message="Xóa mã QR nhận học phí? Học sinh, phụ huynh sẽ không thấy mã này nữa."
        confirmText="Xóa"
        danger
        onConfirm={() => {
          saveQr(null)
          setConfirmDelete(false)
          showToast('Đã xóa mã QR')
        }}
        onCancel={() => setConfirmDelete(false)}
      />
    </Card>
  )
}

// ----- Học sinh / phụ huynh: xem mã QR của gia sư các lớp đang học -----
// memberships: [{ classItem, profile }]
export function PaymentQrView({ memberships }) {
  const { db } = useData()
  const tutorIds = [...new Set(memberships.map((m) => m.classItem.tutorId))]
  const tutors = db.users.filter((u) => tutorIds.includes(u.id) && u.paymentQr)
  if (tutors.length === 0) return null

  return (
    <Card title="Mã QR chuyển khoản học phí">
      <div className="flex flex-wrap gap-6">
        {tutors.map((tutor) => (
          <div key={tutor.id} className="text-center">
            <QrImage qr={tutor.paymentQr} alt={`Mã QR của gia sư ${tutor.fullName}`} />
            <p className="mt-2 text-sm font-medium">Gia sư {tutor.fullName}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-slate-500">Quét mã để chuyển khoản. Chuyển xong gia sư sẽ ghi nhận khoản đã đóng.</p>
    </Card>
  )
}
