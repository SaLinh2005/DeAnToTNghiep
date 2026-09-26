// Hộp thoại Hủy buổi học (UC6 – 6.3). Buổi đã hủy không tính học phí.
// Hủy xong -> hiện hộp "Gửi qua Zalo" để gia sư gửi thông báo (có thể bỏ qua).
import { useState } from 'react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { wait } from '../../utils/auth'
import { phoneSuggestionsForProfiles } from '../../utils/zalo'
import { cancelSession, buildCancelMessage, formatSessionTime } from '../../utils/sessions'
import Modal from '../../components/common/Modal'
import Button from '../../components/common/Button'
import FormField from '../../components/common/FormField'
import TextArea from '../../components/common/TextArea'
import ZaloSendModal from '../../components/common/ZaloSendModal'

export default function CancelSessionModal({ session, classItem, onClose }) {
  const { db, setDb } = useData()
  const { showToast } = useToast()
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [zalo, setZalo] = useState(null)

  async function handleCancel() {
    setSaving(true)
    await wait(400)
    const result = cancelSession(db, session, note)
    setDb(result.db)
    setSaving(false)
    showToast('Đã hủy buổi học')

    const profiles = result.db.studentProfiles.filter((p) =>
      result.db.classMembers.some((m) => m.classId === classItem.id && m.studentId === p.id && m.status === 'active')
    )
    setZalo({
      type: 'session_cancelled',
      content: buildCancelMessage(classItem, result.session),
      suggestions: phoneSuggestionsForProfiles(result.db, profiles),
      intro: 'Đã hủy buổi học. Bạn có thể gửi thông báo cho học sinh / phụ huynh qua Zalo.',
    })
  }

  if (zalo) return <ZaloSendModal {...zalo} onClose={onClose} />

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
      </div>
    </Modal>
  )
}
