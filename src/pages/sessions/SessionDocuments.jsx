// Tài liệu của buổi học (UC7 – 7.3 Đăng tài liệu, 7.4 Xóa tài liệu; tải xuống)
// Mô phỏng: tệp được lưu trong trình duyệt (dataUrl), tối đa 1 MB mỗi tệp.
// editable = false -> chỉ xem và tải xuống.
import { useRef, useState } from 'react'
import { Upload, Download, Trash2, FileText } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { formatDate } from '../../utils/format'
import { getDocuments, addDocument, removeDocument, formatFileSize, MAX_DOCUMENT_SIZE } from '../../utils/sessions'
import Button from '../../components/common/Button'
import ConfirmDialog from '../../components/common/ConfirmDialog'

// Đọc tệp thành chuỗi dataUrl
function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export default function SessionDocuments({ session, editable }) {
  const { db, setDb } = useData()
  const { showToast } = useToast()
  const inputRef = useRef(null)
  const [uploading, setUploading] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const documents = getDocuments(db, session.id)

  async function handleFileChange(e) {
    const file = e.target.files[0]
    e.target.value = '' // cho phép chọn lại cùng 1 tệp
    if (!file) return
    if (file.size > MAX_DOCUMENT_SIZE) {
      showToast('Tệp quá lớn. Bản demo chỉ tải lên được tệp tối đa 1 MB.', 'error')
      return
    }
    setUploading(true)
    try {
      const dataUrl = await readFileAsDataUrl(file)
      const result = addDocument(db, session, {
        name: file.name,
        size: file.size,
        mimeType: file.type || 'application/octet-stream',
        dataUrl,
      })
      setDb(result.db)
      showToast('Đã tải lên tài liệu')
    } catch (error) {
      showToast('Không đọc được tệp. Vui lòng thử lại.', 'error')
    }
    setUploading(false)
  }

  function handleDelete() {
    setDb(removeDocument(db, deleteTarget.id))
    setDeleteTarget(null)
    showToast('Đã xóa tài liệu')
  }

  return (
    <div className="space-y-3">
      {documents.length === 0 ? (
        <p className="text-sm text-slate-500">Chưa có tài liệu.</p>
      ) : (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
          {documents.map((doc) => (
            <li key={doc.id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <FileText size={18} className="shrink-0 text-slate-400" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{doc.name}</p>
                  <p className="text-xs text-slate-500">{formatFileSize(doc.size)} · {formatDate(doc.uploadedAt)}</p>
                </div>
              </div>
              <div className="flex shrink-0 gap-1">
                <a
                  href={doc.dataUrl}
                  download={doc.name}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium hover:bg-slate-100"
                >
                  <Download size={16} /> Tải xuống
                </a>
                {editable && (
                  <Button variant="ghost" className="px-2.5 py-1.5 text-red-600 hover:bg-red-50" onClick={() => setDeleteTarget(doc)}>
                    <Trash2 size={16} /> Xóa
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {editable && (
        <>
          <input ref={inputRef} type="file" className="hidden" onChange={handleFileChange} />
          <Button variant="secondary" onClick={() => inputRef.current.click()} loading={uploading}>
            <Upload size={16} /> Tải lên tài liệu
          </Button>
          <p className="text-xs text-slate-500">Bản demo lưu tệp trong trình duyệt nên chỉ nhận tệp tối đa 1 MB.</p>
        </>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title="Xóa tài liệu"
        message={deleteTarget ? `Xóa tài liệu "${deleteTarget.name}"? Học sinh và phụ huynh sẽ không tải được tài liệu này nữa.` : ''}
        confirmText="Xóa"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
