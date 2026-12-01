// Hộp "Chọn từ Tài liệu" (24/10/2026) – dùng ở chế độ sửa Nội dung buổi học
// Liệt kê tài liệu gia sư đã tải lên ở menu "Tài liệu" (trừ tài liệu buổi này đã có), tick chọn nhiều tài liệu, bấm "Thêm".
// Chưa có tài liệu thì hướng dẫn vào menu Tài liệu để tải lên.
import { useState } from 'react'
import { FileText, Search } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { formatDate } from '../../utils/format'
import { formatFileSize } from '../../utils/sessions'
import { getTutorDocuments, searchDocuments } from '../../utils/documents'
import Modal from '../../components/common/Modal'
import Button from '../../components/common/Button'
import TextInput from '../../components/common/TextInput'

// excludeIds: id tài liệu (bảng documents) buổi học đã có -> không hiện lại
export default function PickDocumentsModal({ open, excludeIds, onPick, onClose }) {
  const { db } = useData()
  const { currentUser } = useAuth()
  const [keyword, setKeyword] = useState('')
  const [checked, setChecked] = useState([])

  const allDocs = getTutorDocuments(db, currentUser.id).filter((d) => !excludeIds.includes(d.id))
  const docs = searchDocuments(allDocs, keyword)

  function toggle(id) {
    setChecked(checked.includes(id) ? checked.filter((x) => x !== id) : [...checked, id])
  }

  function handleClose() {
    setKeyword('')
    setChecked([])
    onClose()
  }

  function handleAdd() {
    onPick(allDocs.filter((d) => checked.includes(d.id)))
    handleClose()
  }

  return (
    <Modal
      open={open}
      title="Chọn từ Tài liệu"
      onClose={handleClose}
      footer={
        <Button onClick={handleAdd} disabled={checked.length === 0}>
          Thêm{checked.length > 0 ? ` (${checked.length})` : ''}
        </Button>
      }
    >
      {allDocs.length === 0 ? (
        <p className="py-4 text-sm text-slate-500">
          Không còn tài liệu nào để chọn. Vào menu <span className="font-medium">Tài liệu</span> để tải tài liệu lên trước.
        </p>
      ) : (
        <>
          <div className="relative mb-3">
            <Search size={16} className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
            <TextInput
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Tìm theo tên tài liệu"
              className="pl-9"
              aria-label="Tìm tài liệu"
            />
          </div>
          {docs.length === 0 ? (
            <p className="py-4 text-center text-sm text-slate-500">Không tìm thấy tài liệu phù hợp.</p>
          ) : (
            <ul className="max-h-80 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200">
              {docs.map((doc) => (
                <li key={doc.id}>
                  <label className="flex cursor-pointer items-center gap-3 px-4 py-2.5 hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={checked.includes(doc.id)}
                      onChange={() => toggle(doc.id)}
                      className="h-4 w-4 shrink-0 accent-brand-600"
                    />
                    <FileText size={18} className="shrink-0 text-slate-400" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{doc.name}</p>
                      <p className="text-xs text-slate-500">{formatFileSize(doc.size)} · {formatDate(doc.uploadedAt)}</p>
                    </div>
                  </label>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </Modal>
  )
}
