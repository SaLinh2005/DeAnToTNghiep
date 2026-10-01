// Hộp thoại Hủy buổi học (UC6 – 6.1 Thay đổi buổi học). Buổi đã hủy không tính học phí.
// Hủy xong: ô "Tự động gửi thông báo qua Zalo" đang tick (mặc định) -> tự gửi cho học sinh đang trong lớp + phụ huynh.
import { useState } from 'react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { wait } from '../../utils/auth'
import { cancelSession, formatSessionTime } from '../../utils/sessions'
import Modal from '../../components/common/Modal'
import Button from '../../components/common/Button'
import FormField from '../../components/common/FormField'
import TextArea from '../../components/common/TextArea'
import AutoZaloCheckbox from '../../components/common/AutoZaloCheckbox'
import { autoSendZalo, activeProfiles, withZaloSummary } from '../../utils/zalo'

export default function CancelSessionModal({ session, classItem, onClose }) {
  const { db, setDb } = useData()
  const { showToast } = useToast()
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [autoZalo, setAutoZalo] = useState(true)

  async function handleCancel() {
    setSaving(true)
    await wait(400)
    const result = cancelSession(db, session, note)
    let nextDb = result.db
    // Tự động gửi Zalo (mẫu "Thay đổi lịch học")
    let sendResult = null
    if (autoZalo) {
      sendResult = autoSendZalo(nextDb, {
        classItem,
        template: 'schedule',
        target: { session: result.session },
        profiles: activeProfiles(nextDb, classItem.id),
      })
      nextDb = sendResult.db
    }
    setDb(nextDb)
    setSaving(false)
    showToast(withZaloSummary('Đã hủy buổi học', sendResult))
    onClose()
  }

  return (
    <Modal
      open
      title="Hủy buổi học"
      onClose={onClose}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>Không hủy</Button>
          <Button variant="danger" onClick={handleCancel} loading={saving}>Hủy buổi học</Button>
        </>
      }
    >
      <div className="space-y-3">
        <p className="text-sm text-slate-600">
          Hủy buổi học <strong>{formatSessionTime(session)}</strong> của lớp {classItem.name}? Buổi đã hủy không tính học phí và
          không điểm danh được. Thao tác này không hoàn tác được.
        </p>
        <FormField label="Lý do hủy" htmlFor="cancel-note">
          <TextArea
            id="cancel-note"
            rows={2}
            maxLength={200}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="vd: Gia sư bị ốm"
          />
        </FormField>
        <AutoZaloCheckbox checked={autoZalo} onChange={setAutoZalo} />
      </div>
    </Modal>
  )
}
