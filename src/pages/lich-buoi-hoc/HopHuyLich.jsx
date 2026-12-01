// Hộp thoại Hủy buổi học (UC6 – 6.1 Thay đổi buổi học). Buổi đã hủy không tính học phí.
import { useState } from 'react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { wait } from '../../utils/auth'
import { cancelSession, formatSessionTime } from '../../utils/sessions'
import Modal from '../../components/common/Modal'
import Button from '../../components/common/Button'
import FormField from '../../components/common/FormField'
import TextArea from '../../components/common/TextArea'

export default function CancelSessionModal({ session, classItem, onClose }) {
  const { db, setDb } = useData()
  const { showToast } = useToast()
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleCancel() {
    setSaving(true)
    await wait(400)
    const result = cancelSession(db, session, note)
    setDb(result.db)
    setSaving(false)
    showToast('Đã hủy buổi học')
    onClose()
  }

  return (
    <Modal
      open
      title="Hủy buổi học"
      onClose={onClose}
      size="sm"
      footer={
        // Bỏ nút "Không hủy" (25/10/2026): đóng hộp bằng nút X
        <Button variant="danger" onClick={handleCancel} loading={saving}>Hủy buổi học</Button>
      }
    >
      <div className="space-y-3">
        <p className="text-sm text-slate-600">
          Hủy buổi học <strong>{formatSessionTime(session)}</strong> của lớp {classItem.name}?
        </p>
        <FormField label="Lý do" htmlFor="cancel-note" hint="Không bắt buộc.">
          <TextArea
            id="cancel-note"
            rows={2}
            maxLength={200}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="vd: Gia sư bị ốm"
          />
        </FormField>
      </div>
    </Modal>
  )
}
