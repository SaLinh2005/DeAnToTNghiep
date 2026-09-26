// Nhận xét theo buổi cho từng học sinh. Gửi qua Zalo hoặc tải về máy (.txt).
// editable = false -> chỉ xem.
import { useState } from 'react'
import { Send, Download } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { wait } from '../../utils/auth'
import { downloadText } from '../../utils/download'
import { phoneSuggestionsForProfiles } from '../../utils/zalo'
import {
  getSessionStudents, getComment, saveComments, buildCommentMessage, formatSessionTime, COMMENT_MAX,
} from '../../utils/sessions'
import Button from '../../components/common/Button'
import TextArea from '../../components/common/TextArea'
import ZaloSendModal from '../../components/common/ZaloSendModal'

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

  if (students.length === 0) return <p className="text-sm text-slate-500">Lớp chưa có học sinh.</p>

  const saved = (profile) => getComment(db, session.id, profile.id)
  const savedComments = students.map((p) => ({ profile: p, comment: saved(p) })).filter((x) => x.comment)

  async function handleSave() {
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
            </li>
          )
        })}
      </ul>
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
          type="session_comment"
          content={buildCommentMessage(classItem, session, zaloProfile, saved(zaloProfile).content)}
          suggestions={phoneSuggestionsForProfiles(db, [zaloProfile])}
          onClose={() => setZaloProfile(null)}
        />
      )}
    </div>
  )
}
