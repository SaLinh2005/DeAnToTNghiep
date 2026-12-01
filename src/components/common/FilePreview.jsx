// Nút "Xem" tài liệu + hộp xem ngay trong app (30/10/2026)
// Cách dùng: <ViewFileButton file={{ name, mimeType, dataUrl }} />
// Xem được: PDF, ảnh (PNG, JPG, GIF, WEBP), tệp chữ (.txt), Word (.docx – dùng thư viện docx-preview).
// Định dạng khác (Excel, PowerPoint...): báo "Chưa xem trước được" + nút Tải xuống.
import { useEffect, useRef, useState } from 'react'
import { Eye, Download } from 'lucide-react'
import Modal from './Modal'

// Đoán kiểu xem theo mimeType, không có thì theo đuôi tên tệp
function previewKind(file) {
  const type = (file.mimeType || '').toLowerCase()
  const ext = (file.name.split('.').pop() || '').toLowerCase()
  if (type === 'application/pdf' || ext === 'pdf') return 'pdf'
  if (type.startsWith('image/') || ['png', 'jpg', 'jpeg', 'gif', 'webp'].includes(ext)) return 'image'
  if (type.startsWith('text/') || ['txt', 'csv', 'md'].includes(ext)) return 'text'
  if (ext === 'docx') return 'docx'
  return 'other'
}

// Hộp xem 1 tệp
function FilePreviewModal({ file, onClose }) {
  const kind = previewKind(file)
  const [blobUrl, setBlobUrl] = useState('') // link tạm cho PDF (trình duyệt không mở thẳng dataUrl lớn trong khung)
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const docxRef = useRef(null)

  useEffect(() => {
    let url = ''
    let cancelled = false
    // dataUrl -> Blob để đọc nội dung
    fetch(file.dataUrl)
      .then((res) => res.blob())
      .then(async (blob) => {
        if (cancelled) return
        if (kind === 'pdf') {
          url = URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }))
          setBlobUrl(url)
        } else if (kind === 'text') {
          setText(await blob.text()) // đọc UTF-8, hiện đúng tiếng Việt
        } else if (kind === 'docx') {
          const { renderAsync } = await import('docx-preview') // chỉ tải thư viện khi cần
          if (!cancelled && docxRef.current) await renderAsync(blob, docxRef.current)
        }
      })
      .catch(() => !cancelled && setError('Không mở được tài liệu này. Vui lòng tải xuống để xem.'))
    return () => {
      cancelled = true
      if (url) URL.revokeObjectURL(url)
    }
  }, [file, kind])

  return (
    <Modal
      open
      size="xl"
      title={file.name}
      onClose={onClose}
      footer={
        <a
          href={file.dataUrl}
          download={file.name}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50"
        >
          <Download size={16} /> Tải xuống
        </a>
      }
    >
      {error ? (
        <p className="text-sm text-red-600">{error}</p>
      ) : kind === 'pdf' ? (
        blobUrl ? <iframe src={blobUrl} title={file.name} className="h-[70vh] w-full rounded-lg border border-slate-200" /> : <p className="text-sm text-slate-500">Đang mở...</p>
      ) : kind === 'image' ? (
        <img src={file.dataUrl} alt={file.name} className="mx-auto max-h-[70vh] rounded-lg" />
      ) : kind === 'text' ? (
        <pre className="max-h-[70vh] overflow-auto rounded-lg bg-slate-50 p-4 text-sm whitespace-pre-wrap">{text}</pre>
      ) : kind === 'docx' ? (
        <div ref={docxRef} className="max-h-[70vh] overflow-auto rounded-lg bg-slate-100" />
      ) : (
        <p className="text-sm text-slate-600">Chưa xem trước được định dạng này. Vui lòng bấm “Tải xuống” để mở trên máy.</p>
      )}
    </Modal>
  )
}

// Nút "Xem" – cùng kiểu với nút "Tải xuống" bên cạnh
export default function ViewFileButton({ file, compact = false }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`inline-flex items-center gap-1.5 rounded-lg text-sm font-medium text-brand-700 hover:bg-brand-50 ${compact ? 'px-2 py-1.5' : 'px-2.5 py-1.5'}`}
      >
        <Eye size={16} /> Xem
      </button>
      {open && <FilePreviewModal file={file} onClose={() => setOpen(false)} />}
    </>
  )
}
