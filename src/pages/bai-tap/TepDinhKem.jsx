// Danh sách tệp của bài tập: file đính kèm của đề (gia sư) hoặc file bài làm (học sinh).
// Props:
//   files        : [{ id, name, size, dataUrl, ... }]
//   onChange     : hàm nhận danh sách tệp mới. Không truyền -> chỉ xem và tải xuống. Mỗi tệp có nút "Xem" (hộp xem – 30/10/2026).
//   forSubmission: true = file bài làm (chỉ nhận PDF, DOCX, XLSX, PPTX, JPG, PNG)
//   error        : câu lỗi hiện dưới danh sách (vd chưa chọn tệp nào)
//   uploadText   : chữ trên nút tải lên (không truyền -> 'Tải lên file bài làm' / 'Đính kèm tệp')
// Tệp chỉ lưu vào dữ liệu khi người dùng bấm Lưu / Nộp ở form bên ngoài.
import { useRef, useState } from 'react'
import { Upload, Download, X, FileText } from 'lucide-react'
import { formatFileSize } from '../../utils/sessions'
import { checkFile, readUploadedFile, SUBMISSION_ACCEPT, READ_ERROR_MESSAGE, OVER_20MB_MESSAGE } from '../../utils/files'
import Button from '../../components/common/Button'
import ViewFileButton from '../../components/common/FilePreview'

export default function FileAttachments({
  files, onChange, forSubmission = false, error, emptyText = 'Không có tệp.', uploadText,
}) {
  const inputRef = useRef(null)
  const [uploading, setUploading] = useState(false)
  const [fileError, setFileError] = useState('')
  const editable = !!onChange

  async function handleFileChange(e) {
    const file = e.target.files[0]
    e.target.value = '' // cho phép chọn lại cùng 1 tệp
    if (!file) return
    // File đề của bài tập vượt 20 MB: câu ngắn theo đặc tả 9.1 (14/10/2026); file bài làm của học sinh giữ câu cũ
    const raw = checkFile(file, forSubmission)
    const message = !forSubmission && raw === OVER_20MB_MESSAGE ? 'Vượt quá 20MB' : raw
    if (message) {
      setFileError(message)
      return
    }
    setFileError('')
    setUploading(true)
    try {
      const uploaded = await readUploadedFile(file)
      onChange([...files, uploaded])
    } catch (err) {
      setFileError(READ_ERROR_MESSAGE)
    }
    setUploading(false)
  }

  return (
    <div className="space-y-2">
      {files.length === 0 ? (
        !editable && <p className="text-sm text-slate-500">{emptyText}</p>
      ) : (
        <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
          {files.map((file) => (
            <li key={file.id} className="flex items-center justify-between gap-2 px-3 py-2">
              <div className="flex min-w-0 items-center gap-2">
                <FileText size={16} className="shrink-0 text-slate-400" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{file.name}</p>
                  <p className="text-xs text-slate-500">{formatFileSize(file.size)}</p>
                </div>
              </div>
              <div className="flex shrink-0 gap-1">
                <ViewFileButton file={file} compact />
                <a
                  href={file.dataUrl}
                  download={file.name}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-sm font-medium hover:bg-slate-100"
                >
                  <Download size={16} /> <span className="hidden sm:inline">Tải xuống</span>
                </a>
                {editable && (
                  <button
                    type="button"
                    onClick={() => onChange(files.filter((f) => f.id !== file.id))}
                    className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                    aria-label={`Xóa tệp ${file.name}`}
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {editable && (
        <>
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            accept={forSubmission ? SUBMISSION_ACCEPT : undefined}
            onChange={handleFileChange}
          />
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => inputRef.current.click()} loading={uploading}>
              <Upload size={16} /> {uploadText || (forSubmission ? 'Tải lên file bài làm' : 'Đính kèm tệp')}
            </Button>
          </div>
          <p className="text-xs text-slate-500">
            {forSubmission ? 'Nhận PDF, DOCX, XLSX, PPTX, JPG, PNG, tối đa 20 MB.' : 'Mọi định dạng, tối đa 20 MB.'} Bản demo lưu tệp
            trong trình duyệt nên chỉ nhận tệp tối đa 1 MB.
          </p>
        </>
      )}
      {(fileError || error) && <p className="text-sm text-red-600">{fileError || error}</p>}
    </div>
  )
}
