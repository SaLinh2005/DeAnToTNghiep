// Hộp thoại gửi lời mời liên kết (UC5 – 5.4 Tạo lời mời liên kết)
//   type = 'join_class'  : mời tài khoản học sinh vào lớp (cần classItem)
//   type = 'link_parent' : mời tài khoản phụ huynh liên kết với hồ sơ học sinh
// Bước 1: nhập "Tên đăng nhập hoặc SĐT" -> kiểm tra -> tạo lời mời.
// Bước 2: báo đã gửi + nút "Gửi qua Zalo" (chỉ hiện khi người nhận có SĐT).
// Truyền sentTo = tài khoản đã được gửi lời mời để mở thẳng Bước 2
// (dùng cho nút "Gửi lời mời vào lớp" – gửi thẳng, không cần nhập).
// Bước 2 luôn có nút "Sao chép lời nhắn" để gửi qua Messenger, SMS... khi không dùng Zalo.
import { useState } from 'react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import {
  checkInvitationInput, createInvitation, buildInvitationZaloContent, buildInvitationCopyText,
} from '../../utils/invitations'
import { wait } from '../../utils/auth'
import Modal from '../../components/common/Modal'
import Button from '../../components/common/Button'
import FormField from '../../components/common/FormField'
import TextInput from '../../components/common/TextInput'
import Alert from '../../components/common/Alert'
import ZaloButton from '../../components/common/ZaloButton'
import CopyMessageButton from '../../components/common/CopyMessageButton'

export default function InviteModal({ type, profile, classItem = null, sentTo = null, onClose }) {
  const { db, setDb } = useData()
  const { currentUser } = useAuth()

  const [identifier, setIdentifier] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [target, setTarget] = useState(sentTo) // tài khoản đã được gửi lời mời

  const isJoin = type === 'join_class'
  const title = !isJoin ? 'Mời phụ huynh liên kết' : sentTo ? 'Gửi lời mời vào lớp' : 'Mời liên kết tài khoản học sinh'

  async function handleSubmit(e) {
    e.preventDefault()
    if (!identifier.trim()) {
      setError('Vui lòng nhập tên đăng nhập hoặc số điện thoại.')
      return
    }

    setLoading(true)
    await wait()
    const result = checkInvitationInput(db, {
      type,
      identifier,
      tutorId: currentUser.id,
      profile,
      classId: classItem?.id,
    })
    if (result.error) {
      setLoading(false)
      setError(result.error)
      return
    }

    const invitation = createInvitation({
      type,
      tutorId: currentUser.id,
      studentId: profile.id,
      classId: classItem?.id,
      toUserId: result.user.id,
    })
    setDb({ ...db, invitations: [...db.invitations, invitation] })
    setLoading(false)
    setTarget(result.user)
  }

  // ----- Bước 2: đã gửi -----
  if (target) {
    return (
      <Modal
        open
        title={title}
        onClose={onClose}
        footer={
          <>
            <CopyMessageButton
              text={buildInvitationCopyText({
                type,
                tutorName: currentUser.fullName,
                className: classItem?.name,
                studentName: profile.fullName,
                link: `${window.location.origin}/loi-moi`,
              })}
            />
            <ZaloButton
              toUser={target}
              type="invitation"
              content={buildInvitationZaloContent({
                type,
                tutorName: currentUser.fullName,
                className: classItem?.name,
                studentName: profile.fullName,
              })}
            />
            <Button onClick={onClose}>Đóng</Button>
          </>
        }
      >
        <Alert type="success">
          Đã gửi lời mời tới {target.fullName} (@{target.username}). Lời mời sẽ hiện ở mục "Lời mời liên kết" của người nhận.
        </Alert>
      </Modal>
    )
  }

  // ----- Bước 1: nhập người được mời -----
  return (
    <Modal
      open
      title={title}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>Hủy</Button>
          <Button type="submit" form="invite-form" loading={loading}>Gửi lời mời</Button>
        </>
      }
    >
      <form id="invite-form" onSubmit={handleSubmit} noValidate className="space-y-4">
        <p className="text-sm text-slate-600">
          {isJoin ? (
            <>Mời tài khoản của học sinh <strong>{profile.fullName}</strong> tham gia lớp <strong>{classItem?.name}</strong>.</>
          ) : (
            <>Mời tài khoản phụ huynh liên kết với học sinh <strong>{profile.fullName}</strong>.</>
          )}
        </p>
        <FormField label="Tên đăng nhập hoặc số điện thoại" htmlFor="invite-identifier" required error={error}>
          <TextInput
            id="invite-identifier"
            value={identifier}
            onChange={(e) => {
              setIdentifier(e.target.value)
              setError('')
            }}
            error={error}
            placeholder="vd: giabao2011 hoặc 0935222333"
            autoFocus
          />
        </FormField>
      </form>
    </Modal>
  )
}
