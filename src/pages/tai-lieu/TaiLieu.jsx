// Trang Tài liệu của gia sư (/day-hoc/tai-lieu, menu "Tài liệu" – 24/10/2026)
// - "Tải tài liệu": chọn tệp từ máy (chỉ PDF, DOCX, JPG, PNG, tối đa 20 MB; bản demo 1 MB).
// - Tìm theo tên, bấm trực tiếp vào tài liệu để xem, tải xuống, xóa (có hộp xác nhận).
import { useRef, useState } from 'react'
import { Download, FileText, FolderOpen, Search, Upload } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { formatDate } from '../../utils/format'
import { formatFileSize } from '../../utils/sessions'
import { checkDocumentFile, DOCUMENT_ACCEPT, readUploadedFile, READ_ERROR_MESSAGE } from '../../utils/files'
import {
  getTutorDocuments, searchDocuments, addTutorDocument, deleteTutorDocument,
} from '../../utils/documents'
import PageHeader from '../../components/common/PageHeader'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'
import TextInput from '../../components/common/TextInput'
import EmptyState from '../../components/common/EmptyState'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import ViewFileButton from '../../components/common/FilePreview'

export default function DocumentsPage() {
  const { db, setDb } = useData()
  const { currentUser } = useAuth()
  const { showToast } = useToast()
  const fileInputRef = useRef(null)

  const [keyword, setKeyword] = useState('')
  const [uploading, setUploading] = useState(false)
  const [fileError, setFileError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null) // tài liệu đang hỏi xác nhận xóa

  const allDocs = getTutorDocuments(db, currentUser.id)
  const docs = searchDocuments(allDocs, keyword)

  // Chọn tệp từ máy -> kiểm tra -> lưu ngay vào danh sách Tài liệu
  async function handleFileChange(e) {
    const file = e.target.files[0]
    e.target.value = '' // cho phép chọn lại cùng 1 tệp
    if (!file) return
    const message = checkDocumentFile(file)
    if (message) {
      setFileError(message)
      return
    }
    setFileError('')
    setUploading(true)
    try {
      const uploaded = await readUploadedFile(file)
      setDb((old) => addTutorDocument(old, currentUser.id, uploaded))
    } catch (err) {
      setFileError(READ_ERROR_MESSAGE)
    }
    setUploading(false)
  }

  function handleDelete() {
    setDb(deleteTutorDocument(db, deleteTarget.id))
    showToast('Đã xóa tài liệu')
    setDeleteTarget(null)
  }

  // Kích hoạt hộp xem tài liệu khi bấm vào dòng
  function handleOpenPreview(e) {
    const previewBtn = e.currentTarget.querySelector('[data-preview-trigger] button')
    if (previewBtn) previewBtn.click()
  }

  return (
    <>
      <PageHeader
        title="Tài liệu"
        description="Tài liệu bạn tải lên để dùng cho các buổi học."
        actions={
          <>
            <input ref={fileInputRef} type="file" accept={DOCUMENT_ACCEPT} className="hidden" onChange={handleFileChange} />
            <Button onClick={() => fileInputRef.current.click()} loading={uploading}>
              <Upload size={16} /> Tải tài liệu
            </Button>
          </>
        }
      />

      {fileError && <p className="mb-4 text-sm text-red-600">{fileError}</p>}

      {allDocs.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="Chưa có tài liệu"
          description="Tải tài liệu lên để chọn dùng ở phần Nội dung buổi học."
        />
      ) : (
        <Card>
          <div className="relative mb-4">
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
            <p className="py-6 text-center text-sm text-slate-500">Không tìm thấy tài liệu phù hợp.</p>
          ) : (
            <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
              {docs.map((doc) => (
                <li
                  key={doc.id}
                  onClick={handleOpenPreview}
                  className="group flex cursor-pointer items-center justify-between gap-2 px-4 py-2.5 transition hover:bg-slate-50"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <FileText size={18} className="shrink-0 text-slate-400 group-hover:text-brand-600" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium group-hover:text-brand-700">{doc.name}</p>
                      <p className="text-xs text-slate-500">
                        {formatFileSize(doc.size)} · {formatDate(doc.uploadedAt)}
                      </p>
                    </div>
                  </div>

                  {/* Giữ component xem ẩn để mở modal khi bấm vào dòng */}
                  <span data-preview-trigger className="hidden" onClick={(e) => e.stopPropagation()}>
                    <ViewFileButton file={doc} />
                  </span>

                  <div className="flex shrink-0 gap-1" onClick={(e) => e.stopPropagation()}>
                    <a
                      href={doc.dataUrl}
                      download={doc.name}
                      className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium hover:bg-slate-100"
                    >
                      <Download size={16} /> <span className="hidden sm:inline">Tải xuống</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(doc)}
                      className="rounded-lg px-2.5 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50"
                    >
                      Xóa
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title={`Xóa tài liệu "${deleteTarget?.name || ''}"?`}
        hideCancel
        confirmText="Xóa"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  )
}