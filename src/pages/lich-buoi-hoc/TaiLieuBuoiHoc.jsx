// Tài liệu của buổi học – CHỈ XEM (nút "Xem" mở hộp xem – 30/10/2026) và tải xuống (màn hình buổi học của học sinh / phụ huynh).
// Gia sư chọn / bỏ tài liệu ở khung "Nội dung buổi học" (NoiDungBuoiHoc.jsx), tài liệu lấy từ menu "Tài liệu" – 24/10/2026.
import { Download, FileText } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { formatDate } from '../../utils/format'
import { getDocuments, formatFileSize } from '../../utils/sessions'
import ViewFileButton from '../../components/common/FilePreview'

export default function SessionDocuments({ session }) {
  const { db } = useData()
  const documents = getDocuments(db, session.id)

  if (documents.length === 0) return <p className="text-sm text-slate-500">Chưa có tài liệu.</p>

  return (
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
            <ViewFileButton file={doc} />
            <a
              href={doc.dataUrl}
              download={doc.name}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium hover:bg-slate-100"
            >
              <Download size={16} /> Tải xuống
            </a>
          </div>
        </li>
      ))}
    </ul>
  )
}
