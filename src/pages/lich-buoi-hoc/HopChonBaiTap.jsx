// Hộp "Giao bài" (24/10/2026) – dùng ở chế độ sửa Nội dung buổi học
// Liệt kê bài trong menu "Bài tập" (kho, chưa gắn lớp) của gia sư; bấm "Chọn" 1 bài -> mở ngay hộp "Giao bài tập".
// Kho trống thì hướng dẫn vào menu Bài tập để tạo bài trước.
import { useState } from 'react'
import { ClipboardList, Search } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { normalizeText } from '../../utils/format'
import { ASSIGNMENT_TYPES, getBankAssignments } from '../../utils/assignments'
import Modal from '../../components/common/Modal'
import Button from '../../components/common/Button'
import Badge from '../../components/common/Badge'
import TextInput from '../../components/common/TextInput'

export default function PickAssignmentModal({ onPick, onClose }) {
  const { db } = useData()
  const { currentUser } = useAuth()
  const [keyword, setKeyword] = useState('')

  const all = getBankAssignments(db, currentUser.id)
  const key = normalizeText(keyword.trim())
  const shown = key ? all.filter((a) => normalizeText(a.title).includes(key)) : all

  return (
    <Modal open title="Giao bài – chọn bài tập" onClose={onClose}>
      {all.length === 0 ? (
        <p className="py-4 text-sm text-slate-500">
          Chưa có bài tập nào. Vào menu <span className="font-medium">Bài tập</span> để tạo bài trước.
        </p>
      ) : (
        <>
          <div className="relative mb-3">
            <Search size={16} className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
            <TextInput
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Tìm theo tiêu đề"
              className="pl-9"
              aria-label="Tìm bài tập"
            />
          </div>
          {shown.length === 0 ? (
            <p className="py-4 text-center text-sm text-slate-500">Không tìm thấy bài tập phù hợp.</p>
          ) : (
            <ul className="max-h-80 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200">
              {shown.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-2 px-4 py-2.5">
                  <div className="flex min-w-0 items-center gap-3">
                    <ClipboardList size={18} className="shrink-0 text-slate-400" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium break-words">{a.title}</p>
                      <Badge color={ASSIGNMENT_TYPES[a.type].color}>{ASSIGNMENT_TYPES[a.type].label}</Badge>
                    </div>
                  </div>
                  <Button className="shrink-0 px-3 py-1.5" onClick={() => onPick(a)}>Chọn</Button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </Modal>
  )
}
