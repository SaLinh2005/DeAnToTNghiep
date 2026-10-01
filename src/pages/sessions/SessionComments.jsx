// Nhận xét theo buổi cho từng học sinh (UC13 – 13.1, 13.3). Gửi qua Zalo hoặc tải về máy (.txt).
// editable = false -> chỉ xem. KHÔNG có chức năng xóa nhận xét: nhận xét đã lưu chỉ sửa được, không để trống.
// Nhận xét đã sửa hiện "Đã sửa lúc <giờ>".
import { useState } from 'react'
import { Send, Download } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { wait } from '../../utils/auth'
import { downloadText } from '../../utils/download'
import { formatStamp, isEdited } from '../../utils/comments'
import {
  getSessionStudents, getComment, saveComments, formatSessionTime, COMMENT_MAX,
} from '../../utils/sessions'
import Button from '../../components/common/Button'
import TextArea from '../../components/common/TextArea'
import ZaloSendModal from '../../components/common/ZaloSendModal'
import Alert from '../../components/common/Alert'

export default function SessionComments({ session, classItem, editable }) {
  const { db, setDb } = useData()
  const { showToast } = useToast()
  const students = getSessionStudents(db, session)

  // Nội dung đang nhập của từng học sinh
  const [contentMap, setContentMap] = useState(() => {
    const map = {}
    students.forEach((p) => (map[p.id] = getComment(db, session.id, p.id)?.content || ''))
    return map
  })
  const [saving, setSaving] = useState(false)
  const [zaloProfile, setZaloProfile] = useState(null)
  const [error, setError] = useState('')

  if (students.length === 0) return <p className="text-sm text-slate-500">Lớp chưa có học sinh.</p>

  const saved = (profile) => getComment(db, session.id, profile.id)
  const savedComments = students.map((p) => ({ profile: p, comment: saved(p) })).filter((x) => x.comment?.content)

  async function handleSave() {
    // Không có chức năng xóa nhận xét: nhận xét đã lưu không được để trống
    const cleared = students.filter((p) => saved(p)?.content && !contentMap[p.id].trim())
    if (cleared.length > 0) {
      setError(`Không xóa được nhận xét đã lưu (${cleared.map((p) => p.fullName).join(', ')}). Hãy sửa nội dung thay vì để trống.`)
      return
    }
    setError('')
    setSaving(true)
    await wait(400)
    setDb(saveComments(db, session, contentMap).db)
    setSaving(false)
    showToast('Đã lưu nhận xét')
  }

  // Tải toàn bộ nhận xét đã lưu của buổi thành tệp .txt
  function handleDownload() {
    const lines = [
      `NHẬN XÉT BUỔI HỌC – Lớp ${classItem.name}`,
      formatSessionTime(session),
      '',
      ...savedComments.map(({ profile, comment }) => `- ${profile.fullName}: ${comment.content}`),
    ]
    downloadText(`nhan-xet-${classItem.name}-${session.date}.txt`.replace(/\s+/g, '-'), lines.join('\n'))
  }

  if (!editable) {
    return savedComments.length === 0 ? (
      <p className="text-sm text-slate-500">Chưa có nhận xét.</p>
    ) : (
      <ul className="space-y-2 text-sm">
        {savedComments.map(({ profile, comment }) => (
          <li key={profile.id}>
            <span className="font-medium">{profile.fullName}: </span>
            {comment.content}
            {isEdited(comment) && <span className="ml-1 text-xs text-slate-400">(Đã sửa lúc {formatStamp(comment.updatedAt)})</span>}
          </li>
        ))}
      </ul>
    )
  }

  return (
    <div className="space-y-3">
      <ul className="space-y-4">
        {students.map((profile) => {
          const comment = saved(profile)
          // Chỉ gửi Zalo khi nhận xét đã lưu và không có sửa chưa lưu
          const canSend = comment && comment.content === contentMap[profile.id].trim()
          return (
            <li key={profile.id}>
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <label htmlFor={`comment-${profile.id}`} className="text-sm font-medium">{profile.fullName}</label>
                {canSend && (
                  <Button variant="ghost" className="px-2 py-1 text-xs" onClick={() => setZaloProfile(profile)}>
                    <Send size={14} /> Gửi qua Zalo
                  </Button>
                )}
              </div>
              <TextArea
                id={`comment-${profile.id}`}
                rows={2}
                maxLength={COMMENT_MAX}
                value={contentMap[profile.id]}
                onChange={(e) => setContentMap({ ...contentMap, [profile.id]: e.target.value })}
                placeholder="Nhận xét về buổi học của học sinh..."
              />
              {comment && isEdited(comment) && (
                <p className="mt-1 text-xs text-slate-500">Đã sửa lúc {formatStamp(comment.updatedAt)}</p>
              )}
            </li>
          )
        })}
      </ul>
      {error && <Alert type="error">{error}</Alert>}
      <div className="flex flex-wrap justify-end gap-2">
        {savedComments.length > 0 && (
          <Button variant="secondary" onClick={handleDownload}>
            <Download size={16} /> Tải nhận xét (.txt)
          </Button>
        )}
        <Button onClick={handleSave} loading={saving}>Lưu nhận xét</Button>
      </div>

      {zaloProfile && (
        <ZaloSendModal
          template="comment"
          classItem={classItem}
          target={{ kind: 'session', comment: saved(zaloProfile), session }}
          profileIds={[zaloProfile.id]}
          onClose={() => setZaloProfile(null)}
        />
      )}
    </div>
  )
}
